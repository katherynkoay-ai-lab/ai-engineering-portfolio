import assert from 'node:assert/strict';
import test from 'node:test';
import { dataset, metrics, distribution, rank, compare, titles, demo } from '../tools/engine.mjs';

test('Metrics reward ideal graded order and penalize missed results',()=>{
  assert.deepEqual(metrics([3,2,1,0,0]),[1,.6,1]);
  assert.deepEqual(metrics([...Array(10).fill(0),1]),[0,0,0]);
  assert.throws(()=>metrics([0,0,0,0,0]));
  assert.ok(metrics([1,3,0,0,0])[0]<1);
  assert.deepEqual(distribution([.25,.25,.25]),[.25,.25,.25]);
});

test('Cross-industry evaluation has unique text and finite unit vectors',()=>{
  const {profiles,count}=dataset();
  assert.equal(count,2483);
  assert.equal(new Set(profiles.map(p=>p.key)).size,2481);
  assert.equal(profiles.length,2481);
  assert.equal(titles.length,24);
  for(const p of profiles) assert.ok(Math.abs(Math.hypot(...p.embedding)-1)<1e-4);
  for(const vector of titles) {
    assert.equal(vector.length,384);
    assert.ok(compare(profiles.slice(0,3),vector).every(Number.isFinite));
  }
  assert.throws(()=>compare([],Array(384).fill(0)));
});

test('Identity-only metadata cannot alter a score when the evidence is frozen',()=>{
  const base={text:'Python SQL',level:3,languages:['Spanish']};
  const profiles=['A','B'].map(id=>({...base,id,name:id}));
  const rows=rank({profiles,similarity:[.7,.7]},demo.roles[0].groups,'Master',['Spanish'],[40,30,20,10]);
  assert.equal(rows[0].score,rows[1].score);
  assert.deepEqual(rows[0].parts,rows[1].parts);
});

test('Language gate requires all requested languages and missing evidence stays finite',()=>{
  const profiles=[{text:'',languages:['Spanish'],level:0},{text:'',languages:['Spanish','English'],level:0}];
  const rows=rank({profiles,similarity:[0,0]},[['SQL'],[],[]],'Master',['Spanish','English'],[40,30,20,10]);
  assert.equal(rows[0].score,.1);
  assert.equal(rows[1].score,0);
  for(const r of rows) assert.equal(r.parts.reduce((a,b)=>a+b),r.score);
});

import { restricted } from '../tools/policy.mjs';
test('Privacy guard rejects raw exports and permits the reviewed reports',()=>{
  for(const path of ['docs/new.PDF','local-review/notes.md','scores.csv','raw.json','new.zip','dump.docx','.env'])
    assert.equal(restricted(path),true);
  for(const path of ['README.md','projects/intelligent-resume-parser/retrieval.json','tools/monitor.mjs'])
    assert.equal(restricted(path),false);
});
