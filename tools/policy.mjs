export function restricted(f) {
  return !['projects/intelligent-resume-parser/HireLens-LinkedIn.pdf'].includes(f) &&
  (/\.(pdf|csv|tsv|zip|txt|jsonl|parquet|docx?|xlsx?|sqlite|pkl|env|pem|key)$/i.test(f) ||
   /(^|\/)(local-review|uploads?|exports?|private)(\/|$)/i.test(f) ||
   (/\.json$/i.test(f) && !/^projects\/intelligent-resume-parser\/(benchmark|scale|retrieval)\.json$/.test(f)));
}
