import { useState, useRef, useEffect, useCallback } from "react";
import { useGetBrainGraph, useGetBrainSuggestions } from "@workspace/api-client-react";
import { Link } from "wouter";
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
  type SimulationNodeDatum,
  type SimulationLinkDatum,
} from "d3-force";
import { Sparkles, X, Users, Wrench, GitBranch, FileText, Folder, ZoomIn, ZoomOut, Maximize2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";

interface GraphNode extends SimulationNodeDatum {
  id: string;
  label: string;
  type: string;
  group: string;
  metadata?: Record<string, unknown>;
}

interface GraphEdge extends SimulationLinkDatum<GraphNode> {
  id: string;
  label?: string;
  active: boolean;
  strength?: number;
}

interface SelectedNode {
  id: string;
  label: string;
  type: string;
  group: string;
  metadata?: Record<string, unknown>;
  connections: string[];
}

// Node visual config — bigger so they're easy to tap
const NODE_CONFIG: Record<string, { color: string; bg: string; radius: number; borderColor: string }> = {
  tool:     { color: "#7C5CFF", bg: "#7C5CFF22", radius: 20, borderColor: "#7C5CFF" },
  team:     { color: "#3B82F6", bg: "#3B82F622", radius: 16, borderColor: "#3B82F6" },
  person:   { color: "#10B981", bg: "#10B98122", radius: 13, borderColor: "#10B981" },
  workflow: { color: "#F59E0B", bg: "#F59E0B22", radius: 14, borderColor: "#F59E0B" },
  document: { color: "#EC4899", bg: "#EC489922", radius: 13, borderColor: "#EC4899" },
  project:  { color: "#06B6D4", bg: "#06B6D422", radius: 14, borderColor: "#06B6D4" },
};

const TYPE_LABELS: Record<string, string> = {
  tool: "Tool", team: "Team", person: "Person",
  workflow: "Workflow", document: "Document", project: "Project",
};

const TYPE_ICONS: Record<string, React.ReactNode> = {
  tool:     <Wrench className="w-3.5 h-3.5" />,
  team:     <Users className="w-3.5 h-3.5" />,
  person:   <Users className="w-3.5 h-3.5" />,
  workflow: <GitBranch className="w-3.5 h-3.5" />,
  document: <FileText className="w-3.5 h-3.5" />,
  project:  <Folder className="w-3.5 h-3.5" />,
};

// Draw initials inside a node on canvas
function getInitials(label: string): string {
  const words = label.split(" ");
  if (words.length === 1) return label.slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export default function Brain() {
  const { data: graphData, isLoading } = useGetBrainGraph();
  const { data: suggestions } = useGetBrainSuggestions();

  const [search, setSearch] = useState("");
  const [selectedNode, setSelectedNode] = useState<SelectedNode | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<GraphNode[]>([]);
  const edgesRef = useRef<GraphEdge[]>([]);
  const simRef = useRef<ReturnType<typeof forceSimulation<GraphNode>> | null>(null);
  const animFrameRef = useRef<number>(0);
  const particleRef = useRef(0);

  // Drag state — use refs so canvas callbacks don't get stale closures
  const dragRef = useRef({ active: false, startX: 0, startY: 0, moved: false, offsetX: 0, offsetY: 0 });

  const zoomRef = useRef(zoom);
  const offsetRef = useRef(offset);
  const hoveredRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string | null>(null);

  useEffect(() => { zoomRef.current = zoom; }, [zoom]);
  useEffect(() => { offsetRef.current = offset; }, [offset]);
  useEffect(() => { hoveredRef.current = hoveredNodeId; }, [hoveredNodeId]);

  const getNodeAt = useCallback((clientX: number, clientY: number): GraphNode | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = (clientX - rect.left - canvas.width / 2 - offsetRef.current.x) / zoomRef.current;
    const my = (clientY - rect.top - canvas.height / 2 - offsetRef.current.y) / zoomRef.current;
    // Find closest node within hit radius
    let best: GraphNode | null = null;
    let bestDist = Infinity;
    for (const n of nodesRef.current) {
      if (n.x == null || n.y == null) continue;
      const dx = n.x - mx, dy = n.y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const cfg = NODE_CONFIG[n.type] || NODE_CONFIG.tool;
      // Generous hit area: visual radius + 8px padding
      if (dist < cfg.radius + 8 && dist < bestDist) {
        best = n;
        bestDist = dist;
      }
    }
    return best;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Dark background
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    const gridSize = 60;
    for (let x = 0; x < w; x += gridSize) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += gridSize) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    ctx.save();
    ctx.translate(w / 2 + offsetRef.current.x, h / 2 + offsetRef.current.y);
    ctx.scale(zoomRef.current, zoomRef.current);

    const nodes = nodesRef.current;
    const edges = edgesRef.current;
    const hovered = hoveredRef.current;
    const selectedId = selectedIdRef.current;

    // Neighbor highlight sets
    const neighborIds = new Set<string>();
    const focusId = selectedId || hovered;
    if (focusId) {
      edges.forEach((e) => {
        const src = typeof e.source === "object" ? (e.source as GraphNode).id : e.source as string;
        const tgt = typeof e.target === "object" ? (e.target as GraphNode).id : e.target as string;
        if (src === focusId) neighborIds.add(tgt);
        if (tgt === focusId) neighborIds.add(src);
      });
    }

    particleRef.current = (particleRef.current + 0.004) % 1;

    // ─── Edges ───────────────────────────────────────────────
    edges.forEach((e) => {
      const src = typeof e.source === "object" ? e.source as GraphNode : nodes.find((n) => n.id === e.source);
      const tgt = typeof e.target === "object" ? e.target as GraphNode : nodes.find((n) => n.id === e.target);
      if (!src || !tgt || src.x == null || tgt.x == null) return;

      const isConnected = focusId
        ? (src.id === focusId || tgt.id === focusId)
        : true;

      const alpha = focusId ? (isConnected ? 0.65 : 0.04) : (e.active ? 0.35 : 0.12);

      ctx.beginPath();
      ctx.moveTo(src.x!, src.y!);
      ctx.lineTo(tgt.x!, tgt.y!);
      ctx.strokeStyle = e.active
        ? `rgba(124, 92, 255, ${alpha})`
        : `rgba(100, 110, 135, ${alpha})`;
      ctx.lineWidth = (isConnected && e.active) ? 2 : 1;
      ctx.stroke();

      // Edge label on connected active edges
      if (isConnected && e.label && e.active && alpha > 0.3) {
        const mx2 = (src.x! + tgt.x!) / 2;
        const my2 = (src.y! + tgt.y!) / 2;
        ctx.font = "8px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillStyle = `rgba(180,180,200,${alpha * 0.8})`;
        ctx.fillText(e.label, mx2, my2 - 4);
      }

      // Moving particle on active connected edges
      if (e.active && isConnected && alpha > 0.3) {
        const t = particleRef.current;
        const px = src.x! + (tgt.x! - src.x!) * t;
        const py = src.y! + (tgt.y! - src.y!) * t;
        ctx.beginPath();
        ctx.arc(px, py, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(124, 92, 255, 0.95)";
        ctx.shadowColor = "#7C5CFF";
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

    // ─── Nodes ───────────────────────────────────────────────
    nodes.forEach((node) => {
      if (node.x == null || node.y == null) return;
      const cfg = NODE_CONFIG[node.type] || NODE_CONFIG.tool;
      const isHovered = node.id === hovered;
      const isSelected = node.id === selectedId;
      const isNeighbor = neighborIds.has(node.id);
      const isFocused = isHovered || isSelected;
      const isDimmed = focusId ? (!isFocused && !isNeighbor) : false;

      const alpha = isDimmed ? 0.18 : 1;
      const r = cfg.radius;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Outer glow ring for selected
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(node.x!, node.y!, r + 7, 0, Math.PI * 2);
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = alpha * 0.4;
        ctx.stroke();
        ctx.globalAlpha = alpha;
      }

      // Node fill circle
      ctx.shadowColor = isFocused ? cfg.color : "transparent";
      ctx.shadowBlur = isFocused ? 18 : 0;

      ctx.beginPath();
      ctx.arc(node.x!, node.y!, r, 0, Math.PI * 2);
      ctx.fillStyle = isFocused ? cfg.color + "55" : cfg.bg;
      ctx.fill();

      // Border
      ctx.beginPath();
      ctx.arc(node.x!, node.y!, r, 0, Math.PI * 2);
      ctx.strokeStyle = isFocused ? cfg.color : cfg.color + "99";
      ctx.lineWidth = isFocused ? 2.5 : 1.5;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Initials text inside node
      const initials = getInitials(node.label);
      ctx.font = `bold ${Math.max(8, r * 0.6)}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isFocused ? "#fff" : cfg.color;
      ctx.globalAlpha = alpha * (isFocused ? 1 : 0.9);
      ctx.fillText(initials, node.x!, node.y!);

      // Label below node — always visible
      ctx.font = `${isFocused ? "bold " : ""}${Math.max(9, 11 / zoomRef.current)}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = isFocused ? "#E8ECF4" : "rgba(200,210,230,0.85)";
      ctx.shadowColor = "rgba(0,0,0,0.9)";
      ctx.shadowBlur = 5;
      ctx.globalAlpha = alpha;
      ctx.fillText(node.label, node.x!, node.y! + r + 4);
      ctx.shadowBlur = 0;

      ctx.restore();
    });

    ctx.restore();
  }, []);

  // Resize canvas
  useEffect(() => {
    const el = containerRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const resize = () => {
      canvas.width = el.clientWidth;
      canvas.height = el.clientHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Build simulation when data changes
  useEffect(() => {
    if (!graphData) return;

    const filteredNodes: GraphNode[] = (graphData.nodes as GraphNode[]).filter((n) =>
      search === "" || n.label.toLowerCase().includes(search.toLowerCase())
    );
    const filteredIds = new Set(filteredNodes.map((n) => n.id));
    const filteredEdges: GraphEdge[] = (graphData.edges as GraphEdge[])
      .filter((e) => {
        const src = typeof e.source === "object" ? (e.source as GraphNode).id : e.source as string;
        const tgt = typeof e.target === "object" ? (e.target as GraphNode).id : e.target as string;
        return filteredIds.has(src) && filteredIds.has(tgt);
      })
      .map((e) => ({ ...e }));

    const nodes: GraphNode[] = filteredNodes.map((n) => ({ ...n }));

    if (simRef.current) simRef.current.stop();
    cancelAnimationFrame(animFrameRef.current);

    const sim = forceSimulation<GraphNode>(nodes)
      .force("link", forceLink<GraphNode, GraphEdge>(filteredEdges).id((d) => d.id).distance(100).strength(0.4))
      .force("charge", forceManyBody().strength(-350))
      .force("center", forceCenter(0, 0))
      .force("collide", forceCollide<GraphNode>((d) => {
        const cfg = NODE_CONFIG[d.type] || NODE_CONFIG.tool;
        return cfg.radius + 18;
      }))
      .alphaDecay(0.015);

    simRef.current = sim;
    nodesRef.current = nodes;
    edgesRef.current = filteredEdges;

    const tick = () => {
      draw();
      animFrameRef.current = requestAnimationFrame(tick);
    };
    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      sim.stop();
    };
  }, [graphData, search, draw]);

  // Canvas mouse handlers
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (d.active) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) d.moved = true;
      const newOffset = { x: d.offsetX + dx, y: d.offsetY + dy };
      offsetRef.current = newOffset;
      setOffset(newOffset);
      return;
    }
    const node = getNodeAt(e.clientX, e.clientY);
    const id = node?.id ?? null;
    if (id !== hoveredRef.current) {
      hoveredRef.current = id;
      setHoveredNodeId(id);
    }
    if (canvasRef.current) {
      canvasRef.current.style.cursor = node ? "pointer" : "grab";
    }
  }, [getNodeAt]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      offsetX: offsetRef.current.x,
      offsetY: offsetRef.current.y,
    };
    if (canvasRef.current) canvasRef.current.style.cursor = "grabbing";
  }, []);

  const handleMouseUp = useCallback(() => {
    dragRef.current.active = false;
    if (canvasRef.current) canvasRef.current.style.cursor = "grab";
  }, []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    // Only register as a click if the mouse barely moved (not a pan)
    if (dragRef.current.moved) return;

    const node = getNodeAt(e.clientX, e.clientY);
    if (!node) {
      selectedIdRef.current = null;
      setSelectedNode(null);
      return;
    }

    // Build connection list
    const connections = edgesRef.current
      .map((edge) => {
        const src = typeof edge.source === "object" ? (edge.source as GraphNode).id : edge.source as string;
        const tgt = typeof edge.target === "object" ? (edge.target as GraphNode).id : edge.target as string;
        if (src === node.id) return tgt;
        if (tgt === node.id) return src;
        return null;
      })
      .filter(Boolean) as string[];

    const connectedLabels = [...new Set(connections)].map(
      (id) => nodesRef.current.find((n) => n.id === id)?.label ?? id
    );

    selectedIdRef.current = node.id;
    setSelectedNode({
      id: node.id,
      label: node.label,
      type: node.type,
      group: node.group,
      metadata: node.metadata,
      connections: connectedLabels,
    });
  }, [getNodeAt]);

  const handleWheel = useCallback((e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const newZoom = Math.min(3, Math.max(0.3, zoomRef.current * (e.deltaY > 0 ? 0.9 : 1.1)));
    zoomRef.current = newZoom;
    setZoom(newZoom);
  }, []);

  const resetView = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    zoomRef.current = 1;
    offsetRef.current = { x: 0, y: 0 };
  };

  const closePanel = () => {
    selectedIdRef.current = null;
    setSelectedNode(null);
  };

  return (
    <div className="flex h-full bg-[#070b14] relative overflow-hidden">
      {/* Canvas container */}
      <div ref={containerRef} className="flex-1 relative">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <div className="text-center space-y-3">
              <div className="w-12 h-12 rounded-full border-2 border-primary/30 border-t-primary animate-spin mx-auto" />
              <p className="text-sm text-muted-foreground">Loading company brain...</p>
            </div>
          </div>
        )}

        <canvas
          ref={canvasRef}
          className="absolute inset-0"
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onClick={handleClick}
          onWheel={handleWheel}
        />

        {/* Top bar overlay */}
        <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-4 pointer-events-none z-10">
          {/* Left: title + search */}
          <div className="pointer-events-auto bg-background/80 backdrop-blur-xl border border-border/50 rounded-xl p-4 shadow-xl w-72 space-y-3">
            <div>
              <h1 className="text-base font-bold font-display text-foreground">Company Brain</h1>
              <p className="text-[11px] text-muted-foreground">Click any node to explore it</p>
            </div>
            <div className="relative">
              <Input
                placeholder="Search tools, teams, people..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 text-sm bg-background/70 border-border/50 pr-8"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {/* Legend */}
            <div className="grid grid-cols-2 gap-1">
              {Object.entries(NODE_CONFIG).map(([type, cfg]) => (
                <div key={type} className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                  <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: cfg.color, opacity: 0.8 }} />
                  {TYPE_LABELS[type]}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Scout suggestions */}
          {suggestions && suggestions.length > 0 && (
            <div className="pointer-events-auto bg-background/80 backdrop-blur-xl border border-accent/25 rounded-xl p-4 shadow-xl w-64 space-y-2">
              <div className="flex items-center gap-1.5 mb-1">
                <Sparkles className="w-3.5 h-3.5 text-accent" />
                <p className="text-xs font-semibold text-accent">Stack Gaps</p>
              </div>
              {suggestions.slice(0, 3).map((p) => (
                <Link key={p.id} href={`/product/${p.slug}`}>
                  <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-accent/10 border border-transparent hover:border-accent/20 transition-colors cursor-pointer">
                    <div className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary shrink-0">
                      {p.name[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{p.name}</p>
                      <p className="text-[9px] text-muted-foreground truncate">{p.whyForYouBadge || p.category}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Zoom controls */}
        <div className="absolute bottom-4 right-4 z-10 flex flex-col gap-1.5">
          <Button variant="outline" size="icon" className="w-8 h-8 bg-background/80 backdrop-blur-md border-border/50 text-foreground hover:bg-muted" onClick={() => { const z = Math.min(3, zoomRef.current * 1.25); zoomRef.current = z; setZoom(z); }}>
            <ZoomIn className="w-3.5 h-3.5" />
          </Button>
          <Button variant="outline" size="icon" className="w-8 h-8 bg-background/80 backdrop-blur-md border-border/50 text-foreground hover:bg-muted" onClick={() => { const z = Math.max(0.3, zoomRef.current * 0.8); zoomRef.current = z; setZoom(z); }}>
            <ZoomOut className="w-3.5 h-3.5" />
          </Button>
          <Button variant="outline" size="icon" className="w-8 h-8 bg-background/80 backdrop-blur-md border-border/50 text-foreground hover:bg-muted" onClick={resetView}>
            <Maximize2 className="w-3.5 h-3.5" />
          </Button>
        </div>

        {/* Bottom hint */}
        {!selectedNode && (
          <div className="absolute bottom-4 left-4 z-10">
            <p className="text-[11px] text-muted-foreground/60 font-mono">
              {nodesRef.current.length} nodes · scroll to zoom · drag to pan
            </p>
          </div>
        )}
      </div>

      {/* ─── Node Detail Side Panel ─────────────────────────── */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ x: 340, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 340, opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="w-80 bg-background/95 backdrop-blur-xl border-l border-border/60 flex flex-col z-20 shadow-2xl"
          >
            {/* Panel header */}
            <div className="flex items-start justify-between p-5 border-b border-border/50">
              <div className="flex items-center gap-3">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-sm font-bold"
                  style={{
                    backgroundColor: (NODE_CONFIG[selectedNode.type] || NODE_CONFIG.tool).color + "22",
                    color: (NODE_CONFIG[selectedNode.type] || NODE_CONFIG.tool).color,
                    border: `1.5px solid ${(NODE_CONFIG[selectedNode.type] || NODE_CONFIG.tool).color}55`,
                  }}
                >
                  {getInitials(selectedNode.label)}
                </div>
                <div>
                  <h2 className="font-bold text-foreground font-display leading-tight">{selectedNode.label}</h2>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span style={{ color: (NODE_CONFIG[selectedNode.type] || NODE_CONFIG.tool).color }}>
                      {TYPE_ICONS[selectedNode.type]}
                    </span>
                    <span className="text-xs text-muted-foreground capitalize">{TYPE_LABELS[selectedNode.type]}</span>
                    <span className="text-muted-foreground/40">·</span>
                    <span className="text-xs text-muted-foreground capitalize">{selectedNode.group}</span>
                  </div>
                </div>
              </div>
              <button onClick={closePanel} className="text-muted-foreground hover:text-foreground transition-colors mt-0.5">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Metadata fields */}
              {selectedNode.metadata && Object.keys(selectedNode.metadata).length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Details</p>
                  <div className="bg-card/50 border border-border/50 rounded-xl overflow-hidden">
                    {Object.entries(selectedNode.metadata).map(([key, val], i, arr) => {
                      if (Array.isArray(val)) return null;
                      const formatted = String(val);
                      return (
                        <div key={key} className={`flex items-center justify-between px-4 py-2.5 text-sm ${i < arr.length - 1 ? "border-b border-border/30" : ""}`}>
                          <span className="text-muted-foreground capitalize">{key.replace(/_/g, " ")}</span>
                          <span className="font-medium text-foreground text-right ml-4 truncate max-w-[140px]">{formatted}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Connections */}
              {selectedNode.connections.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Connected to ({selectedNode.connections.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.connections.map((label) => {
                      const node = nodesRef.current.find((n) => n.label === label);
                      const cfg = NODE_CONFIG[node?.type || "tool"] || NODE_CONFIG.tool;
                      return (
                        <button
                          key={label}
                          onClick={() => {
                            if (!node) return;
                            const connIds = edgesRef.current.map((edge) => {
                              const src = typeof edge.source === "object" ? (edge.source as GraphNode).id : edge.source as string;
                              const tgt = typeof edge.target === "object" ? (edge.target as GraphNode).id : edge.target as string;
                              if (src === node.id) return tgt;
                              if (tgt === node.id) return src;
                              return null;
                            }).filter(Boolean) as string[];
                            const connLabels = [...new Set(connIds)].map((id) => nodesRef.current.find((n) => n.id === id)?.label ?? id);
                            selectedIdRef.current = node.id;
                            setSelectedNode({ id: node.id, label: node.label, type: node.type, group: node.group, metadata: node.metadata, connections: connLabels });
                          }}
                          className="text-xs px-2.5 py-1 rounded-full border transition-colors hover:opacity-80"
                          style={{
                            color: cfg.color,
                            borderColor: cfg.color + "44",
                            backgroundColor: cfg.color + "11",
                          }}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Go to detail page if it's a tool */}
              {selectedNode.type === "tool" && (
                <div className="space-y-2">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Actions</p>
                  <div className="space-y-2">
                    <Link href={`/product/${selectedNode.label.toLowerCase().replace(/\s+/g, "-")}`}>
                      <Button variant="outline" className="w-full justify-start gap-2 h-9 text-sm" onClick={closePanel}>
                        <Info className="w-3.5 h-3.5" />
                        View in Marketplace
                      </Button>
                    </Link>
                    <Link href={`/learn?tool=${selectedNode.label}`}>
                      <Button variant="outline" className="w-full justify-start gap-2 h-9 text-sm" onClick={closePanel}>
                        <GitBranch className="w-3.5 h-3.5" />
                        Find Learning Modules
                      </Button>
                    </Link>
                  </div>
                </div>
              )}

              {/* Tip */}
              <div className="bg-primary/5 border border-primary/15 rounded-xl p-3 flex gap-2">
                <Sparkles className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Click any connection pill above to jump to that node in the graph.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
