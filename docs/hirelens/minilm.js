// Browser-only inference for anonymised summaries. No title enters a network request.
const source="https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/resolve/c9745ed1d9f207416be6d2e6f8de32d1f16199bf/";
const runtime="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/";
const modelHash="6fd5d72fe4589f189f8ebc006442dbb529bb7ce38f8082112682524616046452";
let resources;
async function get(url){
  const r=await fetch(url,{credentials:"omit",cache:"force-cache"});
  if(!r.ok)throw Error("Model resource unavailable: "+r.status);
  return r;
}
async function init(){
  const [ort,model,vocab,features]=await Promise.all([
    import("https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/ort.wasm.min.mjs"),
    get(source+"onnx/model.onnx").then(r=>r.arrayBuffer()),
    get(source+"vocab.txt").then(r=>r.text()),
    get("./anonymous-vectors.json").then(r=>r.json())
  ]);
  const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",model));
  if([...digest].map(n=>n.toString(16).padStart(2,"0")).join("")!==modelHash)throw Error("Invalid model");
  ort.env.wasm.numThreads=1;
  ort.env.wasm.wasmPaths=runtime;
  const session=await ort.InferenceSession.create(model,{executionProviders:["wasm"]});
  return {ort,session,features,ids:new Map(vocab.split(/\r?\n/).map((w,i)=>[w,i]))};
}
function wordPieces(word,ids){
  const parts=[];
  for(let i=0;i<word.length;){
    let j=word.length;
    while(j>i&&!ids.has((i?"##":"")+word.slice(i,j)))j--;
    if(j===i)return [ids.get("[UNK]")];
    parts.push(ids.get((i?"##":"")+word.slice(i,j)));
    i=j;
  }
  return parts;
}
function compare(features,profiles,vector){
  const norm=Math.hypot(...vector);
  if(!norm)throw Error("Invalid title embedding");
  return profiles.map(p=>features.vectors[p.vector].reduce((sum,x,i)=>sum+x*vector[i],0)/norm);
}
export async function similarities(title,profiles,presetIndex){
  if(presetIndex>=0){
    const data=await get("./anonymous-vectors.json").then(r=>r.json());
    return compare(data,profiles,data.titles[presetIndex]);
  }
  resources??=init().catch(e=>{resources=null;throw e});
  const {ort,session,features,ids}=await resources;
  const words=title.replace(/[^\p{L}\p{N}_\s]/gu,"").split(/\s+/)
    .filter(w=>/^\p{L}+$/u.test(w)&&!features.stop.includes(w.toLowerCase()))
    .map(w=>Object.hasOwn(features.lemmas,w)?features.lemmas[w]:w.toLowerCase()).filter(Boolean);
  const tokens=[ids.get("[CLS]"),...words.flatMap(w=>wordPieces(w.normalize("NFD").replace(/\p{M}/gu,""),ids)),ids.get("[SEP]")];
  const feeds={};
  for(const name of session.inputNames){
    const values=name==="input_ids"?tokens:tokens.map(()=>name==="attention_mask"?1:0);
    feeds[name]=new ort.Tensor("int64",BigInt64Array.from(values,BigInt),[1,tokens.length]);
  }
  const result=await session.run(feeds);
  const hidden=result[session.outputNames[0]].data;
  const vector=new Float64Array(384);
  for(let i=0;i<hidden.length;i++)vector[i%384]+=hidden[i];
  const norm=Math.hypot(...vector);
  if(!norm||hidden.length!==tokens.length*384)throw Error("Unexpected MiniLM output");
  return compare(features,profiles,vector);
}
