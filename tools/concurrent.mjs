import { start } from './load-service.mjs';
import assert from 'node:assert/strict';

const app=await start();
const get=path=>fetch(app.url+path,{headers:app.headers,signal:AbortSignal.timeout(15000)});
try{
  const run=async()=>{
    const t=performance.now();
    const response=await get('/benchmark');
    assert.equal(response.status,200);
    assert.equal((await response.json()).count,120);
    return performance.now()-t;
  };
  await Promise.all([run(),run()]);
  for(const clients of [1,4,12]) {
    const samples=[];
    const t=performance.now();
    await Promise.all(Array.from({length:clients},async()=>{
      for(let n=0;n<48/clients;n++)samples.push(await run());
    }));
    const seconds=(performance.now()-t)/1000;
    samples.sort((a,b)=>a-b);
    const percentile=p=>+samples[Math.ceil(samples.length*p)-1].toFixed(2);
    console.log({clients,requests:samples.length,p50ms:percentile(.5),p95ms:percentile(.95),
      maxMs:percentile(1),requestsPerSecond:+(samples.length/seconds).toFixed(1)});
  }
  const stats=await (await get('/metrics')).json();
  assert.equal(stats.completed,146);
  assert.equal(stats.errors+stats.rejected,0);
  console.log(stats);
} finally { await app.close(); }
