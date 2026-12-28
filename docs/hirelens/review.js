"use strict";
// Review state stays in this tab and never changes the scored batch.
const savedByIndustry = new WeakMap();
const points = value => (100 * value).toFixed(1);
const chipList = skills => skills.map(s=>'<span>'+esc(s)+'</span>').join("") || "None";

function setupDrawer(){
  const mobile=matchMedia("(max-width:820px)");
  const drawer=$("drawer"), sidebar=$("sidebar");
  function layout(){
    if(mobile.matches) drawer.append(sidebar);
    else {
      drawer.close();
      document.body.prepend(sidebar);
    }
  }
  $("edit").onclick=()=>drawer.showModal();
  $("done").onclick=()=>drawer.close();
  drawer.onclose=()=>{
    if(mobile.matches && $("run"))$("state").scrollIntoView({block:"center"});
  };
  drawer.onclick=e=>{if(e.target===drawer)drawer.close()};
  mobile.addEventListener("change",layout);
  layout();
}

function reviewBatch(rows){
  const result=$("results"), total=groups[0].length;
  const saved=savedByIndustry.get(role) || new Set();
  savedByIndustry.set(role,saved);
  const chosen=new Set();
  const coverage=r=>total?r.must+" / "+total:"Off";
  const status=(enabled,match)=>enabled?(match?"Matched":"Not detected"):"Off";
  const factors=r=>titles.map((name,i)=>[name,weights[i]?points(r.parts[i])+" / "+weights[i]:"Off"]);
  const facts=r=>[["Must-haves",coverage(r)],["Education",status(degree(),r.education)],["Languages",status(langs().length,r.language)]];
  const lines=items=>items.map(([label,value])=>'<div class="factor"><span>'+label+'</span><b>'+value+'</b></div>').join("");
  const panel=$("reviewPanel");
  function show(title,content){
    $("reviewTitle").textContent=title;
    $("reviewBody").innerHTML=content;
    panel.showModal();
    panel.scrollTop=0;
  }
  function inspect(index){
    const r=rows[index], other=rows[index?index-1:1];
    const gap=other?Math.abs(r.score-other.score)*100:0;
    const delta=r.parts.map((v,i)=>index?other.parts[i]-v:v-other.parts[i]);
    const tied=rows.some(x=>x!==r && Math.abs(x.score-r.score)<1e-10);
    const context=!other?"Only one résumé ranked.":tied?"Shared score. Order within a tie has no significance.":
      (gap<.05?"Less than 0.1":gap.toFixed(1))+" points "+(index?"behind rank "+index:"ahead of rank 2")+
      ". Largest advantage for the higher score: "+titles[delta.indexOf(Math.max(...delta))].toLowerCase()+".";
    show(r.profile.id+" · Rank "+(index+1),
      '<div class="scoreHero"><strong>'+points(r.score)+' / 100</strong>Relative score</div><p>'+context+'</p>'+
      lines(facts(r))+'<h3>Matched skills</h3><div class="chips">'+chipList(r.matched)+'</div>'+
      '<h3>Not detected</h3><div class="chips missing">'+chipList(r.missing)+'</div>'+
      '<p>Check the résumé for wording the parser may have missed.</p>'+
      '<h3>Points by factor</h3>'+lines(factors(r))+
      '<details><summary>Detailed score calculation</summary><p>Original score '+r.score+'</p>'+
      lines(titles.map((name,i)=>[name,weights[i]?r.values[i]+" × "+weights[i]+"% = "+r.parts[i]:"Off"]))+
      '<p>Skill points '+r.points+' · Cosine similarity '+r.similarity+'</p></details>'+
      '<details><summary>Extracted résumé text</summary><pre>'+esc(r.profile.text)+'</pre></details>'+
      '<a class="resume" href="'+r.profile.pdf+'" download="HireLens-'+r.profile.id.replace(" ","-")+'.pdf">↓ Download original résumé (PDF)</a>');
  }
  result.hidden=false;
  result.innerHTML=`
    <div class="line"><h2>Ranked candidates</h2><button id="csv">↓ Download results</button></div>
    <p>${esc(positionTitle())} · Relative score out of 100. Scores compare this batch only and do not predict hiring success. Filters preserve original ranks.</p>
    <div class="filters">
      <label>Candidate ID<input id="query" type="search" placeholder="Search profiles"></label>
      <label>Min. score<input id="minimum" type="number" min="0" max="100" step="0.1" placeholder="Any"></label>
      <label>Must-haves<select id="coverage" ${total?"":"disabled"}><option value="0">Any</option>${groups[0].map((_,i)=>'<option value="'+(i+1)+'">At least '+(i+1)+' of '+total+'</option>').join("")}</select></label>
      <label>Sort by<select id="order"><option>Rank</option><option>Must-haves</option>${titles.map(t=>'<option>'+t+'</option>').join("")}</select></label>
    </div>
    <div class="tools"><label><input type="checkbox" id="onlySaved"> Shortlist <span id="savedCount"></span></label>
    <button id="clear">Clear filters</button><button id="unselect" hidden>Clear selection</button><button id="compare" disabled>Compare</button></div>
    <p id="count" role="status"></p>
    <div class="scroll"><table><thead><tr><th>Rank</th><th>Candidate</th><th>Score / 100</th><th>Must-haves</th><th>Shortlist</th><th>Compare</th></tr></thead><tbody id="list"></tbody></table></div>`;
  $("csv").onclick=()=>download(rows);
  const key=r=>[0,r.must,r.points,r.similarity,r.education,r.language][$("order").selectedIndex];
  function refresh(){
    const query=lower($("query").value);
    const visible=rows.map((r,i)=>({r,i})).filter(({r})=>
      lower(r.profile.id).includes(query) && (!$("onlySaved").checked||saved.has(r.profile.id)) &&
      ($("minimum").value===""||r.score*100>=Number($("minimum").value)) && r.must>=Number($("coverage").value));
    visible.sort((a,b)=>key(b.r)-key(a.r));
    $("list").closest(".scroll").scrollTop=0;
    $("count").textContent=visible.length?visible.length+" of "+rows.length+" · Select a profile to review or compare 2–3 candidates.":"No matching profiles. Try clearing the filters.";
    $("savedCount").textContent="("+saved.size+")";
    $("list").innerHTML=visible.map(({r,i})=>`<tr data-index="${i}">
      <td data-name="Rank">#${i+1}</td><td><button class="profile">${r.profile.id}</button></td>
      <td data-name="Score"><meter min="0" max="1" value="${r.score}"></meter> ${points(r.score)}</td>
      <td data-name="Must-haves">${coverage(r)}</td>
      <td><button class="save" aria-label="Shortlist ${r.profile.id}" aria-pressed="${saved.has(r.profile.id)}">${saved.has(r.profile.id)?"★ Saved":"☆ Save"}</button></td>
      <td><label><input type="checkbox" aria-label="Compare ${r.profile.id}" ${chosen.has(i)?"checked":""}><span>Compare</span></label></td></tr>`).join("");
    sync();
  }
  function sync(){
    $("compare").disabled=chosen.size<2;
    $("unselect").hidden=!chosen.size;
    $("compare").textContent="Compare ("+chosen.size+")";
    $("list").querySelectorAll("input").forEach(el=>el.disabled=chosen.size>=3&&!el.checked);
  }
  $("list").onclick=e=>{
    const tr=e.target.closest("tr");
    if(!tr || e.target.closest("label"))return;
    const i=Number(tr.dataset.index), id=rows[i].profile.id;
    const save=e.target.closest(".save");
    if(!save)return inspect(i);
    if(saved.has(id))saved.delete(id);else saved.add(id);
    if($("onlySaved").checked)return refresh();
    save.setAttribute("aria-pressed",saved.has(id));
    save.textContent=saved.has(id)?"★ Saved":"☆ Save";
    $("savedCount").textContent="("+saved.size+")";
  };
  $("list").onchange=e=>{
    const i=Number(e.target.closest("tr").dataset.index);
    if(e.target.checked)chosen.add(i);else chosen.delete(i);
    sync();
  };
  $("unselect").onclick=()=>{chosen.clear();refresh()};
  $("compare").onclick=()=>show("Compare candidates",'<div class="comparison">'+[...chosen].sort((a,b)=>a-b).map(i=>{
    const r=rows[i];
    return '<section><b>'+r.profile.id+' · #'+(i+1)+'</b><h3>'+points(r.score)+' / 100</h3>'+lines(facts(r))+
      '<h3>Points by factor</h3>'+lines(factors(r))+'<h3>Not detected</h3><div class="chips missing">'+chipList(r.missing)+'</div></section>';
  }).join("")+'</div><button id="uncheck">Clear comparison</button>');
  panel.onclick=e=>{if(e.target.id==="uncheck"){chosen.clear();panel.close();refresh()}};
  for(const id of ["query","minimum","coverage","order","onlySaved"])$(id).oninput=refresh;
  $("clear").onclick=()=>{
    $("query").value=$("minimum").value="";
    $("coverage").selectedIndex=$("order").selectedIndex=0;
    $("onlySaved").checked=false;
    refresh();
  };
  refresh();
}
