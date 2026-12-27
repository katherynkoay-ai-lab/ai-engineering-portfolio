'use strict';
const $=id=>document.getElementById(id);
const headings=['Resume ID','Overall Score','Weighted Skill Score','Must Have Skills','Good to Have Skills','Optional Skills','Extracted Skills','Highest Education','Languages Fluent','Education Match','Language Match'];
const levels=['','Associate','Bachelor','Master','Doctorate'];
const split=s=>[...new Map(s.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean).map(x=>[x.toLowerCase(),x])).values()];
const element=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node};
const sample=demo.people.map((p,i)=>({id:p.id,text:p.text,degree:levels[2+i%3],langs:['English','English, Spanish','Mandarin, English','French, English','Spanish'][i%5]}));
let output=[],version=0;
for(const name of Object.keys(titles))$('jobs').append(new Option(name,name));
const weights=['Skills','Title similarity','Education','Languages'].map((name,i)=>{
  const label=element('label',name), input=document.createElement('input');
  label.htmlFor=input.id='w'+i;
  Object.assign(input,{type:'number',min:0,max:100,step:0.1,required:true});
  $('weights').append(label,input);
  return input;
});
function defaults(){
  const d=!!$('degree').value,l=!!split($('langs').value).length;
  const values=d&&l?[40,30,20,10]:d?[45,35,20,0]:l?[45,35,0,20]:[57.1,42.9,0,0];
  weights.forEach((input,i)=>{input.value=values[i];input.disabled=!values[i]});
}
function invalidate(){
  version++;output=[];$('table').replaceChildren();$('download').hidden=true;
  $('heading').textContent='Top Candidates';$('method').textContent='';
  $('status').textContent='Requirements changed. Run the ranking to refresh results.';
}
function display(rows,title,method,info){
  const table=document.createElement('table'),head=table.createTHead().insertRow(),body=table.createTBody();
  ['#',...rows[0]].forEach(h=>head.append(element('th',h)));
  for(let i=1;i<rows.length;i++){
    const tr=body.insertRow();
    [i,...rows[i]].forEach((s,k)=>tr.append(element('td',k===2&&s!==''&&Number.isFinite(+s)?Number(s).toFixed(6):s)));
  }
  output=rows;
  $('heading').textContent=title;$('table').replaceChildren(table);
  $('status').textContent=(rows.length-1)+' candidates · '+info+' · Scroll across for all columns.';
  $('method').textContent=method;$('download').hidden=false;
}
function parseCSV(text){
  const rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<=text.length;i++){
    const ch=text[i]??'\n';
    if(ch==='"'){
      if(quoted&&text[i+1]==='"'){cell+='"';i++}else quoted=!quoted;
    }else if(!quoted&&(ch===','||ch==='\n')){
      row.push(cell.replace(/\r$/,''));cell='';
      if(ch==='\n'){
        if(row.length>1){if(row.length>24||rows.length>3000)throw Error('CSV exceeds the table limit.');rows.push(row)}
        row=[];
      }
    }else cell+=ch;
  }
  if(quoted||rows.length<2||!headings.every((h,i)=>rows[0][i]===h)||rows.some(r=>r.length!==rows[0].length))
    throw Error('Select the original ranking_results CSV with its original column headings.');
  return rows;
}
function contains(text,word){
  const esc=word.replace(/[.*+?^$()|[\]\\]/g,'\\$&');
  return new RegExp('(?:^|[^\\w+#])'+esc+'(?![\\w+#])','i').test(text);
}
function rank(docs,skipped){
  const title=$('title').value.trim(),degree=$('degree').value,langs=split($('langs').value);
  const terms=['must','good','optional'].map(id=>split($(id).value));
  const keys=terms.flat().map(x=>x.toLowerCase()), w=weights.map(i=>+i.value/100);
  if(!title||!keys.length||keys.length>150||keys.length!==new Set(keys).size)throw Error('Enter a job title and 1–150 skills without duplicates across tiers.');
  if(Math.abs(w.reduce((s,v)=>s+v,0)-1)>1e-6)throw Error('Ranking weights must total 100%.');
  const stored=docs===sample&&titles[Object.keys(titles).find(t=>t.toLowerCase()===title.toLowerCase())];
  const query=title.toLowerCase().match(/[\p{L}\p{N}+#]+/gu)||[];
  const scores=docs.map((p,i)=>{
    const matches=[],counts=[0,0,0];let points=0;
    terms.forEach((tier,k)=>tier.forEach((s,j)=>{
      if(contains(p.text,s)){matches.push(s);counts[k]++;points+=[j<5?5:4,j<5?3:2,1][k]}
    }));
    const sim=stored?stored[i]:query.filter(x=>contains(p.text,x)).length/Math.max(query.length,1);
    const edu=+(degree!==''&&levels.indexOf(p.degree)>=levels.indexOf(degree));
    const language=+(langs.length>0&&langs.every(x=>contains(p.langs,x)));
    return {points,sim,edu,language,fields:[p.id,0,points,...counts,matches.join(', '),
      degree?p.degree||'No education information found':'Not required',
      langs.length?p.langs||'No language information found':'Not required',edu,language]};
  });
  const maxPoints=Math.max(...scores.map(s=>s.points),1), best=Math.max(...scores.map(s=>s.sim));
  for(const s of scores)s.fields[1]=w[0]*s.points/maxPoints+w[1]*s.sim/(best>0?best:1)+w[2]*s.edu+w[3]*s.language;
  scores.sort((a,b)=>b.fields[1]-a.fields[1]);
  display([headings,...scores.map(s=>s.fields)],'Top Candidates for: '+title,
    (stored?'Saved MiniLM title similarity. ':'Title word overlap in this browser, without MiniLM. ')+
    'Skill weights and batch normalization follow the thesis. Browser extraction uses simplified rules. '+(docs===sample?'Education and languages are fictional.':'Language mentions do not prove fluency.'),
    (docs===sample?'Fictional profiles':'Local PDFs · '+skipped+' skipped'));
}
function category(file){return file.webkitRelativePath.split('/').slice(1,-1).join('/')||'Root'}
function selectedFiles(){return [...$('files').files].filter(f=>/\.pdf$/i.test(f.name)&&(!$('category').value||category(f)===$('category').value))}
function count(){$('count').textContent=selectedFiles().length+' PDFs selected'}
function source(){
  invalidate();
  const mode=$('source').value, input=$('files'),csv=mode==='csv';
  input.value='';input.webkitdirectory=mode==='folder';input.multiple=!csv;input.accept=csv?'.csv':'.pdf';
  const saved=mode==='kaggle';
  $('local').hidden=mode==='sample'||saved;$('category').replaceChildren();$('category').hidden=true;$('count').textContent='';
  $('fields').hidden=csv||saved;$('title').required=!csv&&!saved;$('run').textContent=csv?'View saved ranking':'Process Resumes & Rank Candidates';
  $('preset').hidden=!saved;$('run').hidden=saved;
  if(saved){
    const labels=['Profile','Overall Score','Weighted Skill Score','Must Have Skills','Good to Have Skills','Optional Skills','Education Match','Language Match'];
    display([labels,...cohort.map((row,i)=>['IT-'+String(i+1).padStart(3,'0'),...row])],
      'Top Candidates for: Data Engineer',
      'Saved spaCy and MiniLM results, rounded to six decimals. One local-only record was removed from the original 121-row run. Rows are renumbered in score order. Skill columns show counts. Match flags use 1 for yes and 0 for no.',
      'Kaggle v1 · Saved scores');
  }
}
$('source').onchange=source;
$('files').onchange=()=>{
  invalidate();if($('source').value==='csv')return;
  const cats=[...new Set([...$('files').files].filter(f=>/\.pdf$/i.test(f.name)).map(category))].sort();
  $('category').replaceChildren(new Option('All categories',''),...cats.map(s=>new Option(s,s)));
  $('category').hidden=cats.length<2;
  if(cats.includes('INFORMATION-TECHNOLOGY'))$('category').value='INFORMATION-TECHNOLOGY';
  count();
};
$('category').onchange=count;
$('requirements').oninput=invalidate;
$('langs').oninput=defaults;$('degree').onchange=defaults;
$('clear').onclick=()=>{$('requirements').reset();source();defaults();rank(sample,0)};
async function readPDF(file,pdf){
  if(file.size>5000000)throw Error();
  const task=pdf.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,useWasm:false,stopAtErrors:true});
  try{
    const doc=await task.promise;if(doc.numPages>30)throw Error();
    let text='';
    for(let i=1;i<=doc.numPages;i++){
      const page=await doc.getPage(i);
      text+=' '+(await page.getTextContent()).items.map(t=>t.str).join(' ');
      if(text.length>120000)throw Error();
    }
    if(!text.trim())throw Error();
    const degree=['Doctorate','Master','Bachelor','Associate'].find((d,i)=>[/\b(doctorate|ph\.?d)\b/i,/\b(master|msc|mba)\b/i,/\b(bachelor|bsc)\b/i,/\b(associate|diploma)\b/i][i].test(text));
    const known=split('English, Spanish, Mandarin, Chinese, Malay, French, German, Japanese, Hindi, Korean, Arabic, Tamil, Cantonese, Italian, Portuguese, Russian, Dutch, Thai, Turkish, '+$('langs').value);
    return {id:file.name,text,degree,langs:known.filter(l=>contains(text,l)).join(', ')};
  }finally{await task.destroy()}
}
$('requirements').onsubmit=async e=>{
  e.preventDefault();invalidate();const current=version;
  $('run').disabled=true;
  try{
    const mode=$('source').value;
    if(mode==='kaggle')source();
    else if(mode==='sample')rank(sample,0);
    else if(mode==='csv'){
      const f=$('files').files[0];if(!f||f.size>5000000)throw Error('Select a ranking CSV under 5 MB.');
      const rows=parseCSV(await f.text());if(current!==version)return;
      display(rows,'Saved candidate ranking','Original CSV values in file order. No recalculation.','Saved results');
    }else{
      const files=selectedFiles(),docs=[];
      if(!files.length||files.length>3000)throw Error('Choose 1–3,000 PDF files.');
      const pdf=await import('./pdfjs/pdf.min.mjs');
      pdf.GlobalWorkerOptions.workerSrc=new URL('./pdfjs/pdf.worker.min.mjs',location.href).href;
      for(const [i,f] of files.entries()){
        if(current!==version)return;
        $('status').textContent='Reading PDF '+(i+1)+' of '+files.length+' locally…';
        try{docs.push(await readPDF(f,pdf))}catch{}
      }
      if(current!==version)return;
      if(!docs.length)throw Error('No text extracted. Use a current browser and readable text PDFs up to 5 MB and 30 pages.');
      rank(docs,files.length-docs.length);
    }
    if(innerWidth<=840)document.querySelector('section').scrollIntoView();
  }catch(err){if(current===version)$('status').textContent=err.message}
  finally{$('run').disabled=false}
};
$('download').onclick=()=>{
  const csv=output.map(row=>row.map(v=>'"'+String(v).replace(/^\s*[=+@-]/,s=>"'"+s).replaceAll('"','""')+'"').join(',')).join('\r\n');
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));
  link.download='ranking_results.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
defaults();
if(new URLSearchParams(location.search).get('source')==='kaggle'){
  $('source').value='kaggle';source();
}else rank(sample,0);
