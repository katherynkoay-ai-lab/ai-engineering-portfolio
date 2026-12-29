// Keep the review packet and all ratings outside version control.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { root, demo, dataset, rankings, methods, metrics, distribution } from './engine.mjs';
import { pathToFileURL } from 'node:url';
const folder = process.env.HIRELENS_REVIEW_DIR ? pathToFileURL(process.env.HIRELENS_REVIEW_DIR+'/') : new URL('../local-review/',root);
const {profiles} = dataset();
const panels = demo.roles.map((_,i)=>profiles.filter(p=>p.industry===i).slice(0,12));
const header = 'title,profile,grade';
const keys = panels.flatMap((pool,i)=>pool.map(p=>demo.roles[i].title+','+p.id));
assert.equal(keys.length,288);
if (process.argv[2]==='prepare') {
  mkdirSync(folder,{recursive:true});
  writeFileSync(new URL('blind.csv',folder),[header,...keys.map(k=>k+',')].join('\n')+'\n',{flag:'wx'});
  console.log('Prepared 288 unscored pairs in local-review/blind.csv');
} else if (process.argv[2]==='score') {
  function load(name) {
    const [first,...lines] = readFileSync(new URL(name+'.csv',folder),'utf8')
      .replace(/^\uFEFF/,'').trim().split(/\r?\n/);
    assert.equal(first,header);
    assert.equal(lines.length,keys.length);
    const grades = new Map();
    for (const line of lines) {
      const key = line.slice(0,-2);
      assert.ok(keys.includes(key) && /,[0-3]$/.test(line) && !grades.has(key),'Invalid or duplicate review');
      grades.set(key,Number(line.at(-1)));
    }
    return grades;
  }
  const a=load('first'), b=load('second'), final=load('consensus');
  const agreement = keys.filter(k=>a.get(k)===b.get(k)).length;
  const results = [];
  for (const [i,pool] of panels.entries()) {
    const grade = p => final.get(demo.roles[i].title+','+p.id);
    if (!pool.some(grade)) continue;
    // Use a separate order for tied retrieval scores to avoid review-order bias.
    const runs = rankings(i,[...pool].sort((x,y)=>x.id.localeCompare(y.id)));
    results.push(Object.fromEntries(Object.entries(runs).map(([method,rows])=>
      [method,metrics(rows.map(grade))])));
  }
  assert.ok(results.length,'No relevant examples');
  console.log(JSON.stringify({exactAgreement:agreement/keys.length,validQueries:results.length,
    excluded:panels.length-results.length,order:['ndcg5','precision5','recall10'],
    summary:Object.fromEntries(Object.keys(methods).map(m=>[m,[0,1,2].map(j=>
      distribution(results.map(row=>row[m][j])))]))},null,2));
} else throw Error('Expected prepare or score');
