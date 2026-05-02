import { useState, useRef, useEffect, useCallback } from "react";
import { useGetBrainGraph, useGetBrainSuggestions } from "@workspace/api-client-react";
import { useLocation } from "wouter";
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
import { Sparkles, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface GraphNode extends SimulationNodeDatum {
  id: string;
  label: string;
  type: string;
  logoUrl?: string;
  group: string;
  metadata?: Record<string, unknown>;
}

interface GraphEdge extends SimulationLinkDatum<GraphNode> {
  id: string;
  label?: string;
  active: boolean;
  strength?: number;
}

const NODE_COLORS: Record<string, string> = {
  tool: "#7C5CFF",
  team: "#3B82F6",
  person: "#10B981",
  workflow: "#F59E0B",
  document: "#EC4899",
  project: "#06B6D4",
};

export default function Brain() {
  const { data: graphData, isLoading } = useGetBrainGraph();
  const { data: suggestions } = useGetBrainSuggestions();
  const [, setLocation] = useLocation();
  const [activeFilters, setActiveFilters] = useState<string[]>(["tool", "team", "workflow", "person", "document", "project"]);
  const [search, setSearch] = useState("");
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<GraphNode[]>([]);
  const edgesRef = useRef<GraphEdge[]>([]);
  const simRef = useRef<ReturnType<typeof forceSimulation<GraphNode>> | null>(null);
  const animFrameRef = useRef<number>(0);
  const particleOffsetRef = useRef(0);

  const toggleFilter = (type: string) => {
    setActiveFilters((prev) =>
      prev.includes(type) ? prev.filter((f) => f !== type) : [...prev, type]
    );
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Background gradient
    const grad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.7);
    grad.addColorStop(0, "#0d1120");
    grad.addColorStop(1, "#050810");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(offset.x + w / 2, offset.y + h / 2);
    ctx.scale(zoom, zoom);

    const nodes = nodesRef.current;
    const edges = edgesRef.current;

    // Build neighbor set for hover highlight
    const neighborIds = new Set<string>();
    if (hoveredNode) {
      edges.forEach((e) => {
        const src = typeof e.source === "object" ? (e.source as GraphNode).id : (e.source as string);
        const tgt = typeof e.target === "object" ? (e.target as GraphNode).id : (e.target as string);
        if (src === hoveredNode) neighborIds.add(tgt);
        if (tgt === hoveredNode) neighborIds.add(src);
      });
    }

    particleOffsetRef.current = (particleOffsetRef.current + 0.003) % 1;

    // Draw edges
    edges.forEach((e) => {
      const src = typeof e.source === "object" ? (e.source as GraphNode) : nodes.find((n) => n.id === e.source);
      const tgt = typeof e.target === "object" ? (e.target as GraphNode) : nodes.find((n) => n.id === e.target);
      if (!src || !tgt || src.x == null || src.y == null || tgt.x == null || tgt.y == null) return;

      const isHighlighted = hoveredNode
        ? (src.id === hoveredNode || tgt.id === hoveredNode)
        : true;

      const alpha = hoveredNode ? (isHighlighted ? 0.7 : 0.05) : (e.active ? 0.4 : 0.15);

      ctx.beginPath();
      ctx.moveTo(src.x!, src.y!);
      ctx.lineTo(tgt.x!, tgt.y!);
      ctx.strokeStyle = e.active
        ? `rgba(124, 92, 255, ${alpha})`
        : `rgba(139, 149, 168, ${alpha})`;
      ctx.lineWidth = e.active ? 1.5 : 0.8;
      ctx.stroke();

      // Animated particle on active edges
      if (e.active && isHighlighted) {
        const t = particleOffsetRef.current;
        const px = src.x! + (tgt.x! - src.x!) * t;
        const py = src.y! + (tgt.y! - src.y!) * t;
        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(124, 92, 255, 0.9)";
        ctx.shadowColor = "rgba(124, 92, 255, 1)";
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

    // Draw nodes
    nodes.forEach((node) => {
      if (node.x == null || node.y == null) return;
      const color = NODE_COLORS[node.type] || "#7C5CFF";
      const isHovered = node.id === hoveredNode;
      const isNeighbor = neighborIds.has(node.id);
      const isDimmed = hoveredNode ? (!isHovered && !isNeighbor) : false;

      const r = node.type === "tool" ? 7 : node.type === "team" ? 6 : node.type === "person" ? 4 : 5;
      const alpha = isDimmed ? 0.15 : 1;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Glow
      if (isHovered || (node.type === "tool" && !isDimmed)) {
        ctx.shadowColor = color;
        ctx.shadowBlur = isHovered ? 20 : 8;
      }

      ctx.fillStyle = color;
      ctx.beginPath();

      if (node.type === "tool" || node.type === "person") {
        ctx.arc(node.x!, node.y!, r, 0, Math.PI * 2);
      } else if (node.type === "team") {
        // Square
        ctx.rect(node.x! - r, node.y! - r, r * 2, r * 2);
      } else {
        // Diamond for workflow/document/project
        ctx.moveTo(node.x!, node.y! - r);
        ctx.lineTo(node.x! + r, node.y!);
        ctx.lineTo(node.x!, node.y! + r);
        ctx.lineTo(node.x! - r, node.y!);
        ctx.closePath();
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      // Label
      const showLabel = isHovered || isNeighbor || zoom > 1.8;
      if (showLabel) {
        const fontSize = Math.max(9, 11 / zoom);
        ctx.font = `${fontSize}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = isHovered ? "#E8ECF4" : "rgba(232,236,244,0.7)";
        ctx.shadowColor = "rgba(0,0,0,0.8)";
        ctx.shadowBlur = 4;
        ctx.fillText(node.label, node.x!, node.y! + r + 3);
        ctx.shadowBlur = 0;
      }

      ctx.restore();
    });

    ctx.restore();
  }, [hoveredNode, zoom, offset]);

  // Resize canvas
  useEffect(() => {
    const el = containerRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const resize = () => {
      canvas.width = el.clientWidth;
      canvas.height = el.clientHeight;
      draw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [draw]);

  // Build simulation when data arrives
  useEffect(() => {
    if (!graphData) return;

    const filteredNodes: GraphNode[] = (graphData.nodes as GraphNode[]).filter(
      (n) =>
        activeFilters.includes(n.type) &&
        (search === "" || n.label.toLowerCase().includes(search.toLowerCase()))
    );
    const filteredNodeIds = new Set(filteredNodes.map((n) => n.id));

    const filteredEdges: GraphEdge[] = (graphData.edges as GraphEdge[])
      .filter((e) => {
        const src = typeof e.source === "object" ? (e.source as GraphNode).id : (e.source as string);
        const tgt = typeof e.target === "object" ? (e.target as GraphNode).id : (e.target as string);
        return filteredNodeIds.has(src) && filteredNodeIds.has(tgt);
      })
      .map((e) => ({ ...e }));

    // Clone nodes to preserve simulation positions
    const nodes: GraphNode[] = filteredNodes.map((n) => ({ ...n }));

    if (simRef.current) simRef.current.stop();

    const sim = forceSimulation<GraphNode>(nodes)
      .force(
        "link",
        forceLink<GraphNode, GraphEdge>(filteredEdges)
          .id((d) => d.id)
          .distance(80)
          .strength(0.5)
      )
      .force("charge", forceManyBody().strength(-200))
      .force("center", forceCenter(0, 0))
      .force("collide", forceCollide(20))
      .alphaDecay(0.02);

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
  }, [graphData, activeFilters, search, draw]);

  // Mouse interaction
  const getNodeAtPoint = useCallback((clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = (clientX - rect.left - canvas.width / 2 - offset.x) / zoom;
    const my = (clientY - rect.top - canvas.height / 2 - offset.y) / zoom;
    return nodesRef.current.find((n) => {
      if (n.x == null || n.y == null) return false;
      const dx = n.x - mx, dy = n.y - my;
      return Math.sqrt(dx * dx + dy * dy) < 12;
    }) || null;
  }, [zoom, offset]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isDragging) {
      setOffset({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
      return;
    }
    const node = getNodeAtPoint(e.clientX, e.clientY);
    setHoveredNode(node?.id ?? null);
    if (canvasRef.current) {
      canvasRef.current.style.cursor = node ? "pointer" : "grab";
    }
  }, [isDragging, dragStart, getNodeAtPoint]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  }, [offset]);

  const handleMouseUp = useCallback(() => setIsDragging(false), []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const node = getNodeAtPoint(e.clientX, e.clientY);
    if (node) {
      setLocation(`/brain/${node.id}`);
    }
  }, [getNodeAtPoint, setLocation]);

  const handleWheel = useCallback((e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setZoom((z) => Math.min(4, Math.max(0.3, z * (e.deltaY > 0 ? 0.9 : 1.1))));
  }, []);

  const NODE_TYPE_FILTERS = [
    { type: "tool", label: "Tools", color: "bg-[#7C5CFF]", borderColor: "border-[#7C5CFF]/30", shape: "rounded-full" },
    { type: "team", label: "Teams", color: "bg-[#3B82F6]", borderColor: "border-[#3B82F6]/30", shape: "rounded-sm" },
    { type: "workflow", label: "Workflows", color: "bg-[#F59E0B]", borderColor: "border-[#F59E0B]/30", shape: "rotate-45" },
    { type: "person", label: "People", color: "bg-[#10B981]", borderColor: "border-[#10B981]/30", shape: "rounded-full" },
  ];

  return (
    <div className="flex flex-col h-full bg-[#050810] relative overflow-hidden" data-testid="brain-page">
      {/* Controls overlay */}
      <div className="absolute top-0 left-0 right-0 p-6 flex items-start justify-between z-10 pointer-events-none">
        <div className="pointer-events-auto space-y-4">
          <div className="bg-card/80 backdrop-blur-xl border border-border/60 p-4 rounded-xl shadow-2xl w-76">
            <h1 className="text-xl font-bold font-display text-foreground mb-0.5">Company Brain</h1>
            <p className="text-xs text-muted-foreground mb-4">Ardent Robotics Knowledge Graph</p>
            <Input
              placeholder="Search nodes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="mb-4 h-8 text-sm bg-background/70 border-border/50"
              data-testid="brain-search"
            />
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold">Node Types</p>
              <div className="flex flex-wrap gap-1.5">
                {NODE_TYPE_FILTERS.map((f) => (
                  <Badge
                    key={f.type}
                    variant="outline"
                    className={`cursor-pointer text-xs ${f.borderColor} transition-colors ${
                      activeFilters.includes(f.type) ? "opacity-100" : "opacity-40"
                    }`}
                    onClick={() => toggleFilter(f.type)}
                    data-testid={`filter-${f.type}`}
                  >
                    <span className={`w-2 h-2 ${f.color} ${f.shape} mr-1.5 inline-block`} />
                    {f.label}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Scout suggestions */}
        {suggestions && suggestions.length > 0 && (
          <div className="pointer-events-auto bg-card/80 backdrop-blur-xl border border-accent/30 p-4 rounded-xl shadow-[0_0_30px_rgba(94,234,212,0.08)] w-72">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-accent" />
              <h3 className="text-sm font-semibold text-accent font-display">Scout Suggestions</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-3">Gaps detected in your stack graph.</p>
            <div className="space-y-2">
              {suggestions.slice(0, 3).map((p) => (
                <Link key={p.id} href={`/product/${p.slug}`}>
                  <div className="bg-background/40 hover:bg-accent/10 border border-border hover:border-accent/30 p-2 rounded-lg cursor-pointer transition-colors flex items-center gap-2" data-testid={`suggestion-${p.slug}`}>
                    {p.logoUrl ? (
                      <img src={p.logoUrl} alt={p.name} className="w-6 h-6 rounded object-contain" />
                    ) : (
                      <div className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary">{p.name[0]}</div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground truncate">{p.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{p.whyForYouBadge || p.category}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Canvas */}
      <div ref={containerRef} className="absolute inset-0">
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center">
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
          data-testid="brain-canvas"
        />
      </div>

      {/* Zoom controls */}
      <div className="absolute bottom-6 right-6 z-10 flex gap-2">
        <Button
          variant="outline"
          size="icon"
          className="bg-card/80 backdrop-blur-md border-border/60 text-foreground hover:bg-muted"
          onClick={() => setZoom((z) => Math.min(4, z * 1.2))}
          data-testid="zoom-in"
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="bg-card/80 backdrop-blur-md border-border/60 text-foreground hover:bg-muted"
          onClick={() => setZoom((z) => Math.max(0.3, z * 0.8))}
          data-testid="zoom-out"
        >
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="bg-card/80 backdrop-blur-md border-border/60 text-foreground hover:bg-muted"
          onClick={() => { setZoom(1); setOffset({ x: 0, y: 0 }); }}
          data-testid="zoom-reset"
        >
          <Maximize2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Node count */}
      <div className="absolute bottom-6 left-6 z-10">
        <p className="text-xs text-muted-foreground font-mono">
          {nodesRef.current.length} nodes · {edgesRef.current.length} edges · scroll to zoom · drag to pan · click to explore
        </p>
      </div>
    </div>
  );
}
