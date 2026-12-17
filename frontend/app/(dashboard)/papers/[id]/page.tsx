"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getPaperGraph, submitEdgeFeedback } from "@/lib/api";
import { PaperGraphResponse, ReviewerAction } from "@/lib/types";
import ClaimGraph from "@/components/custom/ClaimGraph";
import ContributionSummary from "@/components/custom/ContributionSummary";
import EvidenceDrawer from "@/components/custom/EvidenceDrawer";
import FlagList from "@/components/custom/FlagList";
import { ArrowLeft, Download, Loader2 } from "lucide-react";

export default function PaperWorkspacePage() {
  const params = useParams<{ id: string }>();
  const paperId = params?.id;

  const [graph, setGraph] = useState<PaperGraphResponse | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!paperId) return;
    setLoading(true);
    getPaperGraph(paperId)
      .then((data) => {
        setGraph(data);
        setError(null);
      })
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load paper.")
      )
      .finally(() => setLoading(false));
  }, [paperId]);

  async function handleFeedback(
    edgeId: string,
    action: ReviewerAction,
    note: string
  ) {
    if (!graph) return;
    const updated = await submitEdgeFeedback(
      graph.paper_id,
      edgeId,
      action,
      note
    );
    setGraph(updated);
  }

  function handleExportJson() {
    if (!graph) return;
    const blob = new Blob([JSON.stringify(graph, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chain-report-${graph.paper_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Loading Claim-Evidence Graph...
      </div>
    );
  }

  if (error || !graph) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <p className="font-semibold">{error ?? "Paper not found."}</p>
        <Link
          href="/"
          className="mt-3 inline-flex items-center gap-1 font-medium text-red-800 underline"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const selectedEdge = graph.edges.find((e) => e.id === selectedEdgeId) ?? null;
  const selectedSourceNode = selectedEdge
    ? (graph.nodes.find((n) => n.id === selectedEdge.source_node_id) ?? null)
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Verifications
          </Link>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            {graph.title}
          </h1>
          <p className="text-xs text-slate-500">
            {graph.filename} • {graph.page_count} page(s) • Depth:{" "}
            {graph.max_depth} hop(s) • Click any colored edge or flag to inspect
            verbatim evidence
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download className="h-4 w-4" /> Export JSON
        </button>
      </div>

      <ContributionSummary summaries={graph.contribution_summaries} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ClaimGraph
            graph={graph}
            selectedEdgeId={selectedEdgeId}
            onSelectEdge={setSelectedEdgeId}
          />
        </div>
        <div>
          <FlagList
            nodes={graph.nodes}
            edges={graph.edges}
            selectedEdgeId={selectedEdgeId}
            onSelectEdge={setSelectedEdgeId}
          />
        </div>
      </div>

      <EvidenceDrawer
        edge={selectedEdge}
        sourceNode={selectedSourceNode}
        onClose={() => setSelectedEdgeId(null)}
        onSubmitFeedback={handleFeedback}
      />
    </div>
  );
}
