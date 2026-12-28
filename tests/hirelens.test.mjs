import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {runInNewContext} from "node:vm";

const base = new URL("../docs/hirelens/", import.meta.url);
const read = path => readFileSync(new URL(path, base));
const {demo, rank} = runInNewContext(
  [read("kaggle/index.js"), read("score.js"), "({demo,rank})"].join("\n")
);

test("Every Kaggle record has its original PDF, including the skipped file", () => {
  const ids = new Set();
  let ranked = 0;
  assert.equal(demo.roles.length, 24);
  demo.roles.forEach((role,index) => {
    const data = JSON.parse(read("kaggle/group-" + index + ".json"));
    Object.assign(role,data);
    assert.equal(role.profiles.length + role.skipped.length, role.total);
    assert.equal(role.similarity.length, role.profiles.length);
    for (const profile of [...role.profiles,...role.skipped]) {
      const id = profile.id.match(/^Profile ([0-9]{4})$/)[1];
      assert.equal(profile.pdf, "kaggle/" + id + ".pdf");
      assert.ok(!ids.has(id));
      ids.add(id);
    }
    const rows = rank(role, role.groups, "Master", ["Spanish"], [40,30,20,10]);
    assert.equal(rows.length, role.profiles.length);
    for (const [i,row] of rows.entries()) {
      assert.equal(row.profile.embedding.length,384);
      assert.ok(Number.isFinite(row.score));
      if (i) assert.ok(row.score <= rows[i-1].score);
    }
    ranked += rows.length;
  });
  assert.equal(ranked,2483);
  assert.equal(ids.size,2484);
  // SHA-256 over the ordered file digests, generated from the source ZIP.
  const digest = createHash("sha256");
  for(let i=1;i<=2484;i++){
    const id = String(i).padStart(4,"0");
    assert.ok(ids.has(id));
    digest.update(createHash("sha256").update(read("kaggle/"+id+".pdf")).digest());
  }
  assert.equal(digest.digest("hex"),"bfe38892ff6e820a5f4ee3e8a4c41e3f77d9e32aa2e643ee9b1bdfd16fb3ed7c");
});

test("One-decimal score thresholds include the displayed boundary without changing raw values", () => {
  const points = runInNewContext(read("review.js") + "\npoints");
  const raw = [0.7259056048827834, 0.3625, 0.72549];
  assert.deepEqual(raw.map(points), ["72.6", "36.3", "72.5"]);
  assert.deepEqual(raw.filter(value => Number(points(value)) >= 72.6), [raw[0]]);
  assert.equal(raw[0], 0.7259056048827834);
});
