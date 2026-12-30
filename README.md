# Katheryn Koay · AI Engineering Portfolio

I build NLP and computer vision applications that show the evidence behind a model’s output. This portfolio brings together interactive examples, design decisions and evaluation results.

## HireLens - Intelligent Resume Parser (NLP)

HireLens aims to reduce time spent screening résumés, help recruiters compare candidates against the same job requirements and make shortlisting decisions easier to explain.

**[Launch the interactive HireLens demo](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/hirelens/)**

[Case study](projects/intelligent-resume-parser/case-study.md) | [Architecture](projects/intelligent-resume-parser/architecture.md) | [Evaluation](projects/intelligent-resume-parser/evaluation.md) | [Engineering decisions](projects/intelligent-resume-parser/decisions.md)

[24-industry retrieval test, failure analysis and scalability](projects/intelligent-resume-parser/validation.md) | [Data protection and responsible AI](projects/intelligent-resume-parser/review.md)

Why did a profile with fewer skill points rank first? Follow the score breakdown, then reproduce the reversal by changing two weights.

Explore 2,484 original PDFs in 24 industries from [Snehaan Bhawal’s Kaggle Resume Dataset, version 1](https://www.kaggle.com/datasets/snehaanbhawal/resume-dataset/versions/1). Choose **Rank candidates**, select a profile to review its score and download its original PDF. **Explore Kaggle résumés** also lists the one Business Development PDF without readable text. The ranker skips that document.

The PDFs are unchanged, including documents flagged during screening. They may contain personal information or external links. Profile labels replace filenames and do not anonymise the documents. The source lists CC0 and credits LiveCareer. Use this demonstration for technical evaluation only.

The demo runs entirely in your browser. Preset titles use precomputed MiniLM scores. Custom titles run the pinned all-MiniLM-L6-v2 ONNX model locally against embeddings of the selected group. First use downloads approximately 100 MB from Hugging Face and jsDelivr. Browser preprocessing uses English stop words and a small lemma lookup, so scores may differ from contextual spaCy preprocessing. A failed model download leaves preset titles available. Skills, weights, batch normalization, comparisons and CSV exports run locally. No personal documents or uploads are needed. Scores are relative text matches and do not predict job performance.

Run `node --test tests/hirelens.test.mjs` to check the document mappings, original PDF digests, ranking order and model vector dimensions.

## PlateXtract — Number Plate Recognition (Computer Vision)

**[Launch the interactive PlateXtract demo](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/platextract/)**

Can two OCR readers agree and still be wrong? Switch between three detectors, inspect the character segmentation and check the blurred plate yourself. The browser replays real model outputs on three views of one licensed Proton Saga photograph with fictional plate text. It accepts no uploads.

[Case study](projects/platextract/case-study.md) | [Architecture](projects/platextract/architecture.md) | [Evaluation](projects/platextract/evaluation.md) | [Engineering decisions](projects/platextract/decisions.md) | [Validation](projects/platextract/validation.md) | [Privacy](projects/platextract/review.md)

On 89 validation photos, YOLO11n achieved 96.74% F1 when limited to one prediction per photo. The combined reader matched 57 of 88 provisional transcriptions. Detection and transcription are measured separately.

The implementation and model weights remain private. Hiring managers can request a technical walkthrough through the recruiting channel.

## Earlier ranking experiments

**[View 120 Kaggle ranking results](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/ranking.html?source=kaggle)** · Inspect the saved Data Engineer scores from my thesis. The public table uses replacement labels and numeric results only. The [dataset by Snehaan Bhawal](https://www.kaggle.com/datasets/snehaanbhawal/resume-dataset) contains 2,484 PDF examples across 24 categories. One additional local document was excluded from the public view.

**[Rank candidates with your own job title, skills and languages](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/ranking.html)** · Compare fictional profiles, read a local PDF folder or view a saved ranking CSV. The browser processes selected files on your device.

**[Try the ranking lab](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/)** · [Read the earlier experiments](projects/intelligent-resume-parser/) · [Watch the 30-second walkthrough](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/walkthrough.mp4)

Which profile should rank first when one mentions the exact tools and another describes the work more closely? Explore five roles and 15 fictional profiles. Start with **Data Engineer**, then switch between **Skills only** and **Meaning only**.

[![Interactive ranking lab with matched skills, semantic similarity and score contributions](docs/preview.png)](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/)

### Behind the demo

I developed this project from my MSc Artificial Intelligence thesis. The full implementation combines document parsing and OCR, spaCy, Sentence Transformers, a Streamlit interface and a FastAPI service. Automated checks cover Python 3.11 and 3.13 and a containerized API.

The scoring lab recombines precomputed outputs. The candidate ranking form uses simplified browser rules and title word overlap for local PDFs and custom titles. The private application uses spaCy and MiniLM for the original thesis scoring pipeline. The public repository excludes the Python implementation, private annotations and model weights.

**Technical review** · Hiring managers can request a private code walkthrough or read access directly from [Katheryn Koay](https://github.com/KatherynKoay) through the recruiting channel. Please keep résumés and personal details out of public issues.
