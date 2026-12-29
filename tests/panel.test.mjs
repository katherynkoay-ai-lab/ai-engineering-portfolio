import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

test('Reviewer pipeline rejects blank grades and scores a complete synthetic test packet',t=>{
  const dir=mkdtempSync(join(tmpdir(),'hirelens-review-'));
  t.after(()=>{
    for(const name of readdirSync(dir)) unlinkSync(join(dir,name));
    rmdirSync(dir);
  });
  const run=mode=>spawnSync(process.execPath,['tools/panel.mjs',mode],{
    env:{...process.env,HIRELENS_REVIEW_DIR:dir},encoding:'utf8'});
  assert.equal(run('prepare').status,0);
  const blank=readFileSync(join(dir,'blind.csv'),'utf8');
  assert.equal(blank.trim().split('\n').length,289);
  const names=['first','second','consensus'];
  for(const name of names) writeFileSync(join(dir,name+'.csv'),blank);
  assert.notEqual(run('score').status,0);
  const filled=blank.trim().split('\n').map((line,i)=>i?line+i%4:line).join('\n');
  for(const name of names) writeFileSync(join(dir,name+'.csv'),filled);
  const scored=run('score');
  assert.equal(scored.status,0);
  const report=JSON.parse(scored.stdout);
  assert.equal(report.validQueries,24);
  assert.equal(report.exactAgreement,1);
  assert.ok(report.summary.hybrid[0][0]<=1);
});
