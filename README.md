# Katheryn Koay · AI Engineering Portfolio

I build AI applications that let reviewers check a model’s output against the original document or image. Each project includes an interactive demo, engineering decisions and evaluation results.

| Project | Domain | Explore |
| --- | --- | --- |
| [HireLens](https://github.com/katherynkoay-ai-lab/ai-engineering-portfolio/tree/main/projects/intelligent-resume-parser) | Natural language processing | [Demo](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/hirelens/) · [Case study](https://github.com/katherynkoay-ai-lab/ai-engineering-portfolio/blob/main/projects/intelligent-resume-parser/case-study.md) · [Evaluation](https://github.com/katherynkoay-ai-lab/ai-engineering-portfolio/blob/main/projects/intelligent-resume-parser/evaluation.md) |
| [PlateXtract](https://github.com/katherynkoay-ai-lab/ai-engineering-portfolio/tree/main/projects/platextract) | Computer vision and OCR | [Demo](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/platextract/) · [Case study](https://github.com/katherynkoay-ai-lab/ai-engineering-portfolio/blob/main/projects/platextract/case-study.md) · [Evaluation](https://github.com/katherynkoay-ai-lab/ai-engineering-portfolio/blob/main/projects/platextract/evaluation.md) |

## HireLens — Intelligent Resume Parser

**Natural language processing · Skill extraction · Semantic ranking**

HireLens extracts skills from English résumés and compares job titles with MiniLM. Inspect each scoring factor to see why a profile ranks first.

**[Try HireLens](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/hirelens/)** · [Case study](projects/intelligent-resume-parser/case-study.md) · [Architecture](projects/intelligent-resume-parser/architecture.md) · [Evaluation](projects/intelligent-resume-parser/evaluation.md) · [Engineering decisions](projects/intelligent-resume-parser/decisions.md) · [Validation](projects/intelligent-resume-parser/validation.md) · [Data and privacy](projects/intelligent-resume-parser/review.md)

**Try it** — Rank the Data Engineer batch. In **Advanced settings**, increase the skills weight from 40% to 50% and reduce title similarity from 30% to 20%. Rank again and compare the top two profiles.

The demo ranks 2,483 readable résumés from 2,484 original Kaggle PDFs across 24 industries. The PDFs may contain personal information. Scores measure text matches within a batch and cannot predict job performance.

## PlateXtract — Number Plate Recognition

**Computer vision · Object detection · OCR**

PlateXtract uses YOLO11n to locate number plates and compares text from Tesseract, a PyTorch character classifier and PaddleOCR. Reviewers can inspect the crop, correct uncertain characters and export their work as CSV or JSON.

**[Try PlateXtract](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/platextract/)** · [Case study](projects/platextract/case-study.md) · [Architecture](projects/platextract/architecture.md) · [Evaluation](projects/platextract/evaluation.md) · [Engineering decisions](projects/platextract/decisions.md) · [Validation](projects/platextract/validation.md) · [Data and privacy](projects/platextract/review.md)

**Try it** — Select **Blurred view**, then **Zoom crop**. Open **Compare OCR readings** to inspect the disagreement. Edit **Your transcription** and select **Check answer**.

The demo replays saved predictions on licensed vehicle photos from Malaysia, the UK and Australia. The Australian image has simulated blur. The private app runs live inference on uploads.

On 89 Malaysian validation photos, YOLO11n matched 89 of 95 plates when limited to one prediction per photo. Allowing multiple detections recovered six more plates and introduced ten false positives. The edge-filtered baseline OCR reader matched 57 of 88 provisional transcriptions. These are development results.

## Technical review

The application source and model weights remain private. Hiring teams can request a walkthrough from [Katheryn Koay](https://github.com/KatherynKoay) through the recruiting channel. Please keep résumés and personal details out of public issues.

## Dataset notice

Explore 2,484 original PDFs in 24 industries from [Snehaan Bhawal’s Kaggle Resume Dataset, version 1](https://www.kaggle.com/datasets/snehaanbhawal/resume-dataset/versions/1). Choose **Rank candidates**, select a profile to review its score and download its original PDF. **Explore Kaggle résumés** also lists the one Business Development PDF without readable text. The ranker skips that document.

The PDFs are unchanged, including documents flagged during screening. They may contain personal information or external links. Profile labels replace filenames and do not anonymise the documents. The source lists CC0 and credits LiveCareer. Use this demonstration for technical evaluation only.

[PlateXtract photo credits and licenses](projects/platextract/review.md)

<details>
<summary>HireLens browser requirements and automated checks</summary>

The demo runs entirely in your browser. Preset titles use precomputed MiniLM scores. Custom titles run the pinned all-MiniLM-L6-v2 ONNX model locally against embeddings of the selected group. First use downloads approximately 100 MB from Hugging Face and jsDelivr. Browser preprocessing uses English stop words and a small lemma lookup, so scores may differ from contextual spaCy preprocessing. A failed model download leaves preset titles available. Skills, weights, batch normalization, comparisons and CSV exports run locally. No personal documents or uploads are needed. Scores are relative text matches and do not predict job performance.

Run `node --test tests/hirelens.test.mjs` to check the document mappings, original PDF digests, ranking order and model vector dimensions.

</details>

## Earlier ranking experiments

<details>
<summary>Original HireLens ranking lab, thesis results and walkthrough</summary>

**[View 120 Kaggle ranking results](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/ranking.html?source=kaggle)** · Inspect the saved Data Engineer scores from my thesis. The public table uses replacement labels and numeric results only. The [dataset by Snehaan Bhawal](https://www.kaggle.com/datasets/snehaanbhawal/resume-dataset) contains 2,484 PDF examples across 24 categories. One additional local document was excluded from the public view.

**[Rank candidates with your own job title, skills and languages](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/ranking.html)** · Compare fictional profiles, read a local PDF folder or view a saved ranking CSV. The browser processes selected files on your device.

**[Try the ranking lab](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/)** · [Read the earlier experiments](projects/intelligent-resume-parser/) · [Watch the 30-second walkthrough](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/walkthrough.mp4)

Which profile should rank first when one mentions the exact tools and another describes the work more closely? Explore five roles and 15 fictional profiles. Start with **Data Engineer**, then switch between **Skills only** and **Meaning only**.

[![Interactive ranking lab with matched skills, semantic similarity and score contributions](docs/preview.png)](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/)

### Behind the demo

I developed this project from my MSc Artificial Intelligence thesis. The full implementation combines document parsing and OCR, spaCy, Sentence Transformers, a Streamlit interface and a FastAPI service. Automated checks cover Python 3.11 and 3.13 and a containerized API.

The scoring lab recombines precomputed outputs. The candidate ranking form uses simplified browser rules and title word overlap for local PDFs and custom titles. The private application uses spaCy and MiniLM for the original thesis scoring pipeline. The public repository excludes the Python implementation, private annotations and model weights.

</details>
