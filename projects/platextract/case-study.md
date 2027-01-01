# PlateXtract — Number Plate Recognition

[Project guide](README.md) · [Interactive demo](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/platextract/) · [Portfolio](../../README.md)

## From coursework to a review workflow

My MSc prototype found the target in eight close-up vehicle photos. On a broader Malaysian validation set, the same contour rule matched just 19 of 95 plates. The first question was whether the detector could distinguish a plate from another rectangle on the vehicle.

I separated detection from transcription, trained a HOG classifier and fine-tuned YOLO11n. With one prediction per photo, the three approaches matched 19, 64 and 89 targets respectively. Allowing multiple YOLO detections recovered six more targets and introduced ten false positives.

The next problem was reading the characters. A reviewer can compare the crop, individual glyphs and two independent decoding methods that share a segmentation step. On the Australian car, both readers misread the same letter in the softened image.

[Try the three scenes](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/platextract/) · [Evaluation](evaluation.md) · [Limitations](validation.md)
