# PlateXtract — Number Plate Recognition

[Project guide](README.md) · [Interactive demo](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/platextract/) · [Portfolio](../../README.md)

## From coursework to a review workflow

My MSc prototype found the target in eight close-up vehicle photos. On a broader Malaysian validation set, the same contour rule matched just 19 of 95 plates. The first question was whether the detector could distinguish a plate from another rectangle on the vehicle.

I separated detection from transcription, trained a HOG classifier and fine-tuned YOLO11n. With one prediction per photo, the three approaches matched 19, 64 and 89 targets respectively. Allowing multiple YOLO detections recovered six more targets and introduced ten false positives.

## Why the review step matters

In **Blurred view**, the detector assigns 94.1% confidence to the Australian plate box. The proposed reading still gets the last two characters wrong. This example shows why I separate the detection score from the editable transcription.

Tesseract and the character CNN share a segmentation step. I added a PaddleOCR sequence reader to compare their output against a reading of the crop. The [architecture guide](architecture.md) explains how the app selects a candidate and handles unavailable OCR models.

Reviewers can zoom in, inspect disagreements and correct the transcription while preserving the original prediction. The public demo uses saved predictions. The private app processes uploaded images locally.

[Try the three scenes](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/platextract/) · [Evaluation](evaluation.md) · [Limitations](validation.md)
