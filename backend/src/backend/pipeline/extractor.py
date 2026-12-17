import re
from dataclasses import dataclass
import pymupdf


@dataclass
class ExtractedManuscript:
    title: str
    page_count: int
    full_text: str
    candidate_sentences: list[str]


def extract_pdf_content(pdf_bytes: bytes, fallback_filename: str) -> ExtractedManuscript:
    doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
    try:
        page_count = len(doc)
        pages_text = [page.get_text("text") for page in doc]
        full_text = "\n".join(pages_text)

        meta_title = (doc.metadata or {}).get("title", "").strip()
        title = meta_title

        if not title or len(title) < 5:
            first_page_lines = [
                line.strip()
                for line in (pages_text[0].splitlines() if pages_text else [])
                if len(line.strip()) > 12
            ]
            title = first_page_lines[0] if first_page_lines else fallback_filename.replace(
                ".pdf", "")

        # Extract sentences containing citation markers like [1], [12, 14], or (Smith et al., 2020)
        normalized = re.sub(r"\s+", " ", full_text)
        sentences = re.split(r"(?<=[.!?])\s+", normalized)
        citation_pattern = re.compile(
            r"(\[\d+(?:[\s,\-–]+\d+)*\]|\([A-Z][a-zA-Z\-]+(?:\s+et\s+al\.)?,?\s*\d{4}[a-z]?\))"
        )
        candidate_sentences = [
            s.strip()
            for s in sentences
            if 40 <= len(s.strip()) <= 320 and citation_pattern.search(s)
        ][:8]

        return ExtractedManuscript(
            title=title[:180],
            page_count=page_count,
            full_text=full_text,
            candidate_sentences=candidate_sentences,
        )
    finally:
        doc.close()
