import { performance } from 'node:perf_hooks';
import { demo, dataset, compare, titles, rank } from './engine.mjs';
import assert from 'node:assert/strict';

const {profiles} = dataset();
const batches = [];
for (const size of [10,120,1000,profiles.length,5000]) {
  const batch = Array.from({length:size},(_,i)=>profiles[i%profiles.length]);
  const times = [];
  let expected;
  for (let run=0; run<12; run++) {
    const start = performance.now();
    const similarity = compare(batch,titles[0]);
    const rows = rank({profiles:batch, similarity},demo.roles[0].groups,'Master',['Spanish'],[40,30,20,10]);
    const ms = performance.now()-start;
    assert.equal(rows.length,size);
    assert.ok(rows.every((r,i)=>Number.isFinite(r.score) && (!i||rows[i-1].score>=r.score)));
    const signature = rows.map(r=>r.profile.id+':'+r.score).join(',');
    expected ??= signature;
    assert.equal(signature,expected);
    if (run>=2) times.push(ms);
  }
  times.sort((a,b)=>a-b);
  const median = (times[4]+times[5])/2;
  batches.push({size,medianMs:+median.toFixed(2),maxMs:+times.at(-1).toFixed(2),
    rowsPerSecond:Math.round(size*1000/median)});
}
console.log(JSON.stringify({node:process.version,platform:process.platform,unique:profiles.length,
  warmups:2,repeats:10,batches},null,2));
