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

The app and public demo share the review interface. Each scene loads once on demand and retains corrections in memory until reload. The private app runs local inference and accepts uploads. The demo loads one static prediction file per scene and accepts no uploads. The detector selector changes the overlay. Recognition always uses the YOLO crop. The Canny view illustrates the classical detector only.

## Experimental reader comparison

Open **Compare enhanced OCR** to inspect PaddleOCR and hybrid suggestions.
On the wide photo the hybrid recovers the second letter. The blurred example
still needs a correction. Use **Zoom crop** to check the original pixels.
Highlighted characters indicate disagreement at the same position in equal-length
readings. Detection confidence measures localization. The demo uses saved
predictions, and no suggestion verifies a reading automatically.
