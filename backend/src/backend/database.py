import sqlite3
from pathlib import Path
from backend.schemas import (
    JobStatusResponse,
    PaperGraphResponse,
    PaperListItem,
    ReviewerAction,
    Verdict,
)

DATA_DIR = Path(__file__).resolve().parents[2] / "data"
DB_PATH = DATA_DIR / "chain.db"


def init_db() -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS jobs (
                job_id TEXT PRIMARY KEY,
                data TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS papers (
                paper_id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                data TEXT NOT NULL
            )
            """
        )
        conn.commit()


def save_job(job: JobStatusResponse) -> None:
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            "INSERT OR REPLACE INTO jobs (job_id, data) VALUES (?, ?)",
            (job.job_id, job.model_dump_json()),
        )
        conn.commit()


def get_job(job_id: str) -> JobStatusResponse | None:
    with sqlite3.connect(DB_PATH) as conn:
        row = conn.execute(
            "SELECT data FROM jobs WHERE job_id = ?", (job_id,)
        ).fetchone()
    if not row:
        return None
    return JobStatusResponse.model_validate_json(row[0])


def save_paper(paper: PaperGraphResponse) -> None:
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute(
            "INSERT OR REPLACE INTO papers (paper_id, created_at, data) VALUES (?, ?, ?)",
            (paper.paper_id, paper.created_at, paper.model_dump_json()),
        )
        conn.commit()


def get_paper(paper_id: str) -> PaperGraphResponse | None:
    with sqlite3.connect(DB_PATH) as conn:
        row = conn.execute(
            "SELECT data FROM papers WHERE paper_id = ?", (paper_id,)
        ).fetchone()
    if not row:
        return None
    return PaperGraphResponse.model_validate_json(row[0])


def list_papers() -> list[PaperListItem]:
    with sqlite3.connect(DB_PATH) as conn:
        rows = conn.execute(
            "SELECT data FROM papers ORDER BY created_at DESC"
        ).fetchall()

    items: list[PaperListItem] = []
    flagged_verdicts = {
        Verdict.UNSUPPORTED,
        Verdict.GAP,
        Verdict.CIRCULAR,
        Verdict.PARTIALLY_SUPPORTED,
    }
    for (raw_json,) in rows:
        paper = PaperGraphResponse.model_validate_json(raw_json)
        flag_count = sum(
            1 for e in paper.edges if e.verdict in flagged_verdicts)
        items.append(
            PaperListItem(
                paper_id=paper.paper_id,
                title=paper.title,
                filename=paper.filename,
                created_at=paper.created_at,
                node_count=len(paper.nodes),
                flag_count=flag_count,
                max_depth=paper.max_depth,
            )
        )
    return items


def update_edge_feedback(
    paper_id: str,
    edge_id: str,
    action: ReviewerAction,
    note: str | None,
) -> PaperGraphResponse | None:
    paper = get_paper(paper_id)
    if not paper:
        return None

    updated = False
    for edge in paper.edges:
        if edge.id == edge_id:
            edge.reviewer_action = action
            edge.reviewer_note = note
            updated = True
            break

    if not updated:
        return None

    save_paper(paper)
    return paper
