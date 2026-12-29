# HireLens system architecture

[Case study](case-study.md) · [Design decisions](decisions.md)

## Data preparation and delivery

```mermaid
flowchart LR
  subgraph Local["Private Python environment"]
    P[PDF archive] --> T[Text extraction]
    U[Local uploads] --> T
    T --> N[spaCy and skill rules]
    T --> M[MiniLM embeddings]
    N --> R[Python scoring]
    M --> R
    R --> S[Streamlit review]
  end
  N -. prepared evidence .-> G
  M -. vectors and preset scores .-> G
  subgraph Public["Public static files"]
    G[Industry groups]
    D[Separate PDF copies]
  end
  G --> B[Browser scoring]
  B --> V[Candidate review]
  D --> V
```

Dotted lines represent offline preparation. GitHub Pages has no runtime connection to the private repository. Public PDF links can be accessed directly. Browser shortlists persist on the current device.

## What happens when a title changes?

```mermaid
sequenceDiagram
    actor User
    participant UI as Browser
    participant Pages as GitHub Pages
    participant CDN as Model hosts
    User->>UI: Select industry
    UI->>Pages: Request industry data
    Pages-->>UI: Evidence and vectors
    alt Preset title
        UI->>UI: Read prepared similarities
    else Custom title on first use
        UI->>CDN: Fetch ONNX model and runtime
        UI->>UI: Verify model and encode title locally
        UI->>UI: Compare with stored vectors
    end
    UI->>UI: Weight factors and sort
    UI-->>User: Ranked rows and contributions
```

Follow [app.js](../../docs/hirelens/app.js) for orchestration, [minilm.js](../../docs/hirelens/minilm.js) for inference and [score.js](../../docs/hirelens/score.js) for the ranking contract. If model loading fails, use a preset. The browser's compact lemma lookup can produce different custom-title scores from Python's contextual preprocessing.
