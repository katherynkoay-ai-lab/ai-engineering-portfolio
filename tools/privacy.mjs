// A frozen inventory detects drift. It does not certify the original files as anonymous.
import { reviewLeak } from './review-guard.mjs';
import { restricted } from './policy.mjs';
import { execFileSync } from 'node:child_process';
import { readFileSync, lstatSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../',import.meta.url));
const tracked = execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{cwd:root,encoding:'utf8'}).split('\0').filter(Boolean);
const files = tracked.filter(f => /^(docs\/hirelens\/|docs\/(cohort|scores|titles)\.js$)/.test(f)).sort();
const digest = createHash('sha256');
for (const file of files) {
  const path = root+file;
  assert.ok(lstatSync(path).isFile(),'Unexpected symlink');
  const raw = readFileSync(path);
  digest.update(file+'\0').update(/\.(js|html|css|json|svg|gitattributes)$/.test(file)?
    raw.toString('utf8').replaceAll('\r\n','\n'):raw).update('\0');
}
const fingerprint=digest.digest('hex');
const protectedFiles=tracked.filter(f=>!files.includes(f) && (restricted(f)||reviewLeak(root+f)));
if (protectedFiles.length) throw Error('Unreviewed document, export or dataset in tracked files');
let email=0, url=0, phone=0, total=0;
for(let i=0;i<24;i++) {
  const group=JSON.parse(readFileSync(root+'docs/hirelens/kaggle/group-'+i+'.json'));
  for (const {text} of group.profiles) {
    total++;
    email+=Number(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text));
    url+=Number(/https?:\/\/|www\.|linkedin\.com|github\.com/i.test(text));
    phone+=Number(/(?:^|\D)(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}(?:\D|$)/.test(text));
  }
}
console.log({total,email,url,phone,trackedSnapshot:files.length,fingerprint});
assert.equal(total,2483);
if(fingerprint!=='ac74979a20475acd5b6efe6798b70b8e014f892af81ca104856bea25dc0767f1') throw Error('Demo inventory changed. Review privacy before publication.');
