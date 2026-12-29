# HireLens evaluation | What the measurements support

[Case study](case-study.md) · [Aggregate run data](benchmark.json) · [Verification script](reproduce.mjs)

[Cross-industry benchmark, browser error analysis and operational checks](validation.md)

## Skill extraction

Each distinct document-skill pair counts once within a role. Precision measures how many detections matched labels. Recall measures how many labels were found. Micro F1 combines both using pooled counts.

| Role | Correct | Extra | Missed | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|---:|
| Data Engineer | 47 | 1 | 15 | 97.92% | 75.81% | 85.45% |
| Web Developer | 43 | 3 | 9 | 93.48% | 82.69% | 87.76% |

Ten PDFs per role overlap by seven, leaving 13 unique documents. There was no independent holdout. Web Developer vocabulary came from annotations, so its result is diagnostic. The master's threshold agreed on 10/10 per role with nine positives each. Language detection lacked labels.

## Ranking quality

NDCG@3 rewards placing highly relevant profiles near the top. Each synthetic role test used six fictional documents, grades 0–3, exponential gain and averaged ties. The hybrid allocated 4/7 to skills and 3/7 to title similarity.

| Role | Skills alone | Title alone | Hybrid |
|---|---:|---:|---:|
| Data Engineer | 1.000 | 0.947 | 1.000 |
| Web Developer | 1.000 | 1.000 | 1.000 |

**The hybrid tied skills alone.** These fixtures check expected ordering. They provide no evidence of improved real-world selection, job performance or fairness.

## Local Python performance

Windows CPU, four PyTorch threads, Python 3.13.5. Model loading took 32.37 seconds excluding imports. After synthetic warm-up, each of three runs reread ten PDFs. The figures exclude UI rendering and model downloads.

| Role | PDF median | Rank median | Explain median | Batch median (range) | PDFs/s |
|---|---:|---:|---:|---:|---:|
| Data Engineer | 2.343 s | 6.650 s | 2.72 ms | 9.024 s (8.481–9.558) | 1.11 |
| Web Developer | 2.478 s | 4.247 s | 3.24 ms | 6.858 s (6.084–6.914) | 1.46 |

Stage medians need not sum to the batch median. Background load varied. These timings apply only to this local run. Both roles retained order and scores within tolerance across repeats. Contributions reconciled across all 60 row evaluations. A future latency study should isolate background work and measure browser cold starts separately.
