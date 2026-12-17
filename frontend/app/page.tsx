"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { listPapers, uploadPaper } from "@/lib/api";
import { JobStatusResponse, PaperListItem } from "@/lib/types";
import { useJobPolling } from "@/hooks/useJobPolling";
import { ArrowRight, FileText, Loader2, Upload } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [maxDepth, setMaxDepth] = useState<number>(2);
  const [startedJob, setStartedJob] = useState<JobStatusResponse | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [papers, setPapers] = useState<PaperListItem[]>([]);

  useEffect(() => {
    listPapers()
      .then(setPapers)
      .catch(() => {
        /* Backend may not be running yet */
      });
  }, []);

  const handleComplete = useCallback(
    (paperId: string) => {
      router.push(`/papers/${paperId}`);
    },
    [router]
  );

  const { job: activeJob, pollError } = useJobPolling(
    startedJob,
    handleComplete
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFile) return;

    setUploadError(null);
    try {
      const created = await uploadPaper(selectedFile, maxDepth);
      setStartedJob(created);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    }
  }

  const isRunning =
    activeJob !== null &&
    activeJob.status !== "completed" &&
    activeJob.status !== "failed";

  const errorMessage = uploadError ?? pollError;

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">
          Verify Citation Chains in a Manuscript
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload an academic PDF to build a Claim-Evidence Graph, check numbers
          against source passages, and detect unsupported or circular citations.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 transition-colors hover:border-slate-400">
            <Upload className="h-8 w-8 text-slate-400" />
            <span className="mt-2 text-sm font-semibold text-slate-800">
              {selectedFile
                ? selectedFile.name
                : "Click to select a PDF manuscript"}
            </span>
            <span className="mt-1 text-xs text-slate-500">
              arXiv or peer-review submission PDF
            </span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
              disabled={isRunning}
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-slate-700">
                Chain Depth:
              </span>
              {[1, 2, 3].map((depth) => (
                <button
                  key={depth}
                  type="button"
                  disabled={isRunning}
                  onClick={() => setMaxDepth(depth)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    maxDepth === depth
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {depth} {depth === 1 ? "Hop" : "Hops"}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={!selectedFile || isRunning}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isRunning && <Loader2 className="h-4 w-4 animate-spin" />}
              {isRunning ? "Verifying..." : "Start Verification"}
            </button>
          </div>
        </form>

        {activeJob && (
          <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/60 p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-blue-900">
              <span>{activeJob.step_message}</span>
              <span>{activeJob.progress}%</span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-blue-100">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: `${activeJob.progress}%` }}
              />
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">
          Recent Verifications
        </h2>
        {papers.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No manuscripts verified yet. Upload a PDF above to generate your
            first claim-evidence graph.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {papers.map((paper) => (
              <Link
                key={paper.paper_id}
                href={`/papers/${paper.paper_id}`}
                className="flex items-center justify-between py-3 transition-colors hover:bg-slate-50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="h-5 w-5 shrink-0 text-slate-400" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {paper.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {paper.filename} • {paper.max_depth} hop(s) •{" "}
                      {paper.flag_count} flag(s)
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
