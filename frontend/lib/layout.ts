import { Edge, MarkerType, Node } from "@xyflow/react";
import { ClaimNode, PaperGraphResponse, Verdict } from "@/lib/types";

export interface ClaimNodeData extends Record<string, unknown> {
  claim: ClaimNode;
}

export const VERDICT_STYLE: Record<
  Verdict,
  { color: string; label: string; badgeClass: string; severity: number }
> = {
  gap: {
    color: "#e11d48",
    label: "Gap",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    severity: 1,
  },
  unsupported: {
    color: "#dc2626",
    label: "Unsupported",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
    severity: 2,
  },
  circular: {
    color: "#9333ea",
    label: "Circular",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
    severity: 3,
  },
  partially_supported: {
    color: "#d97706",
    label: "Partially Supported",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    severity: 4,
  },
  supported: {
    color: "#16a34a",
    label: "Supported",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    severity: 5,
  },
  not_a_support_claim: {
    color: "#64748b",
    label: "Background",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    severity: 6,
  },
};

export function buildReactFlowElements(
  graph: PaperGraphResponse,
  selectedEdgeId: string | null
): { nodes: Node<ClaimNodeData>[]; edges: Edge[] } {
  const columns = new Map<number, ClaimNode[]>();
  for (const node of graph.nodes) {
    const col = columns.get(node.hop_depth) ?? [];
    col.push(node);
    columns.set(node.hop_depth, col);
  }

  const COLUMN_GAP = 370;
  const ROW_GAP = 165;

  const rfNodes: Node<ClaimNodeData>[] = [];
  for (const [depth, colNodes] of columns.entries()) {
    colNodes.forEach((claim, rowIndex) => {
      rfNodes.push({
        id: claim.id,
        type: "claimNode",
        position: {
          x: depth * COLUMN_GAP + 20,
          y: rowIndex * ROW_GAP + 20,
        },
        data: { claim },
      });
    });
  }

  const rfEdges: Edge[] = graph.edges.map((edge) => {
    const styleInfo = VERDICT_STYLE[edge.verdict];
    const isSelected = edge.id === selectedEdgeId;
    const isDashed = edge.verdict === "circular" || edge.verdict === "gap";

    return {
      id: edge.id,
      source: edge.source_node_id,
      target: edge.target_node_id,
      type: edge.verdict === "circular" ? "smoothstep" : "default",
      animated: edge.verdict === "circular" || isSelected,
      label: edge.quantitative_mismatch
        ? `${styleInfo.label} • Qty Diff`
        : styleInfo.label,
      labelStyle: {
        fill: styleInfo.color,
        fontWeight: 600,
        fontSize: 11,
      },
      labelBgStyle: {
        fill: "#ffffff",
        fillOpacity: 0.92,
      },
      style: {
        stroke: styleInfo.color,
        strokeWidth: isSelected ? 3.5 : 2,
        strokeDasharray: isDashed ? "6 4" : undefined,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: styleInfo.color,
      },
    };
  });

  return { nodes: rfNodes, edges: rfEdges };
}
