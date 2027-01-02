# PlateXtract — Number Plate Recognition

**Computer vision · Object detection · OCR**

PlateXtract uses YOLO11n to locate number plates and compares text from Tesseract, a PyTorch character classifier and PaddleOCR. Reviewers can inspect the crop, correct uncertain characters and export their work as CSV or JSON.

**[Try PlateXtract](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/platextract/)** · [Portfolio](../../README.md)

[![PlateXtract dashboard showing the Malaysian taxi, YOLO11n detection box, enlarged plate and editable transcription](https://github.com/user-attachments/assets/576c269a-0cca-401c-a35f-e7af26cb1026)](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/platextract/)

[Photo credits and licences](https://github.com/katherynkoay-ai-lab/ai-engineering-portfolio/blob/main/projects/platextract/review.md) · Cropped and resized images by EurovisionNim and Unisouth (CC BY-SA 3.0) and Jeremy (CC BY 2.0, simulated blur).

## Try the review workflow

1. Select **Blurred view** and use **Zoom crop** to inspect the Australian plate. The detection score describes how confidently the model located the plate. It cannot tell you whether the characters are correct.
2. Open **Compare OCR readings** to see where Tesseract and the character classifier disagree. **Compare enhanced OCR** shows PaddleOCR and the hybrid selection.
3. Edit **Your transcription**, then select **Check answer** to compare it with the sample reference. Use **Export** to save a CSV or JSON file before reloading.

## What the benchmark measures

On 89 Malaysian validation photos, YOLO11n matched 89 of 95 annotated plates when limited to one prediction per image. The edge-filtered baseline OCR reader matched 57 of 88 provisional transcriptions exactly. These are separate development measurements. The three demo scenes illustrate specific errors and are outside that benchmark.

## Engineering guide

[Case study](case-study.md) · [Architecture](architecture.md) · [Evaluation](evaluation.md) · [Engineering decisions](decisions.md) · [Validation](validation.md) · [Data and privacy](review.md)

The demo replays saved predictions on licensed vehicle photos from Malaysia, the UK and Australia. The Australian image has simulated blur. The private app runs live inference on uploads.

The [validation report](validation.md) separates detection from transcription and explains how provisional labels affect the results. See [photo credits and licenses](review.md).
