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
  $("titleHint").textContent=titlePreset()?"MiniLM similarity for this preset title.":positionTitle()?"First custom title downloads ~100 MB.":"Enter a position title.";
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
function download(rows){
  const data=[["Profile","Score","Skill points","Must-haves","Similarity","Education match","Language match"],...rows.map(r=>[r.profile.id,r.score,r.points,r.must,r.similarity,r.education,r.language])];
  const url=URL.createObjectURL(new Blob([data.map(r=>r.join(",")).join("\r\n")],{type:"text/csv"}));
  const a=document.createElement("a");a.href=url;a.download="hirelens-ranking.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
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
  cards([["Processed",role.total],["Ranked",count],["Skipped",role.total-count]]);
  $("intro").hidden=true;
  $("state").innerHTML='<div class="complete"><b>✓ &nbsp; Ranking complete</b><button id="again">Re-rank candidates</button></div>';
  $("again").onclick=render;
  const result=$("results");result.hidden=false;
  result.innerHTML='<div class="line"><h2>Ranked candidates</h2><button id="csv">↓ &nbsp; Download results</button></div><p>'+esc(positionTitle())+(titlePreset()?"":" · MiniLM")+' · Scores use the extracted résumé text. Identical scores are tied. Select a profile to review its score.</p><div class="scroll"><table><thead><tr><th>Rank</th><th>Candidate</th><th>Score</th><th>Must-haves</th></tr></thead><tbody>'+
    rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td><button class="profile" aria-expanded="false">'+r.profile.id+'</button></td><td><meter min="0" max="1" value="'+r.score+'"></meter> '+r.score.toFixed(3)+'</td><td>'+(groups[0].length?r.must+"/"+groups[0].length:"—")+'</td></tr>').join("")+'</tbody></table></div>';
  $("csv").onclick=()=>download(rows);
  result.querySelectorAll("tbody tr").forEach((tr,i)=>tr.onclick=()=>{
    const btn=tr.querySelector("button"), open=btn.getAttribute("aria-expanded")==="true";
    result.querySelector(".detail")?.remove();
    result.querySelectorAll(".profile").forEach(b=>b.setAttribute("aria-expanded",false));
    if(open)return;
    btn.setAttribute("aria-expanded",true);
    const r=rows[i],other=rows[i?i-1:1],gap=Math.abs(other.score-r.score);
    const delta=r.parts.map((v,k)=>i?other.parts[k]-v:v-other.parts[k]);
    const factor=titles[delta.indexOf(Math.max(...delta))];
    const tied=rows.some(item=>item!==r && Math.abs(item.score-r.score)<1e-10);
    const context=tied?"Shared score. Order within a tie has no significance.":gap.toPrecision(4)+" points "+(i?"behind rank "+i:"ahead of rank 2")+". Largest advantage for the higher score: "+factor.toLowerCase()+".";
    const detail=tr.parentNode.insertRow(tr.sectionRowIndex+1);detail.className="detail";
    const cell=detail.insertCell();cell.colSpan=4;

    cell.innerHTML='<div class="line"><b>Score breakdown · '+r.score.toFixed(5)+'</b>'+
      '<button class="resume" aria-label="Download original résumé for '+r.profile.id+' (PDF)">↓ &nbsp; Download original résumé (PDF)</button></div><p>'+context+'</p>'+
      titles.map((t,j)=>'<div class="factor"><span>'+t+'</span><span>'+(weights[j]?r.values[j].toFixed(4)+" × "+weights[j]+"% = "+r.parts[j].toFixed(5):"Off")+'</span></div>').join("")+
      '<p>Skill points '+r.points+' · Cosine similarity '+r.similarity.toFixed(5)+'</p><p><b>Matched</b> '+esc(r.matched.join(", ")||"None")+'</p><p><b>Not detected</b> '+esc(r.missing.join(", ")||"None")+'</p><b>Original Kaggle résumé · extracted text</b><p>'+esc(r.profile.text)+'</p>';
    cell.querySelector(".resume").onclick=()=>{
      const link=document.createElement("a");
      link.href=r.profile.pdf;
      link.download="HireLens-"+r.profile.id.replace(" ","-")+".pdf";
      link.click();
    };
  });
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
preset(0);
