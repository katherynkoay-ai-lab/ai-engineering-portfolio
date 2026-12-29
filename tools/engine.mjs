import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

export const root = new URL('../', import.meta.url);
export const read = path => readFileSync(new URL('docs/hirelens/' + path, root), 'utf8');
export const { demo, rank, compare } = runInNewContext(
  ['kaggle/index.js','score.js','minilm.js'].map(file => read(file).replace('export async function similarities','async function similarities')).join('\n;') + '\n;({demo,rank,compare})'
);
export const titles = JSON.parse(read('kaggle/titles.json')).titles;
export const hash = data => createHash('sha256').update(data).digest('hex');
export const methods = { keyword:[100,0,0,0], semantic:[0,100,0,0], hybrid:[400/7,300/7,0,0] };

export function dataset() {
  const unique = new Map();
  let count = 0;
  for (const i of demo.roles.keys()) {
    const group = JSON.parse(read('kaggle/group-' + i + '.json'));
    for (const profile of group.profiles) {
      count++;
      const key = hash(profile.text.toLowerCase().replace(/\s+/g,' ').trim());
      if (unique.has(key)) {
        if (unique.get(key).industry !== i) unique.get(key).ambiguous = true;
      } else unique.set(key, { ...profile, industry:i, key });
    }
  }
  const profiles = [...unique.values()].filter(p => !p.ambiguous)
    .sort((a,b) => a.key.localeCompare(b.key));
  return { count, profiles };
}

export function rankings(i, profiles) {
  // Use the same custom-title path for every industry, including IT.
  const similarity = compare(profiles,titles[i]);
  assert.ok(similarity.every(Number.isFinite));
  const query = {profiles,similarity};
  return Object.fromEntries(Object.entries(methods).map(([name,weights]) =>
    [name, rank(query,demo.roles[i].groups,'',[],weights).map(row => row.profile)]));
}

export function metrics(grades) {
  const positives = grades.filter(g => g > 0).length;
  assert.ok(positives && grades.length >= 5);
  const dcg = arr => arr.slice(0,5).reduce((v,g,i) => v + (2**g-1)/Math.log2(i+2),0);
  return [
    dcg(grades)/dcg([...grades].sort((a,b)=>b-a)),
    grades.slice(0,5).filter(Boolean).length/5,
    grades.slice(0,10).filter(Boolean).length/positives
  ];
}

export function distribution(values) {
  let seed = 93;
  const mean = a => a.reduce((s,v)=>s+v,0)/a.length;
  const draws = Array.from({length:2000}, () => mean(values.map(() => {
    seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
    return values[Math.floor(seed/4294967296 * values.length)];
  }))).sort((a,b)=>a-b);
  return [mean(values),draws[49],draws[1949]].map(v => +v.toFixed(4));
}
