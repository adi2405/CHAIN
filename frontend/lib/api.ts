import {
  JobStatusResponse,
  PaperGraphResponse,
  PaperListItem,
  ReviewerAction,
} from "@/lib/types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    return data.detail ?? `Request failed with status ${res.status}`;
  } catch {
    return `Request failed with status ${res.status}`;
  }
}

export async function uploadPaper(
  file: File,
  maxDepth: number
): Promise<JobStatusResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(
    `${API_BASE}/api/papers/upload?max_depth=${maxDepth}`,
    {
      method: "POST",
      body: formData,
    }
  );
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function getJobStatus(jobId: string): Promise<JobStatusResponse> {
  const res = await fetch(`${API_BASE}/api/jobs/${jobId}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function listPapers(): Promise<PaperListItem[]> {
  const res = await fetch(`${API_BASE}/api/papers`, { cache: "no-store" });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function getPaperGraph(
  paperId: string
): Promise<PaperGraphResponse> {
  const res = await fetch(`${API_BASE}/api/papers/${paperId}/graph`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}

export async function submitEdgeFeedback(
  paperId: string,
  edgeId: string,
  action: ReviewerAction,
  note: string
): Promise<PaperGraphResponse> {
  const res = await fetch(
    `${API_BASE}/api/papers/${paperId}/edges/${edgeId}/feedback`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, note: note.trim() || null }),
    }
  );
  if (!res.ok) throw new Error(await parseError(res));
  return res.json();
}
