"use client";

import { useEffect } from "react";
import {
  Background,
  Controls,
  Edge,
  Handle,
  MiniMap,
  Node,
  NodeProps,
  Position,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { buildReactFlowElements, ClaimNodeData } from "@/lib/layout";
import { PaperGraphResponse } from "@/lib/types";

function ClaimNodeCard({ data }: NodeProps<Node<ClaimNodeData>>) {
  const { claim } = data;

  const borderClass = claim.is_gap_terminal
    ? "border-rose-400 bg-rose-50"
    : claim.is_contribution
      ? "border-blue-500 bg-blue-50/70"
      : claim.hop_depth === 0
        ? "border-slate-300 bg-white"
        : "border-slate-300 bg-slate-50";

  return (
    <div
      className={`w-[280px] rounded-xl border-2 p-3 shadow-sm transition-shadow hover:shadow-md ${borderClass}`}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#94a3b8" }}
      />
      <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
        <span>
          {claim.is_gap_terminal
            ? "Terminal Gap"
            : claim.hop_depth === 0
              ? claim.is_contribution
                ? "Top Contribution"
                : "Manuscript Claim"
              : `Hop ${claim.hop_depth} Source`}
        </span>
        <span className="max-w-[130px] truncate">{claim.section}</span>
      </div>
      <p className="line-clamp-3 text-xs leading-relaxed font-medium text-slate-800">
        {claim.text}
      </p>
      {claim.hop_depth > 0 && !claim.is_gap_terminal && (
        <p className="mt-1.5 truncate text-[10px] text-slate-500">
          {claim.paper_title}
        </p>
      )}
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#94a3b8" }}
      />
    </div>
  );
}

const nodeTypes = {
  claimNode: ClaimNodeCard,
};

interface Props {
  graph: PaperGraphResponse;
  selectedEdgeId: string | null;
  onSelectEdge: (edgeId: string) => void;
}

export default function ClaimGraph({
  graph,
  selectedEdgeId,
  onSelectEdge,
}: Props) {
  const initial = buildReactFlowElements(graph, selectedEdgeId);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<ClaimNodeData>>(
    initial.nodes
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(initial.edges);

  useEffect(() => {
    const updated = buildReactFlowElements(graph, selectedEdgeId);
    setNodes(updated.nodes);
    setEdges(updated.edges);
  }, [graph, selectedEdgeId, setNodes, setEdges]);

  return (
    <div className="h-[580px] w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onEdgeClick={(_event, edge) => onSelectEdge(edge.id)}
        fitView
        fitViewOptions={{ padding: 0.2 }}
      >
        <Background gap={20} size={1} color="#e2e8f0" />
        <Controls />
        <MiniMap zoomable pannable />
      </ReactFlow>
    </div>
  );
}
