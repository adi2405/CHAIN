"use client";

import { useState } from "react";
import { VERDICT_STYLE } from "@/lib/layout";
import { CitationEdge, ClaimNode } from "@/lib/types";
import { Check, Flag, Scale } from "lucide-react";

interface Props {
  nodes: ClaimNode[];
  edges: CitationEdge[];
  selectedEdgeId: string | null;
  onSelectEdge: (edgeId: string) => void;
}

export default function FlagList({
  nodes,
  edges,
  selectedEdgeId,
  onSelectEdge,
}: Props) {
  const [onlyFlagged, setOnlyFlagged] = useState(false);

  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const sortedEdges = [...edges]
    .filter((edge) => (!onlyFlagged ? true : edge.verdict !== "supported"))
    .sort(
      (a, b) =>
        VERDICT_STYLE[a.verdict].severity - VERDICT_STYLE[b.verdict].severity
    );

  return (
    <aside className="flex h-[580px] flex-col rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <Flag className="h-4 w-4 text-slate-700" />
          <h2 className="text-sm font-semibold text-slate-900">
            Verification Links ({sortedEdges.length})
          </h2>
        </div>
        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-600">
          <input
            type="checkbox"
            checked={onlyFlagged}
            onChange={(e) => setOnlyFlagged(e.target.checked)}
            className="rounded border-slate-300"
          />
          Flags only
        </label>
      </div>

      <div className="flex-1 divide-y divide-slate-100 overflow-y-auto">
        {sortedEdges.map((edge) => {
          const styleInfo = VERDICT_STYLE[edge.verdict];
          const sourceNode = nodeMap.get(edge.source_node_id);
          const isSelected = edge.id === selectedEdgeId;

          return (
            <button
              key={edge.id}
              type="button"
              onClick={() => onSelectEdge(edge.id)}
              className={`w-full px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                isSelected ? "bg-blue-50/70" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${styleInfo.badgeClass}`}
                >
                  {styleInfo.label}
                </span>
                <div className="flex items-center gap-1.5">
                  {edge.quantitative_mismatch && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                      <Scale className="h-3 w-3" /> Qty
                    </span>
                  )}
                  {edge.reviewer_action !== "pending" && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-white capitalize">
                      <Check className="h-3 w-3" /> {edge.reviewer_action}
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-1.5 line-clamp-2 text-xs font-medium text-slate-800">
                {sourceNode?.text ?? "Claim text unavailable"}
              </p>
              <p className="mt-1 truncate text-[11px] text-slate-500">
                {edge.target_paper_title
                  ? `→ ${edge.citation_marker ?? ""} ${edge.target_paper_title}`
                  : "→ No cited source attached"}
              </p>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
