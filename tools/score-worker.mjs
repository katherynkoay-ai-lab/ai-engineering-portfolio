import { parentPort } from 'node:worker_threads';
import { demo, read, rank, hash } from './engine.mjs';
const role=Object.assign(demo.roles[0],JSON.parse(read('kaggle/group-0.json')));
parentPort.on('message',()=>{
  const t=performance.now();
  const rows=rank(role,role.groups,'Master',['Spanish'],[40,30,20,10]);
  const elapsed=performance.now()-t;
  const signature=hash(JSON.stringify(rows.map(r=>[r.profile.id,r.score])));
  parentPort.postMessage({count:rows.length,elapsed,signature});
});
