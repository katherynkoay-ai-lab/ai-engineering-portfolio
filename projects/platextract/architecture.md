# PlateXtract — Architecture

[Project guide](README.md) · [Evaluation](evaluation.md) · [Data and privacy](review.md)

The React and TypeScript interface has two data sources. The private app sends images to a local FastAPI service. The public demo loads a saved report for each licensed sample and runs review, answer checking and export in the browser. It has no upload endpoint.

## Local recognition pipeline

```mermaid
flowchart TD
  A[Vehicle image] --> B[FastAPI validation and orientation]
  B --> C[YOLO11n detection]
  C --> D[Plate crops]
  D --> E[Ordered character segments]
  E --> F[Tesseract]
  E --> G[PyTorch character CNN]
  D --> H[PaddleOCR sequence reader]
  F --> I[Baseline selection]
  G --> I
  I --> J[Hybrid selection and review checks]
  H --> J
  I -->|Standard mode or fallback| K[Human review]
  J --> K
  K --> L[CSV or JSON]
```

The diagram shows the full comparison path. The standard path uses Tesseract and a character CNN. They share a segmentation step, so a poor crop or missing glyph can affect both readings. The enhanced path adds a PaddleOCR sequence model through ONNX Runtime. It can also check stacked rows and retry detection at higher resolution when the initial pass yields no usable plate.

| API request | Behaviour |
| --- | --- |
| `POST /v1/recognize` | Runs the standard reader. |
| `?compare=true` | Adds the sequence reader and returns separate readings for comparison. The dashboard requests this for samples and enables it by default for uploads. |
| `?fast=true` | Can skip Tesseract when the sequence reader and CNN agree on a nonempty result. Use this separately from comparison mode. |

If enhanced inference raises an error, the API retries the standard pipeline. A null `hybrid` value distinguishes this fallback from an enhanced result. A deferred candidate has no selected transcription and needs inspection. Neither outcome counts as a verified plate.

## What reviewers see

- **Compare detectors** changes the overlay. OCR always uses YOLO11n crops. **Grayscale** and **Canny edges** illustrate preprocessing for the classical detector.
- **Compare OCR readings** highlights differences between equal-length readings. **Compare enhanced OCR** shows the sequence and hybrid outputs when available.
- **Your transcription** keeps edits separate from model output. Editing clears verification. Samples have reference answers, while uploaded images require a manual check against the photo.
- **Export** saves CSV or JSON without image bytes. Sample reviews persist in the current tab until reload. See [data handling](review.md) for details.
