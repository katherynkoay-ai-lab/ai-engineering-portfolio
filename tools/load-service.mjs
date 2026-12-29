// Temporary loopback-only test fixture. Accepts no documents or query parameters.
import { createServer } from 'node:http';
import { Worker } from 'node:worker_threads';
import { once } from 'node:events';
import { randomBytes,timingSafeEqual } from 'node:crypto';
import { verify } from './release.mjs';

export async function start() {
  const revision=verify();
  const token='Bearer '+randomBytes(32).toString('hex');
  const workers=[],queue=[],idle=[];
  const stats={revision,completed:0,rejected:0,denied:0,errors:0,peakQueue:0,scoringMs:0};
  let failed=false,signature;
  function dispatch(){
    while(queue.length && idle.length && !failed) {
      const w=idle.pop();
      w.reply=queue.shift();
      w.postMessage('score');
    }
  }
  function fail(){
    if(failed)return;
    failed=true;
    stats.errors++;
    for(const w of workers) if(w.reply) w.reply(503);
    for(const reply of queue.splice(0))reply(503);
  }
  for(let i=0;i<2;i++) {
    const w=new Worker(new URL('./score-worker.mjs',import.meta.url));
    workers.push(w);
    idle.push(w);
    w.on('error',fail);
    w.on('exit',code=>{if(code!==0&&!closing)fail()});
    w.on('message',result=>{
      if(failed)return;
      signature??=result.signature;
      if(result.count!==120||result.signature!==signature)return fail();
      stats.completed++;
      stats.scoringMs+=result.elapsed;
      w.reply(200,{count:result.count});
      w.reply=null;
      idle.push(w);
      dispatch();
    });
  }
  let closing=false;
  const server=createServer((req,res)=>{
    const reply=(code,body={})=>{
      res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});
      res.end(JSON.stringify(body));
    };
    const input=Buffer.from(req.headers.authorization??'');
    if(input.length!==token.length||!timingSafeEqual(input,Buffer.from(token))){
      stats.denied++;
      return reply(401);
    }
    if(req.method!=='GET'||req.headers['transfer-encoding']||Number(req.headers['content-length']??0)!==0)return reply(405);
    if(req.url==='/metrics')return reply(200,stats);
    if(req.url!=='/benchmark')return reply(404);
    if(failed)return reply(503);
    if(queue.length>=16){stats.rejected++;return reply(429)}
    queue.push(reply);
    dispatch();
    stats.peakQueue=Math.max(stats.peakQueue,queue.length);
  });
  server.listen(0,'127.0.0.1');
  try { await once(server,'listening'); }
  catch(err){ closing=true;await Promise.all(workers.map(w=>w.terminate()));throw err; }
  return {
    url:'http://127.0.0.1:'+server.address().port,
    headers:{authorization:token},
    async close(){
      closing=true;
      server.close();
      server.closeAllConnections();
      await Promise.all(workers.map(w=>w.terminate()));
    }
  };
}
