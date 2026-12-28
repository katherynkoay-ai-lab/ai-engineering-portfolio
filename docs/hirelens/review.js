"use strict";
// Only shortlist IDs persist. Never store résumé text, scores or requirements.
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
  const storageKey="hirelens.kaggle.v1."+role.industry;
  let saved=savedByIndustry.get(role), persistent=true;
  if(!saved){
    saved=new Set();
    try{
      const ids=JSON.parse(localStorage.getItem(storageKey)||"[]");
      const valid=new Set(rows.map(r=>r.profile.id));
      if(Array.isArray(ids))for(const id of ids)if(valid.has(id))saved.add(id);
    }catch{persistent=false}
  }
  function persist(){
    try{
      if(saved.size)localStorage.setItem(storageKey,JSON.stringify([...saved]));
      else localStorage.removeItem(storageKey);
      persistent=true;
    }catch{persistent=false}
  }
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
    <div class="line"><h2>Ranked candidates</h2><div class="exportBar"><select aria-label="CSV export scope" id="scope"><option value="filtered"></option><option value="all"></option><option value="saved"></option></select><button id="csv">↓ Export CSV</button></div></div>
    <p>${esc(positionTitle())} · Scores are relative to this batch and do not predict hiring success.</p>
    <button id="toggleFilters" aria-controls="filterPanel" aria-expanded="false">Filters and shortlist</button>
    <div id="filterPanel"><div class="filters">
      <label>Candidate ID<input id="query" type="search" placeholder="Search profiles"></label>
      <label>Min. score<input id="minimum" type="number" min="0" max="100" step="0.1" placeholder="Any"></label>
      <label>Must-haves<select id="coverage" ${total?"":"disabled"}><option value="0">Any</option>${groups[0].map((_,i)=>'<option value="'+(i+1)+'">At least '+(i+1)+' of '+total+'</option>').join("")}</select></label>
      <label>Sort by<select id="order"><option>Rank</option><option>Must-haves</option>${titles.map(t=>'<option>'+t+'</option>').join("")}</select></label>
    </div>
    <div class="tools"><label><input type="checkbox" id="onlySaved"> Show shortlisted only <span id="savedCount"></span></label>
    <button id="clear">Clear filters</button><button id="forget">Clear shortlist</button></div>
    <small id="retention"></small></div>
    <div class="tools compareTools"><span>Compare 2–3 profiles using the checkboxes.</span><button id="unselect" hidden>Clear selection</button><button id="compare" disabled>Compare</button></div>
    <p id="count" role="status"></p>
    <div class="scroll"><table><thead><tr><th>Rank</th><th>Candidate</th><th>Score / 100</th><th>Must-haves</th><th>Shortlist</th><th>Compare</th></tr></thead><tbody id="list"></tbody></table></div>`;
  $("toggleFilters").onclick=()=>{
    const open=$("toggleFilters").getAttribute("aria-expanded")==="true";
    $("toggleFilters").setAttribute("aria-expanded",String(!open));
  };
  let filtered=[];
  const shortlisted=()=>rows.filter(r=>saved.has(r.profile.id));
  const exportRows=()=>({all:rows,filtered,saved:shortlisted()})[$("scope").value];
  function summary(){
    $("savedCount").textContent="("+saved.size+")";
    $("forget").disabled=!saved.size;
    $("retention").textContent=persistent?"Shortlist IDs stay in this browser for this industry until cleared.":"Browser storage unavailable. Changes last only in this tab.";
    const labels=["Filtered candidates","All candidates","Shortlisted candidates"];
    [filtered.length,rows.length,saved.size].forEach((n,i)=>$("scope").options[i].textContent=labels[i]+" ("+n+")");
    $("csv").disabled=!exportRows().length;
  }
  $("scope").onchange=summary;
  $("csv").onclick=()=>download(exportRows(),$("scope").value);
  $("forget").onclick=()=>{
    if(confirm("Clear the shortlist for "+role.industry+"?")){
      saved.clear();persist();refresh();
    }
  };
  const key=r=>[0,r.must,r.points,r.similarity,r.education,r.language][$("order").selectedIndex];
  function refresh(){
    const query=lower($("query").value);
    const visible=rows.map((r,i)=>({r,i})).filter(({r})=>
      lower(r.profile.id).includes(query) && (!$("onlySaved").checked||saved.has(r.profile.id)) &&
      ($("minimum").value===""||Number(points(r.score))>=Number($("minimum").value)) && r.must>=Number($("coverage").value));
    visible.sort((a,b)=>key(b.r)-key(a.r));
    $("list").closest(".scroll").scrollTop=0;
    filtered=visible.map(item=>item.r);
    summary();
    const active=[query,$("minimum").value,Number($("coverage").value),$("onlySaved").checked,$("order").selectedIndex].filter(Boolean).length;
    $("toggleFilters").textContent="Filters and shortlist"+(active?" ("+active+" active)":"");
    const empty=$("onlySaved").checked&&!saved.size
      ?"Your shortlist is empty. Turn off Show shortlisted only, then use ☆ Shortlist on a profile."
      :query&&!rows.some(r=>lower(r.profile.id).includes(query))?"No matching ID. Try fewer digits or clear the filters."
      :"No candidates meet your current filters. Adjust the criteria or clear the filters.";
    $("count").textContent=visible.length?visible.length+" of "+rows.length+" · Select a profile to review.":empty;
    $("list").closest(".scroll").hidden=!visible.length;
    if(!visible.length)$("toggleFilters").setAttribute("aria-expanded","true");
    $("list").innerHTML=visible.map(({r,i})=>`<tr data-index="${i}">
      <td data-name="Rank">#${i+1}</td><td><button class="profile">${r.profile.id}</button></td>
      <td data-name="Score"><meter min="0" max="1" value="${r.score}"></meter> ${points(r.score)}</td>
      <td data-name="Must-haves">${coverage(r)}</td>
      <td><button class="save" aria-label="Shortlist ${r.profile.id}" aria-pressed="${saved.has(r.profile.id)}">${saved.has(r.profile.id)?"★ Shortlisted":"☆ Shortlist"}</button></td>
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
    persist();
    if($("onlySaved").checked)return refresh();
    save.setAttribute("aria-pressed",saved.has(id));
    save.textContent=saved.has(id)?"★ Shortlisted":"☆ Shortlist";
    summary();
  };
  $("list").onchange=e=>{
    const i=Number(e.target.closest("tr").dataset.index);
    if(e.target.checked)chosen.add(i);else chosen.delete(i);
    sync();
  };
  $("unselect").onclick=()=>{chosen.clear();refresh()};
  $("compare").onclick=()=>{
    const picks=[...chosen].sort((a,b)=>a-b).map(i=>rows[i]);
    const fields=r=>[["Score / 100",points(r.score)],...facts(r),...factors(r)];
    const compact='<div class="compactCompare"><table><thead><tr><th>Profile</th>'+
      picks.map(r=>'<th scope="col">'+r.profile.id.replace("Profile ","#")+'</th>').join("")+
      '</tr></thead><tbody>'+fields(picks[0]).map(([label],i)=>
        '<tr><th scope="row">'+(i===4?"Skill points":i===5?"Role points":i>5?label+" points":label)+'</th>'+
        picks.map(r=>'<td>'+fields(r)[i][1]+'</td>').join("")+'</tr>').join("")+'</tbody></table>'+
      picks.map(r=>'<details><summary>'+r.profile.id+' · Skills</summary><h3>Matched</h3><div class="chips">'+chipList(r.matched)+
        '</div><h3>Not detected</h3><div class="chips missing">'+chipList(r.missing)+'</div></details>').join("")+'</div>';
    const cards=picks.map(r=>'<section><b>'+r.profile.id+' · Rank '+(rows.indexOf(r)+1)+'</b><h3>'+points(r.score)+' / 100</h3>'+
      lines(facts(r))+'<h3>Points by factor</h3>'+lines(factors(r))+
      '<h3>Not detected</h3><div class="chips missing">'+chipList(r.missing)+'</div></section>').join("");
    show("Compare candidates",compact+'<div class="comparison">'+cards+'</div><button id="uncheck">Clear comparison</button>');
  };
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
