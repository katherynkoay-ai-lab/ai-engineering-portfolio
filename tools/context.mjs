// Offline experiment only. The public scorer never imports this module.
const aliases = new Map([
  ['statistical analysis',['hypothesis testing','tested hypotheses','regression analysis']],
  ['general ledger',['central book of accounts','GL reconciliation']],
  ['food safety',['HACCP controls','HACCP audits']],
  ['patient care',['bedside support','bedside nursing']],
  ['lesson planning',['designed weekly classroom lessons','developed lesson plans']],
  ['sql',['structured query language']],
  ['python',['python3']]
]);
const normal = s=>s.toLowerCase().replace(/[\s‐‑–-]+/gu,' ').trim();
const negative = /\b(?:no|never|without|lack(?:s|ed|ing)?|not(?! only)|haven't|didn't|cannot|unable to|unfamiliar with)\b/i;
const future = /\b(?:hope|hoping|plan|planning|want|wish|intend|would like|aim|aspire|eager|keen|interested in|looking to|seeking to|learning|studying)\b/i;
const advert = /\b(?:applicants? must|candidates? should|job requires|vacancy requires|looking for someone)\b/i;

export function evidence(text,skill) {
  const target=normal(skill);
  if(!target) return 'absent';
  const terms=[target,...(aliases.get(target)??[])].map(normal);
  let rejected='absent';
  for(const clause of text.split(/[;.!?]|\b(?:but|however|although|whereas)\b/iu)) {
    const phrase=normal(clause).replaceAll('’',"'");
    for(const [i,term] of terms.entries()) {
      let start=0;
      while((start=phrase.indexOf(term,start))!==-1) {
        const left=phrase.slice(0,start), right=phrase.slice(start+term.length);
        start+=term.length;
        if(/[\p{L}\p{N}_+#]$/u.test(left)||/^[\p{L}\p{N}_+#]/u.test(right))continue;
        const before=left.split(' ').slice(-10).join(' ');
        if(negative.test(before)||/^\s*(?:experience\s*)?(?:none|not used|unfamiliar|not yet)\b/i.test(right)) rejected='negated';
        else if(future.test(before)||/^\s*(?:on my wishlist|next year)\b/.test(right)) rejected='intent';
        else if(advert.test(before)||/^\s*(?:is )?(?:required|preferred)\b/.test(right)) rejected='requirement';
        else return i?'alias':'literal';
      }
    }
  }
  return rejected;
}
export const supported = (text,skill)=>['literal','alias'].includes(evidence(text,skill));
