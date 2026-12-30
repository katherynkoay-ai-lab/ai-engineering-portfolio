# Engineering decisions

1. Preserve the contour baseline to isolate the effect of detector changes. The straight-view illustration shows the original algorithm selecting a window.
2. Train a linear SVM on gradient descriptors with hard negative mining. Use only its strongest prediction for the single-box comparison because unrestricted proposals produced 977 false positives.
3. Fine-tune YOLO11n for 50 CPU epochs at 640 px. Use one-to-one matching when multiple detections are allowed.
4. Train a small character classifier on 23,027 synthetic glyphs from 16 installed fonts. Tesseract reads a reconstructed line while the CNN classifies glyphs individually. A pattern heuristic chooses one unchanged candidate.
5. Preserve disagreement and human corrections. The pattern heuristic cannot verify a registration and may disadvantage uncommon plate formats.
