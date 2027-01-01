# HireLens — Intelligent Resume Parser

[Project guide](README.md) · [Interactive demo](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/hirelens/) · [Portfolio](../../README.md)

## Why did this profile rank first?

[Open HireLens](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/hirelens/) · [Architecture](architecture.md) · [Evaluation](evaluation.md) · [Decisions](decisions.md) · [Five-slide presentation (PDF)](HireLens-LinkedIn.pdf)

Recruiters often have to scan differently formatted résumés, compare qualifications across documents and explain why one profile made the shortlist. I built HireLens to reduce that manual work and make the criteria behind each ranking visible. A hiring team can inspect the contribution of each requirement, check the source PDF and see whether a different weighting changes the result.

![HireLens ranking workspace showing the requirements and ranked profiles](workspace.png)

## A close call in the IT batch

Use Data Engineer with its default skills, a master's threshold and Spanish. Rank the 120 profiles and inspect the first two. These are points out of the available weight. The app rounds only for display.

| Profile | Skills /40 | Title /30 | Education /20 | Language /10 | Total |
|---|---:|---:|---:|---:|---:|
| 2149 | 27.50 | 25.09 | 20 | 0 | 72.6 |
| 2127 | 28.75 | 22.95 | 20 | 0 | 71.7 |

Profile 2149 has 22 raw skill points against 23 for 2127. Its 2.14-point advantage in title similarity offsets a 1.25-point deficit in skills. Both receive zero language points. A reviewer who needs Spanish should verify it directly before proceeding.

Change only skills to 50 and title to 20, then rank again. **2127 now leads 71.2 to 71.1.** The evidence stayed fixed. The priorities changed. That narrow margin is a reason to review both documents together.

## Verify the example

From the public repository root with Node.js 20 or newer, run

```sh
node projects/intelligent-resume-parser/reproduce.mjs
node --test tests/hirelens.test.mjs
```

The first command exercises the shipped scoring function and checks published aggregate metrics offline. The second runs the demo tests. Neither retrains a model. The private Python workflow generates the benchmark separately.

## What I would test next

Data Engineer extraction missed 15 of 62 labelled skill occurrences across document-skill pairs. I would categorise these misses by parsing, vocabulary and context errors, then freeze the rules before evaluating unseen documents. Ranking needs its own independent relevance judgements.

The original Kaggle PDFs may identify people. See the [dataset notice](../../README.md) before opening files. Use the demo for technical review only. Private source walkthroughs are available through the recruiting channel.
