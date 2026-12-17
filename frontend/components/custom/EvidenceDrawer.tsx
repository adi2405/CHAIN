"use client";

import { useEffect, useState } from "react";
import { VERDICT_STYLE } from "@/lib/layout";
import { CitationEdge, ClaimNode, ReviewerAction } from "@/lib/types";
import {
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  ShieldCheck,
  X,
} from "lucide-react";

interface Props {
  edge: CitationEdge | null;
  sourceNode: ClaimNode | null;
  onClose: () => void;
  onSubmitFeedback: (
    edgeId: string,
    action: ReviewerAction,
    note: string
  ) => Promise<void>;
}

function HighlightedPassage({
  passage,
  span,
}: {
  passage: string;
  span: string | null;
}) {
  if (!span) return <p className="text-sm text-slate-700">{passage}</p>;

  const lowerPassage = passage.toLowerCase();
  const lowerSpan = span.toLowerCase();
  const idx = lowerPassage.indexOf(lowerSpan);

  if (idx === -1) {
    return <p className="text-sm text-slate-700">{passage}</p>;
  }

  const before = passage.slice(0, idx);
  const match = passage.slice(idx, idx + span.length);
  const after = passage.slice(idx + span.length);

  return (
    <p className="text-sm leading-relaxed text-slate-700">
      {before}
      <mark className="rounded bg-yellow-200 px-1 py-0.5 font-medium text-slate-900">
        {match}
      </mark>
      {after}
    </p>
  );
}

export default function EvidenceDrawer({
  edge,
  sourceNode,
  onClose,
  onSubmitFeedback,
}: Props) {
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNote(edge?.reviewer_note ?? "");
  }, [edge]);

  if (!edge) return null;

  const styleInfo = VERDICT_STYLE[edge.verdict];

  async function handleAction(action: ReviewerAction) {
    if (!edge) return;
    setSaving(true);
    try {
      await onSubmitFeedback(edge.id, action, note);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styleInfo.badgeClass}`}
          >
            {styleInfo.label}
          </span>
          <span className="text-xs text-slate-500">
            Confidence: {(edge.confidence * 100).toFixed(0)}% • Termination:{" "}
            <strong className="text-slate-700 capitalize">
              {edge.termination}
            </strong>
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close inspector"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        <div>
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Claim ({sourceNode?.section ?? "Manuscript"})
          </h3>
          <p className="mt-1.5 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-900">
            {sourceNode?.text ?? "Claim text unavailable"}
          </p>
        </div>

        {edge.quantitative_mismatch && edge.quantitative_note && (
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <p className="font-semibold">Quantitative Check Flagged</p>
              <p className="mt-0.5 text-xs">{edge.quantitative_note}</p>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Cited Source Evidence
            </h3>
            {edge.retrieved_passage && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium ${
                  edge.span_verified ? "text-emerald-700" : "text-red-700"
                }`}
              >
                {edge.span_verified ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" /> Verbatim Span
                    Matched
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-3.5 w-3.5" /> Span Match Failed
                  </>
                )}
              </span>
            )}
          </div>

          {edge.target_paper_title ? (
            <div className="mt-1.5 rounded-lg border border-slate-200 bg-white p-3.5">
              <p className="mb-2 text-xs font-semibold text-slate-700">
                {edge.citation_marker} {edge.target_paper_title}
                {edge.target_paper_id && (
                  <span className="ml-1.5 font-normal text-slate-400">
                    ({edge.target_paper_id})
                  </span>
                )}
              </p>
              {edge.retrieved_passage ? (
                <HighlightedPassage
                  passage={edge.retrieved_passage}
                  span={edge.verbatim_span}
                />
              ) : (
                <p className="text-xs text-slate-500 italic">
                  Source passage could not be retrieved.
                </p>
              )}
            </div>
          ) : (
            <div className="mt-1.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
              No citation or internal empirical support is linked to this claim.
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Reviewer Decision
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 capitalize">
              <CheckCircle2 className="h-3.5 w-3.5" /> Current:{" "}
              {edge.reviewer_action}
            </span>
          </div>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Optional reviewer note (logged for adjudication and pilot evaluation)..."
            className="mt-2 w-full rounded-lg border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none"
          />

          <div className="mt-3 grid grid-cols-3 gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleAction("confirm")}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              Confirm Flag
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleAction("dismiss")}
              className="rounded-lg bg-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-300 disabled:opacity-50"
            >
              Dismiss
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleAction("escalate")}
              className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
            >
              Escalate
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
