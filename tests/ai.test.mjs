import test from 'node:test';
import assert from 'node:assert/strict';
import { evidence,supported } from '../tools/context.mjs';
import { sensitive } from '../tools/review-guard.mjs';
import { verify,release } from '../tools/release.mjs';
import { start } from '../tools/load-service.mjs';
import { read, demo, compare, titles } from '../tools/engine.mjs';

test('Context experiment distinguishes intent, negation, job requirements and aliases',()=>{
  assert.equal(evidence('Never used Python','Python'),'negated');
  assert.equal(evidence('Planning to learn SQL','SQL'),'intent');
  assert.equal(evidence('Our vacancy requires SQL','SQL'),'requirement');
  assert.equal(evidence('Implemented HACCP controls','Food Safety'),'alias');
  assert.equal(evidence('NoSQL','SQL'),'absent');
  assert.equal(evidence('Used C++ daily','C'),'absent');
  assert.ok(supported('Never used Python before. Used Python daily in 2023.','Python'));
  assert.ok(supported('Taught lesson-planning workshops.','Lesson Planning'));
});

test('Report guard blocks a contact address and a disguised grading row',()=>{
  assert.ok(sensitive('contact: demo@example.invalid'));
  assert.ok(sensitive('Title,Profile 0001,3'));
  assert.ok(sensitive('{"profile":"Profile 0001","grade":2}'));
  assert.equal(sensitive('precision 0.70, recall 0.067'),false);
});

test('Release verification catches changed model inputs',()=>{
  assert.equal(verify(),release.revision);
  assert.throws(()=>verify(file=>read(file)+' '),/Release drift/);
});

test('Local scoring fixture requires access, limits routes and returns aggregates',async t=>{
  const app=await start();
  t.after(()=>app.close());
  const get=(path,options={})=>fetch(app.url+path,{headers:app.headers,signal:AbortSignal.timeout(10000),...options});
  assert.equal((await get('/metrics',{headers:{}})).status,401);
  assert.equal((await get('/benchmark',{headers:{authorization:'Bearer '+'0'.repeat(64)}})).status,401);
  assert.equal((await get('/benchmark',{method:'POST'})).status,405);
  assert.equal((await get('/benchmark?title=X')).status,404);
  assert.deepEqual(await (await get('/benchmark')).json(),{count:120});
  const stats=await (await get('/metrics')).json();
  assert.equal(stats.completed,1);
  assert.equal(stats.denied,2);
  assert.equal(stats.errors,0);
});

test('Stored MiniLM preset scores agree with cosine similarity across every readable record',()=>{
  let count=0;
  for(const i of demo.roles.keys()){
    const data=JSON.parse(read('kaggle/group-'+i+'.json'));
    const values=compare(data.profiles,titles[i]);
    assert.equal(values.length,data.similarity.length);
    for(const [j,v] of values.entries()){
      assert.ok(Math.abs(v-data.similarity[j])<=1e-6,'Cached similarity drift');
      count++;
    }
  }
  assert.equal(count,2483);
});
