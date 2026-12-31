# Architecture

The private React and TypeScript dashboard sends image bytes to FastAPI. The service checks format and size, normalizes orientation and runs a local detector. It returns original pixel coordinates, detection confidence, two OCR strings and a review flag. Users can correct a reading without losing either original prediction.

```mermaid
flowchart TD
  A[Vehicle image] --> B[YOLO11n]
  B --> C[Plate crops]
  C --> D[Ordered glyphs]
  D --> E[Tesseract]
  D --> F[PyTorch CNN]
  E --> G[Rank readings]
  F --> G
  G --> H[Review and export]
```

The public browser demo loads three vehicle photographs with their original plates and saved predictions. The detector selector changes the overlay. Recognition always uses the YOLO crop. The Canny view illustrates the classical detector only.
