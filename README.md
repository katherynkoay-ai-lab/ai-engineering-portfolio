# Katheryn Koay · AI Engineering Portfolio

I build NLP applications that show the evidence behind a model’s output. This portfolio brings together interactive examples, design decisions and evaluation results.

## HireLens · Explainable résumé ranking

**[Launch the interactive HireLens demo](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/hirelens/)**

Explore 24 industries from the [Kaggle Resume Dataset](https://www.kaggle.com/datasets/snehaanbhawal/resume-dataset). Choose **Rank candidates**, open a profile to see its score breakdown and download its anonymised summary as a PDF.

The public demo uses 2,392 summaries derived from 2,484 PDFs. It keeps only predefined skill, degree and language terms common to groups of at least three records in the same industry. It skips 92 documents with no retained terms. Profile labels are independent of the original filenames. Identical summaries tie. Removing details changes the input and may change rank order. The original documents and text embeddings stay private.

The demo runs entirely in your browser. Preset titles use precomputed MiniLM scores. Custom titles run the pinned all-MiniLM-L6-v2 ONNX model locally against embeddings of the anonymised summaries. First use downloads approximately 100 MB from Hugging Face and jsDelivr. Browser preprocessing uses English stop words and a small lemma lookup, so scores may differ from contextual spaCy preprocessing. A failed model download leaves preset titles available. Skills, weights, batch normalization, comparisons and CSV exports run locally. No personal documents or uploads are needed. Scores are relative text matches and do not predict job performance.

## Earlier ranking experiments

**[View 120 Kaggle ranking results](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/ranking.html?source=kaggle)** · Inspect the saved Data Engineer scores from my thesis. The public table uses replacement labels and numeric results only. The [dataset by Snehaan Bhawal](https://www.kaggle.com/datasets/snehaanbhawal/resume-dataset) contains 2,484 PDF examples across 24 categories. One additional local document was excluded from the public view.

**[Rank candidates with your own job title, skills and languages](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/ranking.html)** · Compare fictional profiles, read a local PDF folder or view a saved ranking CSV. The browser processes selected files on your device.

**[Try the ranking lab](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/)** · [Read the engineering case study](projects/intelligent-resume-parser/) · [Watch the 30-second walkthrough](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/walkthrough.mp4)

Which profile should rank first when one mentions the exact tools and another describes the work more closely? Explore five roles and 15 fictional profiles. Start with **Data Engineer**, then switch between **Skills only** and **Meaning only**.

[![Interactive ranking lab with matched skills, semantic similarity and score contributions](docs/preview.png)](https://katherynkoay-ai-lab.github.io/ai-engineering-portfolio/)

### Behind the demo

I developed this project from my MSc Artificial Intelligence thesis. The full implementation combines document parsing and OCR, spaCy, Sentence Transformers, a Streamlit interface and a FastAPI service. Automated checks cover Python 3.11 and 3.13 and a containerized API.

The scoring lab recombines precomputed outputs. The candidate ranking form uses simplified browser rules and title word overlap for local PDFs and custom titles. The private application uses spaCy and MiniLM for the original thesis scoring pipeline. The public repository excludes the Python implementation, research data and model weights.

**Technical review** · Hiring managers can request a private code walkthrough or read access directly from [Katheryn Koay](https://github.com/KatherynKoay) through the recruiting channel. Please keep résumés and personal details out of public issues.
