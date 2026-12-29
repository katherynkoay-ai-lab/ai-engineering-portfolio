# Engineering decisions behind HireLens

[Case study](case-study.md) · [System diagrams](architecture.md) · [Measurements](evaluation.md)

| Decision | Benefit | Cost and review action |
|---|---|---|
| Combine tiered phrase matches with MiniLM cosine similarity | Reviewers can trace exact evidence and see semantic alignment separately. | Rules miss paraphrases. Long texts may be truncated. Check the PDF for missing context. |
| Scale skills and similarity separately by each positive batch maximum | Preserves the thesis scoring behaviour across different raw scales. | Adding a stronger profile can reorder others. Compare within a fixed batch and record the weights. |
| Award threshold points for education and all requested languages | A reviewer can verify each rule. | Missing evidence can look like missing qualifications. Must-have skills also contribute points without acting as hard exclusions. |
| Serve prepared group data on GitHub Pages | Presets work without an inference server or private credentials. | Custom titles need about 100 MB on first use. Test browser and Python preprocessing separately. |
| Keep explanations additive | A reviewer can reconcile the total and compare adjacent ranks. | Arithmetic agreement cannot establish relevance or fairness. Collect independent judgements before operational use. |

## When to revisit the design

If document collection becomes a production requirement, use authenticated storage with access controls and retention limits. Public static files offer no per-user access control. If a new ranker is proposed, compare it against skills alone on held-out roles before accepting extra inference cost.
