// Synthetic challenge cases with expected evidence specified independently of scoring.
import { demo, rank } from './engine.mjs';
import assert from 'node:assert/strict';

const pairs=[
  [0,'Statistical Analysis','analysed distributions and tested hypotheses'],
  [5,'General Ledger','maintained the central book of accounts'],
  [10,'Food Safety','implemented HACCP controls in the kitchen'],
  [18,'Patient Care','provided bedside support to inpatients'],
  [23,'Lesson Planning','designed weekly classroom lessons']
];
const cases=[
  ['literal',true,s=>'Experience in '+s+'.'],
  ['case',true,s=>'Led '+s.toUpperCase()+' training.'],
  ['line break',true,s=>s.replace(' ','\n')],
  ['hyphen',true,s=>s.replace(' ','-')],
  ['multiple spaces',true,s=>s.replace(' ','   ')],
  ['paraphrase',true,(_,alt)=>'Previously '+alt+'.'],
  ['negation',false,s=>'No experience in '+s+'.'],
  ['aspiration',false,s=>'Would like to learn '+s+' someday.'],
  ['word boundary',false,s=>'prefix'+s+'suffix'],
  ['absent',false,()=> 'General administrative duties.']
];
const results=[];
for(const [index,skill,alt] of pairs) {
  assert.ok(demo.roles[index].groups.flat().includes(skill));
  for(const [kind,expected,make] of cases) {
    const profile={text:make(skill,alt),level:0,languages:[]};
    const [row]=rank({profiles:[profile],similarity:[0]},[[skill],[],[]],'',[],[100,0,0,0]);
    results.push({kind,expected,detected:row.matched.includes(skill)});
  }
}
const tp=results.filter(r=>r.expected && r.detected).length;
const fp=results.filter(r=>!r.expected && r.detected).length;
const fn=results.filter(r=>r.expected && !r.detected).length;
console.log({cases:results.length,tp,fp,fn,precision:tp/(tp+fp),recall:tp/(tp+fn),f1:2*tp/(2*tp+fp+fn)});
for(const [kind] of cases) console.log(kind,results.filter(r=>r.kind===kind && r.expected!==r.detected).length,'errors');
assert.equal(results.length,50);
assert.equal(results.filter(r=>r.kind==='literal' && r.detected).length,5);
