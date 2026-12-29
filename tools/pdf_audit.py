"""Local aggregate-only screening. Never follow links, execute actions or print document fields."""
from collections import Counter
from pathlib import Path
import json
import logging
import re

from PyPDF2 import PdfReader

ROOT = Path(__file__).resolve().parents[1] / "docs/hirelens/kaggle"
PATTERNS = {
    "email": re.compile(r"[\w.+-]+@[\w.-]+\.[a-z]{2,}", re.I),
    "web": re.compile(r"https?://|www\.|linkedin\.com|github\.com", re.I),
    "phone": re.compile(r"(?<!\d)(?:\+?1[ .-]?)?\(?\d{3}\)?[ .-]\d{3}[ .-]\d{4}(?!\d)"),
}


def inspect(path, text):
    flags = {key for key, pattern in PATTERNS.items() if pattern.search(text)}
    if not text.strip():
        flags.add("unreadable")
    try:
        if path.is_symlink() or not path.is_file():
            raise ValueError("Unexpected document")
        with path.open("rb") as stream:
            reader = PdfReader(stream)
            metadata = reader.metadata or {}
            for name in ("Author", "Title", "Subject", "Keywords"):
                if str(metadata.get("/" + name, "")).strip():
                    flags.add("metadata" + name)
            root = reader.trailer["/Root"]
            if "/OpenAction" in root or "/AA" in root:
                flags.add("documentAction")
            if "/Names" in root:
                for field in ("EmbeddedFiles", "JavaScript"):
                    if "/" + field in root["/Names"]:
                        flags.add(field)
            for page in reader.pages:
                if "/Annots" not in page:
                    continue
                for item in page["/Annots"]:
                    annotation = item.get_object()
                    flags.add("annotation")
                    if "/A" in annotation and "/URI" in annotation["/A"]:
                        flags.add("uriAction")
    except Exception:
        flags.add("inspectionFailed")
    return flags


def main():
    logging.getLogger("PyPDF2").setLevel(logging.CRITICAL)
    totals = Counter()
    seen = set()
    for group in sorted(ROOT.glob("group-*.json")):
        data = json.loads(group.read_text(encoding="utf8"))
        for p in data["profiles"] + data["skipped"]:
            name = p["pdf"]
            if not re.fullmatch(r"kaggle/\d{4}\.pdf", name) or name in seen:
                raise ValueError("Invalid inventory")
            seen.add(name)
            flags = inspect(ROOT.parent / name, p.get("text") or "")
            totals.update(flags)
            totals["anySignal"] += bool(flags)
    totals["documents"] = len(seen)
    print(json.dumps(totals, sort_keys=True))
    if len(seen) != 2484 or totals["inspectionFailed"]:
        raise SystemExit("Incomplete inspection. Review locally.")


if __name__ == "__main__":
    main()
