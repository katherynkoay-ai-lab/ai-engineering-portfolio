import { performance } from 'node:perf_hooks';
import { readFileSync } from 'node:fs';
import { root, hash, demo, rank } from './engine.mjs';
import assert from 'node:assert/strict';
const site='https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/hirelens/';
const paths=['index.html','app.js','score.js','review.js','style.css','minilm.js','logo.svg','kaggle/index.js','kaggle/titles.json','kaggle/group-0.json'];
const times=[];
for(const path of paths) {
  const start=performance.now();
  const response=await fetch(site+path,{signal:AbortSignal.timeout(20000),redirect:'error'});
  assert.equal(response.status,200,path);
  const body=Buffer.from(await response.arrayBuffer());
  const ms=Math.round(performance.now()-start);
  const local=readFileSync(new URL('docs/hirelens/'+path,root));
  const canonical=b=>b.toString().replaceAll('\r\n','\n');
  if(hash(canonical(body))!==hash(canonical(local))) throw Error('Deployment drift in '+path);
  if(path==='kaggle/group-0.json'){
    const role=Object.assign(demo.roles[0],JSON.parse(body));
    const rows=rank(role,role.groups,'Master',['Spanish'],[40,30,20,10]);
    assert.equal(rows.length,120);
    assert.equal(rows[0].profile.id,'Profile 2149');
    assert.equal((rows[0].score*100).toFixed(1),'72.6');
  }
  times.push(ms);
  console.log(path,ms+' ms',body.length+' bytes');
}
console.log('Deployment verified. Slowest asset',Math.max(...times),'ms');
