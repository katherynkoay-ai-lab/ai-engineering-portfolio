// Block accidental sharing of labelled rows or contact fields in new text reports.
import { readFileSync } from 'node:fs';

export function sensitive(text) {
  const contact=/[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i;
  const record=/[,;\t]\s*"?Profile \d{4}"?\s*[,;\t]\s*"?[0-3]"?\s*(?:\r?\n|$)/i;
  return contact.test(text)||record.test(text)||
    /"profile"\s*:\s*"Profile \d{4}"/i.test(text)&&/"grade"\s*:/i.test(text);
}
export function reviewLeak(file) {
  if (!/\.(md|json|xml|html?|log|dat|text|rtf)$/i.test(file)) return false;
  return sensitive(readFileSync(file,'utf8'));
}
