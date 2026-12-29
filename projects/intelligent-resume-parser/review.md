# HireLens | Data protection and responsible AI

[Return to validation](validation.md)

## Public data risk

The public demo contains unchanged original PDFs and extracted text. Profile IDs are pseudonyms. A screening pass over the 2,483 readable text records flagged 19 email patterns, 100 link patterns and 56 US phone patterns. Counts can overlap. Patterns can match unrelated strings and miss other formats. They do not cover image content, PDF metadata, all affiliations or personal names. No individual flags are logged.

[The local PDF audit](../../tools/pdf_audit.py) checks the same extracted text and inspects all 2,484 original PDFs for common metadata fields, annotations, embedded files and actions. In the reference run 157 documents raised at least one signal, including one unreadable document. The PDF structure checks produced no additional flags. No document content, IDs or links are printed. The audit runs locally with Python and PyPDF2 3.0.1 using `python -B tools/pdf_audit.py`. It does not run OCR, follow links or establish that unflagged files are anonymous.

[The report guard](../../tools/review-guard.mjs) scans selected text-report formats outside the frozen inventory for email addresses and labelled profile rows. It is a precaution against accidental publication. It cannot identify every type of personal data.

[The inventory check](../../tools/privacy.mjs) verifies a frozen snapshot of the demo files and selected earlier data assets. It rejects changes to that snapshot and flags new tracked document, export and dataset formats. The existing snapshot includes the flagged files. Passing the check means the inventory matches, without establishing anonymity, permission or fairness. The check does not inspect every possible encoding or Git history.

Keep exports and unredacted source material outside version control. If the check fails, stop publication, inspect changes locally and obtain a separate privacy review before updating the inventory. For a lower-risk public release replace original PDFs, extracted text and derived vectors together with synthetic equivalents. Consider cached copies and history separately. Changing a download link alone leaves the underlying data reachable.

## Responsible interpretation

The metadata invariance test checks that changing an unused name or ID with fixed evidence leaves the score unchanged. It cannot detect bias in embeddings, source text or education and language criteria. Missing evidence can reflect extraction failures. Confirm qualifications with a person. Never infer sensitive attributes from a résumé to populate evaluation groups. No group fairness or hiring outcome claim is supported.
