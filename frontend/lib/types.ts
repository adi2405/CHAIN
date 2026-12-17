export type Verdict =
  | "supported"
  | "partially_supported"
  | "unsupported"
  | "circular"
  | "gap"
  | "not_a_support_claim";

export type ChainTermination =
  "grounded" | "gap" | "unresolved" | "circular" | "truncated";

export type ReviewerAction = "pending" | "confirm" | "dismiss" | "escalate";

export interface ClaimNode {
  id: string;
  paper_id: string;
  paper_title: string;
  text: string;
  is_contribution: boolean;
  is_gap_terminal: boolean;
  section: string;
  hop_depth: number;
}

export interface CitationEdge {
  id: string;
  source_node_id: string;
  target_node_id: string;
  target_paper_id: string | null;
  target_paper_title: string | null;
  citation_marker: string | null;
  verdict: Verdict;
  confidence: number;
  retrieved_passage: string | null;
  verbatim_span: string | null;
  span_verified: boolean;
  termination: ChainTermination;
  quantitative_mismatch: boolean;
  quantitative_note: string | null;
  reviewer_action: ReviewerAction;
  reviewer_note: string | null;
}

export interface ContributionSummary {
  id: string;
  contribution_text: string;
  supported_count: number;
  partially_supported_count: number;
  unsupported_count: number;
  circular_count: number;
  gap_count: number;
  summary_line: string;
}

export interface PaperGraphResponse {
  paper_id: string;
  title: string;
  filename: string;
  page_count: number;
  max_depth: number;
  created_at: string;
  contribution_summaries: ContributionSummary[];
  nodes: ClaimNode[];
  edges: CitationEdge[];
}

export interface JobStatusResponse {
  job_id: string;
  paper_id: string;
  filename: string;
  status: string;
  progress: number;
  step_message: string;
  max_depth: number;
  error: string | null;
}

export interface PaperListItem {
  paper_id: string;
  title: string;
  filename: string;
  created_at: string;
  node_count: number;
  flag_count: number;
  max_depth: number;
}
