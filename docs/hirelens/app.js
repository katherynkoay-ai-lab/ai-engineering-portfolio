"use strict";
const $ = id=>document.getElementById(id);
const titles=["Skills","Role similarity","Education","Languages"];
const tiers=["Must-have skills","Preferred skills","Optional skills"];
const split=s=>s.split(/[,;\n]/).map(s=>s.trim()).filter(Boolean);
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
let role,groups,weights;
const positionTitle=()=>$("position").value.trim();
const titlePreset=()=>demo.roles.find(r=>lower(r.title)===lower(positionTitle()));
let generation=0;
async function scoringRole(){
  const selected=titlePreset();
  if(selected===role && positionTitle()===role.title)return role;

  const title=positionTitle();
  const {similarities}=await import("./minilm.js?v=kaggle2");
  return {...role,similarity:await similarities(title,role.profiles,demo.roles.indexOf(selected))};
}
const langs=()=>split($("language").value);
const degree=()=>$("degree").value;
let count;
function cards(items) {
  const icons=["M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6 M9 16h6","M3 7h18v13H3z M9 7V4h6v3 M3 12h18 M12 11v3","M3 6l2 2 4-4 M12 6h9 M3 14l2 2 4-4 M12 14h9 M12 20h9"];
  $("cards").innerHTML=items.map(([label,value],i)=>'<div><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'+label+'</span><strong>'+esc(value)+'</strong></div>').join("");
}
function ready() {
  if(!role || role!==demo.roles[Number($("role").value)])return;
  generation++;
  $("results").hidden=true;
  $("intro").hidden=false;
  cards([["Résumés",count],["Position",positionTitle()||"Set a title"],["Must-haves",groups[0].length]]);
  const all=groups.flat().map(lower);
  const total=weights.reduce((a,b)=>a+b,0);
  $("total").textContent="Total "+total.toFixed(1)+"% of 100%";
  $("titleHint").textContent=titlePreset()?"AI matches résumés to this position.":positionTitle()?"First use requires a one-time 100 MB model download.":"Enter a position title.";
  const error=!/[\p{L}]/u.test(positionTitle())?"Enter a position title.":!all.length?"Add at least one skill.":new Set(all).size!==all.length?"Assign each skill to only one group.":weights.some(n=>n<0||n>100)||Math.abs(total-100)>1e-6?"Adjust weights to total 100%.":"";
  const summary=[role.industry,degree()||"No degree required",langs().join(", ")||"No language required"].join(" · ");
  $("state").innerHTML='<div class="review"><b>'+(error?"Check requirements":"Ready to rank")+'</b><p>'+esc(error||summary)+'</p><button id="run" '+(error?"disabled":"")+'><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 20V9h6v11z M9 20V4h6v16z M15 20V12h6v8z"/></svg>Rank candidates</button></div>';
  $("run").onclick=render;
}
function resetWeights(){
  if(!role)return;
  const ed=!!degree(), lang=!!langs().length;
  weights=ed?(lang?[40,30,20,10]:[45,35,20,0]):(lang?[45,35,0,20]:[57.1,42.9,0,0]);
  $("weights").innerHTML=weights.map((w,i)=>'<label>'+titles[i]+' (%)<input type="number" min="0" max="100" step="0.1" value="'+w+'" '+(!w?"disabled":"")+'></label>').join("");
  $("weights").querySelectorAll("input").forEach((el,i)=>el.oninput=()=>{weights[i]=Number(el.value);ready()});
  ready();
}
function tags(i) {
  const box=$("tier"+i);
  box.innerHTML=groups[i].map((s,j)=>'<button class="tag" type="button" aria-label="Remove '+esc(s).replaceAll('"',"&quot;")+'">'+esc(s)+' ×</button>').join("")+'<input aria-label="Add '+tiers[i].toLowerCase()+'" aria-describedby="skillHint" placeholder="+ Add" maxlength="60">';
  box.querySelectorAll("button").forEach((button,j)=>button.onclick=()=>{groups[i].splice(j,1);tags(i);ready();box.querySelector("input").focus()});
  const input=box.querySelector("input");
  input.onkeydown=e=>{
    if(e.key==="Enter"||e.key===","){
      e.preventDefault();
      groups[i].push(...split(input.value));tags(i);ready();box.querySelector("input").focus();
    }
  };
}
async function preset(index){
  const version=++generation;
  const next=demo.roles[index];
  role=undefined;
  $("role").value=String(index);
  $("results").hidden=true;
  $("intro").hidden=false;
  $("examples").open=false;
  $("profiles").replaceChildren();
  $("available").textContent="Loading résumés…";
  $("state").textContent="Loading "+next.industry+"…";
  if(!next.profiles){
    try{
      const response=await fetch("kaggle/group-"+index+".json");
      if(!response.ok)throw Error("Unavailable");
      Object.assign(next,await response.json());
    }catch{
      if(version===generation){
        $("available").textContent="Résumés unavailable";
        $("state").textContent="Could not load résumés. Reset to retry.";
      }
      return;
    }
  }
  if(version!==generation)return;
  role=next;
  count=role.profiles.length;
  $("available").textContent=role.total+" PDFs available"+(role.total>count?" · "+(role.total-count)+" skipped":"");
  $("profiles").innerHTML=[...role.skipped,...role.profiles].map(p=>
    '<p><a download href="'+p.pdf+'">'+p.id+' · Download original PDF</a>'+(!p.text?' · No readable text':'')+'</p>').join("");
  $("position").value=role.title;
  groups=role.groups.map(g=>g.slice());
  groups.forEach((_,i)=>tags(i));
  $("degree").value=index?"":"Master";
  $("language").value=index?"":"Spanish";
  resetWeights();
}
function download(rows,scope){
  const data=[["Profile","Match Score (100)","Raw Model Score","Skill points","Must-haves","Similarity","Education match","Language match"],...rows.map(r=>[r.profile.id,points(r.score),r.score,r.points,r.must,r.similarity,r.education,r.language])];
  const url=URL.createObjectURL(new Blob([data.map(r=>r.join(",")).join("\r\n")],{type:"text/csv"}));
  const a=document.createElement("a");a.href=url;a.download="hirelens-"+scope+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function render(){
  const version=++generation;
  if(!titlePreset()){
    $("results").hidden=true;
    $("state").innerHTML='<div class="review">Preparing MiniLM and scoring this title locally…</div>';
  }
  let scoring;
  try{scoring=await scoringRole()}
  catch(error){
    if(version!==generation)return;
    console.error(error);
    ready();
    $("state").querySelector("p").textContent="MiniLM could not load. Check your connection and retry, or choose a preset title.";
    $("state").querySelector("b").textContent="Ranking unavailable";
    return;
  }
  if(version!==generation)return;
  const rows=rank(scoring,groups,degree(),langs(),weights);

  $("intro").hidden=true;
  $("state").innerHTML='<div class="complete"><b>✓ &nbsp; '+count+' of '+role.total+' ranked · '+(role.total-count)+' skipped</b><button id="again">Re-rank</button></div>';
  $("again").onclick=render;
  reviewBatch(rows);
  $("again").focus({preventScroll:true});
}
demo.roles.forEach((r,i)=>$("role").add(new Option(r.industry,i)));
tiers.forEach((t,i)=>$(i===2?"optional":"skills").insertAdjacentHTML("beforeend",'<div class="label">'+t+'</div><div class="tags" id="tier'+i+'"></div>'));
$("tier0").insertAdjacentHTML("afterend",'<small id="skillHint">Type a skill and press Enter to add it.</small>');
$("position").oninput=ready;
$("role").onchange=e=>preset(Number(e.target.value));
$("degree").onchange=resetWeights;
$("language").oninput=resetWeights;
$("reset").onclick=()=>preset(Number($("role").value));
setupDrawer();
preset(0);
