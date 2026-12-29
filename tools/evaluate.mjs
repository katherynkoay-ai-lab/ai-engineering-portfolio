import { demo, dataset, rankings, metrics, distribution, methods } from './engine.mjs';

const { profiles,count } = dataset();
const queries = demo.roles.map(({title},i) => {
  const results = rankings(i,profiles);
  const scores = {};
  const misses = {};
  for (const [name,rows] of Object.entries(results)) {
    scores[name] = metrics(rows.map(p => Number(p.industry===i)));
    for (const p of rows.slice(0,5)) {
      if (name==='hybrid' && p.industry!==i) {
        const other = demo.roles[p.industry].title;
        misses[other] = (misses[other]??0)+1;
      }
    }
  }
  return { title, positives:profiles.filter(p=>p.industry===i).length, scores, misses };
});
const summary = {};
for (const name of [...Object.keys(methods),'hybridMinusKeyword','hybridMinusSemantic']) {
  summary[name] = ['ndcg5','precision5','recall10'].map((_,i) =>
    distribution(queries.map(({scores}) => scores[name]?.[i] ??
      scores.hybrid[i]-scores[name==='hybridMinusKeyword'?'keyword':'semantic'][i])));
}
console.log(JSON.stringify({count,unique:profiles.length,metricOrder:['ndcg5','precision5','recall10'],
  intervalOrder:['macroMean','p2.5','p97.5'],summary,queries},(k,v)=>
  typeof v==='number'?+v.toFixed(6):v,2));
