from enum import Enum
from pydantic import BaseModel, Field


class Verdict(str, Enum):
    SUPPORTED = "supported"
    PARTIALLY_SUPPORTED = "partially_supported"
    UNSUPPORTED = "unsupported"
    CIRCULAR = "circular"
    GAP = "gap"
    NOT_A_SUPPORT_CLAIM = "not_a_support_claim"


class ChainTermination(str, Enum):
    GROUNDED = "grounded"
    GAP = "gap"
    UNRESOLVED = "unresolved"
    CIRCULAR = "circular"
    TRUNCATED = "truncated"


class ReviewerAction(str, Enum):
    PENDING = "pending"
    CONFIRM = "confirm"
    DISMISS = "dismiss"
    ESCALATE = "escalate"


class ClaimNode(BaseModel):
    id: str
    paper_id: str
    paper_title: str
    text: str
    is_contribution: bool = False
    is_gap_terminal: bool = False
    section: str
    hop_depth: int = 0


class CitationEdge(BaseModel):
    id: str
    source_node_id: str
    target_node_id: str
    target_paper_id: str | None = None
    target_paper_title: str | None = None
    citation_marker: str | None = None
    verdict: Verdict
    confidence: float = Field(ge=0.0, le=1.0)
    retrieved_passage: str | None = None
    verbatim_span: str | None = None
    span_verified: bool = False
    termination: ChainTermination
    quantitative_mismatch: bool = False
    quantitative_note: str | None = None
    reviewer_action: ReviewerAction = ReviewerAction.PENDING
    reviewer_note: str | None = None


class ContributionSummary(BaseModel):
    id: str
    contribution_text: str
    supported_count: int = 0
    partially_supported_count: int = 0
    unsupported_count: int = 0
    circular_count: int = 0
    gap_count: int = 0
    summary_line: str


class PaperGraphResponse(BaseModel):
    paper_id: str
    title: str
    filename: str
    page_count: int
    max_depth: int
    created_at: str
    contribution_summaries: list[ContributionSummary]
    nodes: list[ClaimNode]
    edges: list[CitationEdge]


class JobStatusResponse(BaseModel):
    job_id: str
    paper_id: str
    filename: str
    status: str
    progress: int = Field(ge=0, le=100)
    step_message: str
    max_depth: int
    error: str | None = None


class PaperListItem(BaseModel):
    paper_id: str
    title: str
    filename: str
    created_at: str
    node_count: int
    flag_count: int
    max_depth: int


class FeedbackRequest(BaseModel):
    action: ReviewerAction
    note: str | None = None
