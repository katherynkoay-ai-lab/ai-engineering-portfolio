# PlateXtract — Number Plate Recognition

**Computer vision · Object detection · OCR**

PlateXtract locates number plates in vehicle photos and compares OCR readings. Inspect the crop to see how a correct detection can still lead to a transcription error.

**[Try PlateXtract](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/platextract/)** · [Portfolio](../../README.md)

**Try it** — Select **Blurred view** and compare the predicted text with the plate crop. Enter your reading and select **Check answer**.

## Engineering guide

[Case study](case-study.md) · [Architecture](architecture.md) · [Evaluation](evaluation.md) · [Engineering decisions](decisions.md) · [Validation](validation.md) · [Data and privacy](review.md)

The demo replays saved predictions on licensed vehicle photos from Malaysia, the UK and Australia. The Australian image has simulated blur. The private app runs live inference on uploads.

The [validation report](validation.md) separates detection from transcription and explains how provisional labels affect the results. See [photo credits and licenses](review.md).
