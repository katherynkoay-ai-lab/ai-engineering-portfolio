# HireLens | Human review and data handling

[Return to validation](validation.md)

## Independent ratings are pending

The [review tool](../../tools/panel.mjs) prepares 12 profiles per industry across 24 titles. The first 12 unique text hashes per industry form a reproducible sample without using scores. The packet contains only title, profile ID and a blank grade. These profiles come from the existing corpus. A separate unseen corpus is still needed for external validation.

1. Run `node tools/panel.mjs prepare` once. The tool writes `local-review/blind.csv` beside the repository and refuses to overwrite it. Keep this folder private. Set `HIRELENS_REVIEW_DIR` to choose a different protected location.
2. Give two authorised reviewers separate blank copies. Freeze each role brief before looking at ranked outputs. Use the same title and skill groups from the demo, with no education or language requirement. Review evidence independently without model scores, rank or the other reviewer's grade. Use the numeric part of the profile ID to locate the matching local PDF. Avoid personal identifiers and protected characteristics when grading. The source PDFs are identifiable, so reviewers are blind only to rankings.
3. Use 0 for no relevant evidence, 1 for limited transferable experience, 2 for direct work on some core tasks and 3 for sustained direct evidence across the role. Keep all rows, UTF-8 headers and IDs unchanged. Save as `first.csv` and `second.csv`. Resolve disagreements by inspecting supporting text and record the agreed grades in `consensus.csv`.
4. Run `node tools/panel.mjs score`. The tool rejects incomplete or duplicate labels and reports exact reviewer agreement and aggregate results. Grades 1–3 count as relevant for precision and recall. NDCG uses exponential gain. It excludes and counts queries with no positives. Review the number excluded before reporting. Publish only approved aggregates.

## Public data risk

The public demo contains unchanged original PDFs and extracted text. Profile IDs are pseudonyms. A screening pass over the 2,483 readable text records flagged 19 email patterns, 100 link patterns and 56 US phone patterns. Counts can overlap. Patterns can match unrelated strings and miss other formats. They do not cover image content, PDF metadata, all affiliations or personal names. No individual flags are logged.

[The inventory check](../../tools/privacy.mjs) verifies a frozen snapshot of the demo files and selected earlier data assets. It rejects changes to that snapshot and flags new tracked document, export and dataset formats. The existing snapshot includes the flagged files. Passing the check means the inventory matches, without establishing anonymity, permission or fairness. The check does not inspect every possible encoding or Git history.

Keep review packets, exports and unredacted source material outside version control. If the check fails, stop publication, inspect changes locally and obtain a separate privacy review before updating the inventory. For a lower-risk public release replace original PDFs, extracted text and derived vectors together with synthetic equivalents. Consider cached copies and history separately. Changing a download link alone leaves the underlying data reachable.

## Responsible interpretation

The metadata invariance test checks that changing an unused name or ID with fixed evidence leaves the score unchanged. It cannot detect bias in embeddings, source text or education and language criteria. Missing evidence can reflect extraction failures. Confirm qualifications with a person. Never infer sensitive attributes from a résumé to populate evaluation groups. No group fairness or hiring outcome claim is supported.
