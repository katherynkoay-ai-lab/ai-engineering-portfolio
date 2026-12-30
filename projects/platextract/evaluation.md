# Evaluation

On 89 validation images containing 95 targets, each detector returned at most one candidate per image. A correct match required intersection over union of at least 0.50.

| Detector | TP | FP | FN | Precision | Recall | F1 |
|---|---:|---:|---:|---:|---:|---:|
| OpenCV contours | 19 | 45 | 76 | 29.69% | 20.00% | 23.90% |
| HOG + SVM | 64 | 25 | 31 | 71.91% | 67.37% | 69.57% |
| YOLO11n | 89 | 0 | 6 | 100% | 93.68% | 96.74% |

Six photos contained two annotated plates. With multiple predictions enabled at confidence 0.25 and NMS IoU 0.70, YOLO11n matched 95 targets with ten extra boxes (95.00% F1). At epoch 46, training logs recorded mAP50 of 99.17% and mAP50–95 of 91.82%.

| Reader on matched YOLO crops | Exact matches | Character error rate |
|---|---:|---:|
| Default Tesseract | 13/88 | 62.23% |
| Segmented Tesseract | 45/88 | 17.03% |
| Character CNN | 42/88 | 18.55% |
| Combined | 53/88 | 12.31% |

The combined reader made 73 edits across 593 reference characters after uppercase alphanumeric normalization. These are exploratory results from provisional labels. See [validation](validation.md).
