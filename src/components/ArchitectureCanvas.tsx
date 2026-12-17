import { useEffect, useMemo } from 'react';
import {
  Background,
  BaseEdge,
  Controls,
  Edge,
  EdgeLabelRenderer,
  EdgeProps,
  getSmoothStepPath,
  Handle,
  Node,
  NodeProps,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArchEdgeSpec, ArchNodeSpec } from '@/src/types/curriculum';

interface CustomNodeData extends Record<string, unknown> {
  label: string;
  sublabel: string;
  category: ArchNodeSpec['category'];
  tooltip: string;
  isActive: boolean;
}

function TechNode({ data }: NodeProps<Node<CustomNodeData>>) {
  const categoryColors: Record<ArchNodeSpec['category'], string> = {
    source: 'border-sky-200 bg-sky-50 text-sky-700',
    process: 'border-blue-200 bg-blue-50 text-blue-700',
    data: 'border-violet-200 bg-violet-50 text-violet-700',
    service: 'border-amber-200 bg-amber-50 text-amber-700',
    output: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  };

  return (
    <div
      title={data.tooltip}
      className={`group relative min-w-[165px] max-w-[205px] cursor-pointer rounded-xl border px-3.5 py-2.5 transition-[transform,opacity,border-color,box-shadow] duration-200 ${
        data.isActive
          ? 'scale-[1.03] border-blue-600 bg-white shadow-[0_12px_28px_rgba(37,99,235,0.18)] ring-2 ring-blue-500/25'
          : 'border-slate-200 bg-white/95 opacity-90 shadow-sm hover:border-blue-300 hover:opacity-100'
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !border-0 !bg-blue-600" />
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-block rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider ${
            categoryColors[data.category]
          }`}
        >
          {data.category}
        </span>
        {data.isActive && (
          <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-blue-600">
            ACTIVE
          </span>
        )}
      </div>
      <div className="mt-1.5 font-display text-xs font-bold text-slate-900">
        {data.label}
      </div>
      <div className="mt-0.5 font-mono text-[11px] text-slate-600">
        {data.sublabel}
      </div>

      {/* Hover Tooltip */}
      <div className="pointer-events-none absolute -top-9 left-1/2 z-20 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] text-slate-800 shadow-lg group-hover:block">
        {data.tooltip}
      </div>
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-0 !bg-violet-600" />
    </div>
  );
}

interface PacketEdgeData extends Record<string, unknown> {
  label?: string;
  isActive?: boolean;
}

function AnimatedPacketEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps<Edge<PacketEdgeData>>) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 12,
  });

  const isActive = Boolean(data?.isActive);

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: isActive ? '#2563EB' : '#94A3B8',
          strokeWidth: isActive ? 2.5 : 1.5,
          opacity: isActive ? 1 : 0.55,
          transition: 'stroke 180ms ease, opacity 180ms ease',
        }}
      />
      {isActive && (
        <circle r="4.5" fill="#7C3AED" className="rf-edge-packet">
          <animateMotion dur="1.4s" repeatCount="indefinite" path={edgePath} />
        </circle>
      )}
      {data?.label && (
        <EdgeLabelRenderer>
          <div
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            }}
            className={`pointer-events-none absolute rounded border px-1.5 py-0.5 font-mono text-[10px] shadow-xs transition-colors duration-200 ${
              isActive
                ? 'border-blue-300 bg-blue-50 font-semibold text-blue-700'
                : 'border-slate-200 bg-white text-slate-600'
            }`}
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const nodeTypes = { techNode: TechNode };
const edgeTypes = { packetEdge: AnimatedPacketEdge };

interface ArchitectureCanvasInnerProps {
  title: string;
  nodes: ArchNodeSpec[];
  edges: ArchEdgeSpec[];
  activeNodeIds: string[];
  activeEdgeIds: string[];
  onSelectNode?: (nodeId: string) => void;
}

function ArchitectureCanvasInner({
  title,
  nodes,
  edges,
  activeNodeIds,
  activeEdgeIds,
  onSelectNode,
}: ArchitectureCanvasInnerProps) {
  const { fitView } = useReactFlow();

  const rfNodes = useMemo<Node<CustomNodeData>[]>(
    () =>
      nodes.map((n) => ({
        id: n.id,
        type: 'techNode',
        position: { x: n.x, y: n.y },
        data: {
          label: n.label,
          sublabel: n.sublabel,
          category: n.category,
          tooltip: n.tooltip,
          isActive: activeNodeIds.includes(n.id),
        },
      })),
    [nodes, activeNodeIds]
  );

  const rfEdges = useMemo<Edge<PacketEdgeData>[]>(
    () =>
      edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        type: 'packetEdge',
        data: {
          label: e.label,
          isActive: activeEdgeIds.includes(e.id),
        },
      })),
    [edges, activeEdgeIds]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      fitView({ padding: 0.22, duration: 260 });
    }, 50);
    return () => clearTimeout(t);
  }, [nodes, fitView]);

  return (
    <div className="gemini-card relative h-full min-h-[340px] w-full overflow-hidden rounded-2xl">
      {/* Canvas Title Header */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 z-10 flex items-center justify-between gap-2">
        <div className="pointer-events-auto rounded-lg border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-xs backdrop-blur">
          {title}
        </div>
        <div className="hidden rounded-lg border border-slate-200 bg-white/90 px-2.5 py-1 font-mono text-[10px] text-slate-600 shadow-xs backdrop-blur sm:block">
          Click any block to jump to its step · Timeline below to animate
        </div>
      </div>

      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        minZoom={0.45}
        maxZoom={1.75}
        nodesDraggable={false}
        nodesConnectable={false}
        onNodeClick={(_, node) => onSelectNode?.(node.id)}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#CBD5E1" gap={24} size={1} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}

export function ArchitectureCanvas(props: ArchitectureCanvasInnerProps) {
  return (
    <ReactFlowProvider>
      <ArchitectureCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
