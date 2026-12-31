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
// Reviewed originals with attribution in projects/platextract/review.md,
// their matching OCR diagnostics, and the two React distribution licenses.
const reviewed = new Map(Object.entries({
  "docs/platextract/react-LICENSE.txt": "52412d7bc7ce4157ea628bbaacb8829e0a9cb3c58f57f99176126bc8cf2bfc85",
  "docs/platextract/react-dom-LICENSE.txt": "52412d7bc7ce4157ea628bbaacb8829e0a9cb3c58f57f99176126bc8cf2bfc85",
  "docs/platextract/vehicle-wide.jpg": "af2e88dafe7b413bb60dd32ab21b0b40d91bb41bc93cc7c332917290f90d5c36",
  "docs/platextract/vehicle-wide.json": "7ef76c85c30f01ccf04291aef4f70ce4bf527a37abaa58a0f264755aa44b9247",
  "docs/platextract/vehicle-close.jpg": "4534099b012aa671ccb1adfe027d68df79387e5423884dca817dfa977adfc8b3",
  "docs/platextract/vehicle-close.json": "490bb6b08794704b70bbd2b4968b94c4cdf60f357a72c2a889d434c22ffd83bd",
  "docs/platextract/vehicle-blur.jpg": "d67291ab908c8483641b1d9455cfb1be31daeb2b64fea9ab806383fbf8eb3f65",
  "docs/platextract/vehicle-blur.json": "4f5697733b1cf1ca3c5cd2f71f162d498a4ac859fabc25b1e99f15a493135ad1"
}));
for (const [file, expected] of reviewed) {
  assert.ok(tracked.includes(file) && lstatSync(root+file).isFile(), file);
  const raw = readFileSync(root+file);
  const content = file.endsWith('.txt') ? raw.toString('utf8').replaceAll('\r\n','\n') : raw;
  assert.equal(createHash('sha256').update(content).digest('hex'), expected,
    'Review changed PlateXtract asset before publishing ' + file);
}
const protectedFiles=tracked.filter(f=>!files.includes(f) && ((restricted(f)&&!reviewed.has(f))||reviewLeak(root+f)));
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
