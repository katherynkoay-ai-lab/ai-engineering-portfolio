import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const asset = name => read('../../docs/hirelens/' + name);
const { demo, rank } = runInNewContext(
  [asset('kaggle/index.js'), asset('score.js'), '({demo, rank})'].join('\n;')
);
const role = Object.assign(demo.roles[0], JSON.parse(asset('kaggle/group-0.json')));
const cases = [
  [[40, 30, 20, 10], ['Profile 2149 72.6', 'Profile 2127 71.7']],
  [[50, 20, 20, 10], ['Profile 2127 71.2', 'Profile 2149 71.1']],
];
for (const [weights, expected] of cases) {
  const rows = rank(role, role.groups, 'Master', ['Spanish'], weights);
  assert.equal(rows.length, 120);
  const top = Array.from(rows.slice(0, 2), x => x.profile.id + ' ' + (100 * x.score).toFixed(1));
  assert.deepEqual(top, expected);
  console.log(weights, top);
}

const report = JSON.parse(read('benchmark.json'));
for (const [name, run] of Object.entries(report.labeled)) {
  const { tp, fp, fn, precision, recall, f1 } = run.skills;
  const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, name);
  close(tp / (tp + fp), precision);
  close(tp / (tp + fn), recall);
  close(2 * tp / (2 * tp + fp + fn), f1);
  assert.equal(run.batch_seconds.length, 3);
  const median = [...run.batch_seconds].sort((a, b) => a - b)[1];
  close(median, run.median_seconds.total);
  close(run.documents / median, run.documents_per_second);
  assert.equal(run.reconciled, run.documents);
  assert.ok(run.stable_order_and_scores);
  console.log(name, (100 * f1).toFixed(2) + '% F1', median.toFixed(3) + ' s');
}
