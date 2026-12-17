from contextlib import asynccontextmanager
import uuid
from fastapi import BackgroundTasks, FastAPI, File, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from backend.database import (
    get_job,
    get_paper,
    init_db,
    list_papers,
    save_job,
    update_edge_feedback,
)
from backend.pipeline.runner import run_verification_pipeline
from backend.schemas import (
    FeedbackRequest,
    JobStatusResponse,
    PaperGraphResponse,
    PaperListItem,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="CHAIN - The Citation Chain Verifier API",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health_check():
    return {"status": "ok"}


@app.post("/api/papers/upload", response_model=JobStatusResponse)
async def upload_paper(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    max_depth: int = Query(default=2, ge=1, le=3),
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400, detail="Only PDF files are supported.")

    pdf_bytes = await file.read()
    if not pdf_bytes:
        raise HTTPException(
            status_code=400, detail="Uploaded PDF file is empty.")

    job_id = str(uuid.uuid4())
    paper_id = str(uuid.uuid4())[:8]

    initial_job = JobStatusResponse(
        job_id=job_id,
        paper_id=paper_id,
        filename=file.filename,
        status="queued",
        progress=5,
        step_message="PDF received. Queued for claim extraction...",
        max_depth=max_depth,
    )
    save_job(initial_job)

    background_tasks.add_task(
        run_verification_pipeline,
        job_id=job_id,
        paper_id=paper_id,
        filename=file.filename,
        pdf_bytes=pdf_bytes,
        max_depth=max_depth,
    )
    return initial_job


@app.get("/api/jobs/{job_id}", response_model=JobStatusResponse)
async def fetch_job_status(job_id: str):
    job = get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found.")
    return job


@app.get("/api/papers", response_model=list[PaperListItem])
async def fetch_papers():
    return list_papers()


@app.get("/api/papers/{paper_id}/graph", response_model=PaperGraphResponse)
async def fetch_paper_graph(paper_id: str):
    paper = get_paper(paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper graph not found.")
    return paper


@app.patch(
    "/api/papers/{paper_id}/edges/{edge_id}/feedback",
    response_model=PaperGraphResponse,
)
async def submit_edge_feedback(
    paper_id: str,
    edge_id: str,
    payload: FeedbackRequest,
):
    updated = update_edge_feedback(
        paper_id=paper_id,
        edge_id=edge_id,
        action=payload.action,
        note=payload.note,
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Paper or edge not found.")
    return updated
