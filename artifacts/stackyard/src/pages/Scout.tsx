import { useState } from "react";
import { useListMcpConnections, useToggleMcpConnection } from "@workspace/api-client-react";
import type { McpConnection } from "@workspace/api-client-react";
import { ScoutPanel } from "@/components/scout/ScoutPanel";
import { motion, AnimatePresence } from "framer-motion";
import { Database, Plus, X, CheckCircle2, Circle, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQueryClient } from "@tanstack/react-query";
import { getListMcpConnectionsQueryKey } from "@workspace/api-client-react";

const CATEGORY_ORDER = ["Knowledge", "Communication", "Engineering", "CRM", "Sales", "Support", "Design", "HR"];

function formatDocsCount(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}k`;
  return String(n);
}

function ConnectionRow({ conn, onToggle, isPending }: { conn: McpConnection; onToggle: (id: string, connected: boolean) => void; isPending: boolean }) {
  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
      conn.connected
        ? "border-accent/25 bg-accent/4"
        : "border-border/40 bg-card/30 opacity-70 hover:opacity-100"
    }`}>
      <div className="w-8 h-8 rounded-lg bg-muted/60 border border-border/40 flex items-center justify-center text-[11px] font-bold text-muted-foreground shrink-0 overflow-hidden">
        {conn.name.slice(0, 2).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-medium text-foreground leading-tight">{conn.name}</p>
          {conn.connected && conn.lastSynced && (
            <span className="text-[9px] text-muted-foreground/60">{conn.lastSynced}</span>
          )}
        </div>
        {conn.connected ? (
          <p className="text-[10px] text-accent/70 mt-0.5">
            {formatDocsCount(conn.docsCount)} items indexed
          </p>
        ) : (
          <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{conn.description}</p>
        )}
      </div>

      <button
        onClick={() => onToggle(conn.id, !conn.connected)}
        disabled={isPending}
        className={`shrink-0 flex items-center gap-1.5 text-[10px] font-medium px-2.5 py-1.5 rounded-lg border transition-all ${
          conn.connected
            ? "border-accent/30 text-accent bg-accent/10 hover:bg-accent/5"
            : "border-border/40 text-muted-foreground hover:text-foreground hover:border-border/70"
        }`}
      >
        {isPending ? (
          <Loader2 className="w-3 h-3 animate-spin" />
        ) : conn.connected ? (
          <><CheckCircle2 className="w-3 h-3" />Connected</>
        ) : (
          <><Plus className="w-3 h-3" />Connect</>
        )}
      </button>
    </div>
  );
}

export default function Scout() {
  const [showConnections, setShowConnections] = useState(false);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const queryClient = useQueryClient();

  const { data: connections = [] } = useListMcpConnections();
  const toggleMcp = useToggleMcpConnection();

  const connectedSources = connections.filter((c) => c.connected).map((c) => c.name);
  const connectedCount = connectedSources.length;

  const handleToggle = (sourceId: string, connected: boolean) => {
    setPendingIds((prev) => new Set(prev).add(sourceId));
    toggleMcp.mutate(
      { data: { sourceId, connected } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListMcpConnectionsQueryKey() });
        },
        onSettled: () => {
          setPendingIds((prev) => {
            const next = new Set(prev);
            next.delete(sourceId);
            return next;
          });
        },
      }
    );
  };

  // Group by category
  const grouped = CATEGORY_ORDER.reduce<Record<string, McpConnection[]>>((acc, cat) => {
    const items = connections.filter((c) => c.category === cat);
    if (items.length) acc[cat] = items;
    return acc;
  }, {});

  return (
    <div className="h-full w-full relative flex overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-background" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Scout chat */}
      <motion.div
        layout
        className="relative flex-1 flex flex-col h-full pt-6 min-w-0"
      >
        {/* MCP source bar */}
        <div className="mx-auto w-full max-w-3xl px-4 mb-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border/50 bg-card/30 backdrop-blur-sm">
            <Database className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <div className="flex items-center gap-1.5 flex-1 min-w-0 overflow-hidden">
              {connectedCount === 0 ? (
                <span className="text-xs text-muted-foreground">No sources connected — Scout will use built-in knowledge only</span>
              ) : (
                <>
                  <span className="text-[10px] text-muted-foreground shrink-0">Searching:</span>
                  <div className="flex items-center gap-1 overflow-hidden">
                    {connectedSources.slice(0, 5).map((src) => (
                      <span
                        key={src}
                        className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded-md bg-accent/10 border border-accent/25 text-accent/80 shrink-0"
                      >
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        {src}
                      </span>
                    ))}
                    {connectedSources.length > 5 && (
                      <span className="text-[10px] text-muted-foreground shrink-0">+{connectedSources.length - 5} more</span>
                    )}
                  </div>
                </>
              )}
            </div>
            <button
              onClick={() => setShowConnections((v) => !v)}
              className="shrink-0 flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors border border-border/40 px-2 py-1 rounded-md hover:border-border/70"
            >
              Manage
              <ChevronRight className={`w-3 h-3 transition-transform ${showConnections ? "rotate-180" : ""}`} />
            </button>
          </div>
        </div>

        <div className="flex-1 mx-auto w-full max-w-3xl flex flex-col min-h-0 px-4 pb-4">
          <div className="flex-1 rounded-2xl overflow-hidden border border-border/60 shadow-[0_-8px_40px_rgba(94,234,212,0.06)]">
            <ScoutPanel
              className="h-full"
              connectedSources={connectedSources}
            />
          </div>
        </div>
      </motion.div>

      {/* ─── MCP Connections Sidebar ─── */}
      <AnimatePresence>
        {showConnections && (
          <motion.div
            initial={{ x: 380, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 380, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="relative w-[360px] shrink-0 border-l border-border/60 bg-background/95 backdrop-blur-xl flex flex-col z-10 shadow-2xl"
          >
            {/* Sidebar header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
              <div>
                <h2 className="font-semibold text-sm text-foreground">MCP Connections</h2>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {connectedCount} of {connections.length} sources connected
                </p>
              </div>
              <button
                onClick={() => setShowConnections(false)}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Connected count summary */}
            <div className="px-5 py-3 border-b border-border/40 bg-accent/4">
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <div className="h-1.5 bg-border/40 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full bg-accent rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${connections.length ? (connectedCount / connections.length) * 100 : 0}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0">
                  {connections.length ? Math.round((connectedCount / connections.length) * 100) : 0}% connected
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-2 leading-relaxed">
                Connect data sources so Scout can search your actual docs, tickets, and messages — not just general knowledge.
              </p>
            </div>

            {/* Source list */}
            <div className="flex-1 overflow-y-auto">
              {Object.entries(grouped).map(([category, items]) => (
                <div key={category} className="px-4 pt-4 pb-2">
                  <p className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">{category}</p>
                  <div className="space-y-1.5">
                    {items.map((conn) => (
                      <ConnectionRow
                        key={conn.id}
                        conn={conn}
                        onToggle={handleToggle}
                        isPending={pendingIds.has(conn.id)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-5 py-4 border-t border-border/40">
              <p className="text-[9px] text-muted-foreground/60 leading-relaxed">
                Connected sources are indexed in real time via the Model Context Protocol (MCP). Scout only reads data — it never writes to connected sources.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
