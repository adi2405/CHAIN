import re


def _normalize(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().lower()


def verify_verbatim_span(
    verbatim_span: str | None, retrieved_passage: str | None
) -> bool:
    """
    Deterministic check required by CHAIN:
    Every verdict's verbatim span must string-match the retrieved source passage.
    """
    if not verbatim_span or not retrieved_passage:
        return False
    return _normalize(verbatim_span) in _normalize(retrieved_passage)
