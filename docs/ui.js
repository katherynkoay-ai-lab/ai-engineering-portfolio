const el = id => document.getElementById(id);
let selected, expanded = false;
demo.roles.forEach((r,i)=>el('role').add(new Option(r.name,i)));
const chip = s => '<span class="chip">'+s+'</span>';
function draw(){
  const role = demo.roles[el('role').value], w = Number(el('mix').value);
  el('job').textContent = role.job;
  el('terms').innerHTML = role.terms.map(chip).join('');
  el('sw').textContent = w+'%';
  el('mw').textContent = (100-w)+'%';
  el('tip').textContent = role===demo.roles[0] ? 'Try both extremes. Compare P01 and P02 to see why the lead changes.' : 'Select a profile to inspect its text and see how each signal contributes.';
  const rows = demo.people.map(p=>{
    const s=role.scores[p.id], a=w*s.skills, b=(100-w)*s.meaning;
    return {...p,...s,a,b,total:a+b};
  }).sort((a,b)=>b.total-a.total || a.id.localeCompare(b.id));
  const shown=rows.slice(0,expanded?15:6);
  const row=shown.find(p=>p.id===selected)||shown[0];
  el('list').innerHTML=shown.map((p,i)=>`<button class="row" data-id="${p.id}" aria-pressed="${row===p}"><small>${i+1}</small><span>${p.focus} <small>· ${p.id}</small><span class="track"><i style="width:${p.a}%"></i><i style="width:${p.b}%"></i></span></span><b>${p.total.toFixed(1)}</b></button>`).join('');
  el('more').textContent=expanded?'Show top six':'Show all 15 profiles';
  el('more').setAttribute('aria-expanded',String(expanded));
  el('code').textContent=row.id;
  const missing=role.terms.filter(t=>!row.found.includes(t));
  el('evidence').innerHTML=`<h3>${row.focus}</h3><p>${row.text}</p>
    <h4>Matched requirements</h4>${row.found.map(chip).join('')||'None'}
    <h4>Not mentioned</h4>${missing.join(', ')||'All mentioned'}
    <hr><div class="line">Skills · ${(row.skills*100).toFixed(1)}% × ${w}% <b>${row.a.toFixed(1)}</b></div>
    <div class="line">Meaning · ${(row.meaning*100).toFixed(1)}% × ${100-w}% <b>${row.b.toFixed(1)}</b></div>
    <div class="line total">Total points <span>${row.total.toFixed(1)}</span></div>`;
}
function update(){selected=null;draw()}
el('list').onclick=e=>{
  const btn=e.target.closest('button'); if(!btn)return;
  selected=btn.dataset.id;draw();
  el('list').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  if(window.innerWidth<=1000)document.querySelector('aside').scrollIntoView({block:'nearest'});
};
el('role').onchange=update;
el('mix').oninput=update;
el('more').onclick=()=>{expanded=!expanded;draw()};
for(const [id,value] of [['skills',100],['semantic',0],['reset',60]]){
  el(id).onclick=()=>{el('mix').value=value;update()};
}
draw();
