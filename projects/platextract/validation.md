# Validation and failure analysis

Source: sw w (2026), [Malaysian Car Plate Dataset v1](https://doi.org/10.17632/9795rjwxnd.1), listed CC BY 4.0. I converted polygons to bounding boxes and retained only the plate class. Three training collages were excluded, leaving 411 training photos with 447 plates. The supplied validation split contains 89 images with 95 plates.

Pixel hashes and a perceptual similarity screen found no matching photos across splits. Vehicle identities were not available to guarantee independence. No negative scenes or independent test set were provided. The best checkpoint was selected on validation performance.

The dataset lacks transcripts. An AI assistant provisionally transcribed 88 crops before OCR scoring and excluded seven uncertain examples. The reader selection heuristic was developed after examining errors on the same set. Extra detector predictions do not enter the OCR denominator. Independent human annotations and a separate test set are needed before claiming generalization.

The three international scenes illustrate errors outside the benchmark. In Malaysia the selected reading substitutes N for W. In the UK the CNN correctly identifies a zero where Tesseract reads O. In Australia both readers miss V on the softened plate. These examples cannot establish international accuracy.

In the development set, the original reader left three errors among 29 unflagged readings. After edge filtering, one of 32 unflagged readings was still incorrect. Agreement alone cannot verify a plate.
