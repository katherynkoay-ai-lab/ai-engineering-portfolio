# HireLens — Intelligent Resume Parser

**Natural language processing · Skill extraction · Semantic ranking**

HireLens extracts skills from English résumés and compares job titles with MiniLM. Inspect each scoring factor to see why a profile ranks first.

**[Try HireLens](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/hirelens/)** · [Portfolio](../../README.md)

**Try it** — Rank the Data Engineer batch. In **Advanced settings**, increase the skills weight from 40% to 50% and reduce title similarity from 30% to 20%. Rank again and compare the top two profiles.

## Engineering guide

[Case study](case-study.md) · [Architecture](architecture.md) · [Evaluation](evaluation.md) · [Engineering decisions](decisions.md) · [Validation](validation.md) · [Data and privacy](review.md)

The demo ranks 2,483 readable résumés from 2,484 original Kaggle PDFs across 24 industries. The PDFs may contain personal information. Scores measure text matches within a batch and cannot predict job performance.

The [validation report](validation.md) covers retrieval across 24 industries, failure analysis and scaling. See the [dataset notice](../../README.md#dataset-notice).

## Earlier ranking experiments

<details>
<summary>Original ranking lab and thesis experiments</summary>

[**Open candidate ranking**](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/ranking.html) · Edit job requirements, compare the ranked table and download a CSV. Original thesis scores can be viewed by selecting a saved ranking CSV. Local PDF mode uses simplified extraction and title word overlap.

[![Candidate ranking with editable requirements and fictional results](../../docs/candidate-ranking.png)](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/ranking.html)

**[Open the interactive demo](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/)** · [Watch the walkthrough](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/walkthrough.mp4) · [Portfolio](../../)

I turned my MSc Artificial Intelligence thesis into a modular document processing and ranking application. My main design question was how to show the difference between an explicit skill mention and a description of related work.

## A ranking you can inspect

The [saved Data Engineer ranking](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/ranking.html?source=kaggle) shows 120 IT profiles verified against [Kaggle version 1](https://www.kaggle.com/datasets/snehaanbhawal/resume-dataset/versions/1). The original run included a local-only PDF. Removing that document and rerunning the private pipeline preserved the relative ordering of all 120 profiles. The largest absolute difference from the saved scores was below 0.0000003. This checks reproducibility, not whether the ranking predicts job performance.

The editable lab uses separate fictional examples. Here is one comparison.

For the Data Engineer role, P01 names Python, SQL and Airflow. P02 describes orchestrating batch workflows and publishing datasets, but only names SQL and AWS from the requirements.

| Fictional profile | Weighted skill coverage | MiniLM similarity | Blended points |
| --- | ---: | ---: | ---: |
| P01 · Pipelines | 92.9% | 64.5% | 81.5 |
| P02 · Warehouse | 42.9% | 79.5% | 57.5 |

The demo starts with 60% skills and 40% meaning. Move to meaning alone and P02 takes the lead. The percentages represent matching signals, not probabilities of success.

## Architecture

```mermaid
flowchart TD
  A[TXT, PDF or DOCX] --> B[Text extraction and optional OCR]
  B --> C[Technical skill and alias matching]
  B --> D[Overlapping token windows]
  D --> E[MiniLM embeddings]
  F[Job description] --> E
  F --> C
  B --> G[Optional education and language rules]
  C --> H[Weighted evidence]
  E --> H
  G --> H
  H --> I[Streamlit review]
  H --> J[FastAPI text ranking]
  H --> K[Offline synthetic examples]
  K --> L[Public browser demo]
```

- **Preserving technical names.** Stripping punctuation can turn C++ into C. I kept punctuation for matching and added aliases such as Postgres for PostgreSQL.
- **Handling long documents.** I split text into overlapping windows, compare job windows with résumé passages and average the best match for each job window. The score can still overvalue one especially relevant passage.
- **Keeping scores stable.** Each skill score uses the total available requirement weight as its denominator. Adding a stronger profile cannot change another profile’s score.
- **Separating evidence from decisions.** The system flags missing mentions. A skill can be present without being named, and a mention alone cannot establish expertise. Institution names extracted with spaCy add no points.

## Evaluation and limits

| Check | Result | Interpretation |
| --- | --- | --- |
| Original thesis skill extraction | 96.67% macro precision, 75.67% macro recall, 80.86% macro F1 | Ten annotated Data Engineering résumés. These figures apply only to the historical implementation. |
| Portfolio ranking experiment | NDCG@3 of 1.00 for all four methods on both roles | Six fictional profiles with hand-assigned relevance grades. The examples were too easy to distinguish skills, TF-IDF, MiniLM and hybrid ranking. |
| Engineering checks | 19 local tests passed, including image-only PDF OCR | Hosted CI also verified both Python versions and the Docker health and ranking endpoints. |

The interactive set of 15 profiles is separate from both evaluations. A stronger experiment would use independent job relevance judgments, candidate-disjoint splits and harder examples where terminology differs. This prototype has no validation for making employment decisions.

## Private technical review

The public demo includes fictional profiles and a numeric results table with replacement labels. It excludes source résumés and filenames. The full pipeline is available for technical review by arrangement with [Katheryn Koay](https://github.com/KatherynKoay).

</details>
