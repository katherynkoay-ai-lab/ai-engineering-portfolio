# HireLens | Retrieval, error analysis and operational checks

[Case study](case-study.md) · [Python evaluation](evaluation.md) · [Results by query](retrieval.json) · [Timing data](scale.json) · [Responsible AI](review.md)

## Can a title retrieve profiles from its own industry?

I pooled 2,483 readable profiles from 24 groups. After collapsing duplicate text and excluding conflicting duplicate labels, 2,481 profiles remained. Each preset title queried the same pool. The industry attached to the source document provided a binary relevance label. The scorer received skill evidence and cosine similarity. The metric calculation alone used the industry label.

| Method | NDCG@5 | Precision@5 | Recall@10 |
|---|---:|---:|---:|
| Weighted keyword matches | 0.6323 | 0.6333 | 0.0570 |
| MiniLM title similarity | 0.6424 | 0.6500 | 0.0590 |
| Hybrid | 0.7084 | 0.7000 | 0.0670 |

These are macro averages over 24 titles. Precision counts relevant results in the first five. Recall divides hits in the first ten by all same-industry profiles. A group of 100 matching profiles caps recall at 0.10. NDCG discounts later positions and divides by the best possible ordering.

The hybrid gained 0.0761 NDCG over keywords and 0.0661 over MiniLM. Paired 95% bootstrap intervals were [−0.0122, 0.1720] and [−0.0412, 0.1829] respectively. Both include zero. Resampling 24 titles 2,000 times with a fixed seed describes sensitivity to query mix. It cannot establish performance on unseen jobs.

**Interpretation limit.** A nursing résumé can be relevant to a different role. Industry membership is a coarse proxy. Presets were designed for these categories, and there is no independent holdout. Scores do not measure applicant suitability. No independent human relevance labels were used.

### How the comparison works

[The adapter](../../tools/engine.mjs) invokes the shipped comparison and ranking functions offline. It uses the same phrase matcher across all roles, including IT, bypassing the special IT preset lookup for this pooled experiment. Stored vectors avoid model downloads. Ties follow a deterministic text hash order. The hybrid preserves the 40 to 30 skills and title ratio. Education and language carry zero weight in every comparison. The live app normally ranks within one industry.

### Where the hybrid struggled

Three queries returned zero same-industry profiles in the top five.

| Query | Top-five source groups, shown by their preset title |
|---|---|
| Automotive Technician | Aircraft Maintenance Technician ×3 and Mechanical Engineer ×2 |
| Customer Support Representative | Legal Advocate ×2, Banking Associate, Chef and Personal Trainer |
| Legal Advocate | Five distinct groups including Business Consultant and Sales Representative |

Inspect overlapping maintenance terminology first. For customer support, check whether broadly used service terms dominate. These are hypotheses. Review the actual evidence before changing the rules. For a generalisation test, freeze these presets and collect new job briefs and independently labelled documents.

## Can phrase matching distinguish experience from intent?

[50 controlled cases](../../tools/phrases.mjs) test five skills across IT, accounting, food service, nursing and teaching. Ten constructions per skill cover literal matches, variation and intentionally misleading wording. The target is evidence of experience. The matcher found 25 true positives, 10 false positives and missed five positives. Precision was 71.43%, recall 83.33% and F1 76.92%.

All literal, case, spacing, line break, hyphen, boundary and absent cases behaved as expected. All five paraphrases were missed. All ten negated or aspirational statements triggered matches. Check the sentence around each hit before relying on it. These deliberately balanced examples test the browser phrase path only. Keep them separate from the [labelled Python extraction metrics](evaluation.md).

## Can local context reduce false skill matches?

[The offline experiment](../../tools/context.mjs) tests phrase boundaries, a short alias list and cues for negation, intent and job requirements within clauses. It never feeds the app. The 50 original development examples influenced the rules, so the perfect result on those examples cannot establish generalisation.

A second test uses eight sentence patterns for the first core skill of each of the 24 roles. These 192 synthetic cases share templates and are correlated.

| Matcher | Correct hits | False positives | Misses | F1 |
|---|---:|---:|---:|---:|
| Existing phrase matcher | 96 | 96 | 0 | 0.667 |
| Experimental context rules | 72 | 24 | 24 | 0.750 |

The rules reduced false positives but lost a quarter of the positive examples. A statement about a teammate still triggered a match. Negating a certification could suppress genuine work experience in the same clause. These errors argue against switching the live behaviour on this evidence.

## Model consistency and concurrency

[Release checks](../../tools/release.mjs) pin the model revision, expected ONNX digest, runtime version and checksums of the scoring code, inference adapter and title vectors. The suite recomputes all 2,483 preset similarities from stored vectors. The largest absolute difference was 1.59 × 10⁻⁷, below the 10⁻⁶ tolerance. This tests consistency of stored outputs. It does not download or retrain the model.

[The local load test](../../tools/concurrent.mjs) starts two scoring workers on a temporary loopback server. Each request ranks the same 120 profiles using the original Data Engineer preset. It checks the full ordering and scores against the first response. The service requires an ephemeral bearer token, rejects uploads, limits waiting requests to 16 and exposes only aggregate metrics. It stops at the end of the run.

| Concurrent clients | Requests | Median latency | 95th percentile |
|---:|---:|---:|---:|
| 1 | 48 | 1.22 ms | 3.00 ms |
| 4 | 48 | 2.00 ms | 5.19 ms |
| 12 | 48 | 6.04 ms | 8.40 ms |

A Windows Node 24 reference run completed 144 measured requests and two warm-ups without rejection or errors. These timings include local HTTP and scoring on prepared evidence. They exclude PDF parsing, MiniLM execution, internet latency and UI rendering. The test service is separate from the public deployment.

## How scoring scales

Windows, Node 24.22.3, sequential execution. Each row measures ten timed runs after two warm-ups. Every repeat checks the entire ordering and scores. The timer covers vector comparison, phrase matching, weighted scoring and sorting for Data Engineer. Data loading, PDF extraction, title encoding, network, rendering and concurrent users are outside the timer.

| Rows | Median ms | Slowest ms |
|---:|---:|---:|
| 10 | 0.97 | 1.16 |
| 120 | 10.19 | 12.99 |
| 1,000 | 88.79 | 182.41 |
| 2,481 | 185.03 | 188.92 |
| 5,000 | 376.16 | 377.62 |

The 5,000-row stress case cycles the available profiles. The maximum is sensitive to other CPU activity. Compare repeated measurements on the same hardware before treating a difference as a regression.

## Run locally

Use Node 24 and Git from the public repository root. Only the final command contacts the deployed site.

```sh
node --test tests/*.test.mjs
node tools/phrases.mjs
node tools/evaluate.mjs
node tools/scale.mjs
node tools/concurrent.mjs
node tools/privacy.mjs
node projects/intelligent-resume-parser/reproduce.mjs
node tools/monitor.mjs
```

[GitHub Actions](../../.github/workflows/hirelens.yml) runs quality checks for pull requests and main pushes. Scheduled and manual runs also check the live site. At 06:27 UTC daily, the monitor checks HTTP status and release content for ten assets with a 20-second timeout per request. It reranks the downloaded default group with local code and verifies the expected count, leader and displayed score. Check the Actions log for the affected asset, compare the deployed revision and rerun after deployment. Timing logs describe individual requests. No visitor telemetry is collected. A passing monitor does not verify custom-title model downloads or DOM interactions.

A failing workflow signals a problem. Enforcing it as a deployment gate requires repository settings or an explicit deployment workflow.
