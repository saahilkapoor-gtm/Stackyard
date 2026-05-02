import { useState } from "react";
import { motion } from "framer-motion";
import {
  Zap, GitMerge, MessageSquare, Video, FileText, Mail, Film,
  CheckCircle2, Clock, AlertTriangle, ShieldAlert, ChevronRight,
  TrendingUp, Database, Brain,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type SignalType = "decision" | "process" | "lesson" | "context" | "chatter";
type ConfidenceTier = 1 | 2 | 3;
type SignalStatus = "accepted" | "soft-accepted" | "pending-review" | "restricted" | "deprioritized";
type Source = "slack" | "github" | "zoom" | "notion" | "linear" | "email" | "loom" | "figma";

interface Extracted {
  question?: string;
  choice?: string;
  process?: string;
  change?: string;
  lesson?: string;
}

interface CaptureSignal {
  id: string;
  timestamp: string;
  source: Source;
  location: string;
  type: SignalType;
  excerpt: string;
  confidence: number;
  tier: ConfidenceTier;
  status: SignalStatus;
  extracted?: Extracted;
  sensitive?: boolean;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const FEED: CaptureSignal[] = [
  {
    id: "s1", timestamp: "2 min ago", source: "slack", location: "#engineering-leads",
    type: "decision", excerpt: "\"ok so we're going with the Rust parser for the firmware layer — James can you own the ADR?\"",
    confidence: 0.91, tier: 2, status: "soft-accepted",
    extracted: { question: "Parser implementation for firmware layer", choice: "Rust" },
  },
  {
    id: "s2", timestamp: "8 min ago", source: "github", location: "ardent-core / PR #1847",
    type: "process", excerpt: "Merge: Switch telemetry ingestion to Kafka — closes ADR-0042. Updated stream processor, backpressure config, and partition strategy.",
    confidence: 0.97, tier: 1, status: "accepted",
    extracted: { process: "Telemetry ingestion pipeline", change: "Migrated from Redis pub/sub to Kafka" },
  },
  {
    id: "s3", timestamp: "42 min ago", source: "zoom", location: "Q2 Roadmap Review · 47m",
    type: "decision", excerpt: "\"...we're deferring the partner API until Q4, too much surface area right now — Nina please update the roadmap and comms to Acme...\"",
    confidence: 0.83, tier: 2, status: "soft-accepted",
    extracted: { question: "Partner API launch timeline", choice: "Defer to Q4 2026" },
  },
  {
    id: "s4", timestamp: "1h ago", source: "notion", location: "Atlas Firmware Architecture",
    type: "process", excerpt: "Updated firmware deployment checklist — added step 3.4: run hardware attestation before any OTA push to production fleet.",
    confidence: 0.99, tier: 1, status: "accepted",
    extracted: { process: "OTA firmware deployment", change: "Added attestation gate at step 3.4" },
  },
  {
    id: "s5", timestamp: "1h 20m ago", source: "linear", location: "Security / SOC-247",
    type: "context", excerpt: "SOC 2 audit finding: all production secrets must be rotated on a 90-day cycle. Assigned to security team. Deadline: June 1.",
    confidence: 0.94, tier: 1, status: "accepted",
  },
  {
    id: "s6", timestamp: "2h ago", source: "slack", location: "#cs-team",
    type: "lesson", excerpt: "\"just had Acme churn because they didn't know about the batch sync feature — they'd been doing it manually for 3 months. We need much better in-app discovery.\"",
    confidence: 0.72, tier: 3, status: "pending-review",
    extracted: { lesson: "Feature discovery failure causing churn — batch sync not surfaced in onboarding" },
  },
  {
    id: "s7", timestamp: "2h 30m ago", source: "email", location: "dana@ardentrobotics.com",
    type: "context", excerpt: "Following up on the Greenhouse → Workday migration discussion. IT confirmed the timeline is Q3 2026. Need headcount approval from Leon before we proceed.",
    confidence: 0.85, tier: 2, status: "soft-accepted",
  },
  {
    id: "s8", timestamp: "3h ago", source: "loom", location: "Enterprise Admin Portal Demo · 12m",
    type: "process", excerpt: "Walkthrough of RBAC, SSO provisioning, and audit log export for enterprise accounts. Recorded for CS team onboarding.",
    confidence: 0.96, tier: 1, status: "accepted",
    extracted: { process: "Enterprise admin demo", change: "Updated to include audit log export flow" },
  },
  {
    id: "s9", timestamp: "4h ago", source: "github", location: "ardent-api / PR #1839",
    type: "context", excerpt: "feat: add RBAC middleware to /api/admin — per security review from @jkoh. Role matrix in SECURITY.md.",
    confidence: 0.95, tier: 1, status: "accepted",
  },
  {
    id: "s10", timestamp: "5h ago", source: "slack", location: "#product-dev",
    type: "decision", excerpt: "\"consensus from today's sync: web dashboard refresh comes before mobile — @alex please update the PRD and deprioritize the iOS tickets in Linear\"",
    confidence: 0.79, tier: 2, status: "soft-accepted",
    extracted: { question: "Web dashboard vs mobile priority", choice: "Web-first through Q3" },
  },
  {
    id: "s11", timestamp: "6h ago", source: "zoom", location: "Weekly Leadership Sync · 52m",
    type: "decision", excerpt: "\"...Sarah confirmed: we're not raising until Q1 '27. Focus is getting to $8M ARR organically. Leon model the burn at current pace...\"",
    confidence: 0.88, tier: 1, status: "restricted", sensitive: true,
    extracted: { question: "Fundraising timeline", choice: "Defer raise to Q1 2027" },
  },
  {
    id: "s12", timestamp: "7h ago", source: "notion", location: "Sales Playbook v3",
    type: "process", excerpt: "Updated ICP definition: target fleet operators with > 50 robots, 2+ sites, and existing PLC infrastructure. Removed SMB single-site track — conversion rate was 2%.",
    confidence: 0.99, tier: 1, status: "accepted",
    extracted: { process: "Sales ICP qualification", change: "Raised fleet threshold to 50+ robots, removed SMB track" },
  },
  {
    id: "s13", timestamp: "8h ago", source: "linear", location: "Customer Feedback / ACM-094",
    type: "context", excerpt: "[Acme Robotics] Fleet manager reporting 8s P99 latency on sensor sync at their Detroit site. Priya investigating. Potentially related to TCP keepalive config.",
    confidence: 0.92, tier: 1, status: "accepted",
  },
  {
    id: "s14", timestamp: "9h ago", source: "slack", location: "#general",
    type: "chatter", excerpt: "🎉 Huge congrats to the firmware team on the Atlas v2.1 release! 47 days of work, 0 showstoppers. 🚀",
    confidence: 0.12, tier: 1, status: "deprioritized",
  },
  {
    id: "s15", timestamp: "10h ago", source: "figma", location: "Design System / Components",
    type: "process", excerpt: "Published v1.4 of the Ardent component library — new: DataTable, StatusBadge, MapOverlay. Breaking: Button variant 'ghost-danger' removed.",
    confidence: 0.98, tier: 1, status: "accepted",
    extracted: { process: "Design system versioning", change: "v1.4 released — DataTable, StatusBadge, MapOverlay added" },
  },
];

// ─── Config maps ──────────────────────────────────────────────────────────────

const SOURCE_CONFIG: Record<Source, { label: string; color: string; icon: React.ReactNode }> = {
  slack:  { label: "Slack",  color: "#4A154B", icon: <MessageSquare className="w-3 h-3" /> },
  github: { label: "GitHub", color: "#6e40c9", icon: <GitMerge className="w-3 h-3" /> },
  zoom:   { label: "Zoom",   color: "#2D8CFF", icon: <Video className="w-3 h-3" /> },
  notion: { label: "Notion", color: "#525252", icon: <FileText className="w-3 h-3" /> },
  linear: { label: "Linear", color: "#5E6AD2", icon: <Zap className="w-3 h-3" /> },
  email:  { label: "Email",  color: "#6B7280", icon: <Mail className="w-3 h-3" /> },
  loom:   { label: "Loom",   color: "#625DF5", icon: <Film className="w-3 h-3" /> },
  figma:  { label: "Figma",  color: "#F24E1E", icon: <FileText className="w-3 h-3" /> },
};

const TYPE_CONFIG: Record<SignalType, { label: string; color: string; bg: string }> = {
  decision: { label: "Decision", color: "text-violet-300",  bg: "bg-violet-500/15 border-violet-500/25" },
  process:  { label: "Process",  color: "text-blue-300",    bg: "bg-blue-500/15 border-blue-500/25" },
  lesson:   { label: "Lesson",   color: "text-emerald-300", bg: "bg-emerald-500/15 border-emerald-500/25" },
  context:  { label: "Context",  color: "text-amber-300",   bg: "bg-amber-500/15 border-amber-500/25" },
  chatter:  { label: "Chatter",  color: "text-zinc-400",    bg: "bg-zinc-700/30 border-zinc-600/25" },
};

const TYPE_LEFT_BORDER: Record<SignalType, string> = {
  decision: "border-l-violet-500",
  process:  "border-l-blue-500",
  lesson:   "border-l-emerald-500",
  context:  "border-l-amber-500/60",
  chatter:  "border-l-zinc-600",
};

const TIER_CONFIG: Record<ConfidenceTier, { label: string; icon: React.ReactNode; cls: string }> = {
  1: { label: "Auto-accepted",  icon: <CheckCircle2 className="w-3 h-3" />, cls: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" },
  2: { label: "Soft-accept",    icon: <Brain className="w-3 h-3" />,        cls: "text-blue-400 bg-blue-500/10 border-blue-500/20" },
  3: { label: "Needs review",   icon: <AlertTriangle className="w-3 h-3" />, cls: "text-amber-400 bg-amber-500/10 border-amber-500/20" },
};

const STATUS_CONFIG: Record<SignalStatus, { label: string; cls: string }> = {
  "accepted":       { label: "Accepted",       cls: "text-emerald-400" },
  "soft-accepted":  { label: "Stored",         cls: "text-blue-400" },
  "pending-review": { label: "Pending review", cls: "text-amber-400" },
  "restricted":     { label: "Restricted",     cls: "text-red-400" },
  "deprioritized":  { label: "Deprioritized",  cls: "text-zinc-500" },
};

// ─── Stats ────────────────────────────────────────────────────────────────────

const STATS = [
  { label: "Signals today",        value: "2,847",  icon: <TrendingUp className="w-4 h-4 text-violet-400" />,  sub: "↑ 12% vs yesterday" },
  { label: "Decisions extracted",  value: "23",     icon: <Brain className="w-4 h-4 text-blue-400" />,         sub: "6 from meetings, 17 from Slack" },
  { label: "Knowledge objects",    value: "156",    icon: <Database className="w-4 h-4 text-emerald-400" />,   sub: "Auto-accepted to graph" },
  { label: "Pending review",       value: "4",      icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,sub: "Requires human verification" },
];

const ALL_SOURCES: Source[] = ["slack", "github", "zoom", "notion", "linear", "email", "loom", "figma"];
const ALL_TYPES: SignalType[] = ["decision", "process", "lesson", "context", "chatter"];

// ─── Component ────────────────────────────────────────────────────────────────

export function BrainCapture() {
  const [sourceFilter, setSourceFilter] = useState<Source | null>(null);
  const [typeFilter, setTypeFilter] = useState<SignalType | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = FEED.filter((s) => {
    if (sourceFilter && s.source !== sourceFilter) return false;
    if (typeFilter && s.type !== typeFilter) return false;
    return true;
  });

  return (
    <div className="h-full flex flex-col overflow-hidden bg-[#070b14]">
      {/* Stats bar */}
      <div className="grid grid-cols-4 gap-px border-b border-border/30 bg-border/20 shrink-0">
        {STATS.map((s) => (
          <div key={s.label} className="bg-background/70 px-5 py-3 flex items-center gap-3">
            <div className="shrink-0">{s.icon}</div>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-semibold text-foreground">{s.value}</span>
                <span className="text-xs text-muted-foreground">{s.sub}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-4 px-4 py-2.5 border-b border-border/20 bg-background/40 shrink-0 flex-wrap">
        {/* Source filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground mr-1">Source</span>
          <button
            onClick={() => setSourceFilter(null)}
            className={`px-2 py-0.5 rounded text-xs font-medium transition-all ${sourceFilter === null ? "bg-primary/20 text-primary border border-primary/30" : "text-muted-foreground hover:text-foreground"}`}
          >All</button>
          {ALL_SOURCES.map((src) => {
            const cfg = SOURCE_CONFIG[src];
            return (
              <button
                key={src}
                onClick={() => setSourceFilter(sourceFilter === src ? null : src)}
                className={`flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium transition-all border ${sourceFilter === src ? "bg-white/10 text-foreground border-white/20" : "text-muted-foreground border-transparent hover:border-white/10 hover:text-foreground"}`}
              >
                <span style={{ color: cfg.color }}>{cfg.icon}</span>
                {cfg.label}
              </button>
            );
          })}
        </div>

        <div className="w-px h-4 bg-border/40" />

        {/* Type filter */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-muted-foreground mr-1">Type</span>
          <button
            onClick={() => setTypeFilter(null)}
            className={`px-2 py-0.5 rounded text-xs font-medium transition-all ${typeFilter === null ? "bg-primary/20 text-primary border border-primary/30" : "text-muted-foreground hover:text-foreground"}`}
          >All</button>
          {ALL_TYPES.map((t) => {
            const cfg = TYPE_CONFIG[t];
            return (
              <button
                key={t}
                onClick={() => setTypeFilter(typeFilter === t ? null : t)}
                className={`px-2 py-0.5 rounded text-xs font-medium transition-all border ${typeFilter === t ? `${cfg.bg} ${cfg.color}` : "text-muted-foreground border-transparent hover:text-foreground"}`}
              >{cfg.label}</button>
            );
          })}
        </div>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {filtered.length === 0 && (
          <div className="text-center text-muted-foreground py-16 text-sm">No signals match the current filters.</div>
        )}
        {filtered.map((signal, i) => {
          const srcCfg = SOURCE_CONFIG[signal.source];
          const typeCfg = TYPE_CONFIG[signal.type];
          const tierCfg = TIER_CONFIG[signal.tier];
          const statusCfg = STATUS_CONFIG[signal.status];
          const isExpanded = expanded === signal.id;
          const isDeprioritized = signal.status === "deprioritized";

          return (
            <motion.div
              key={signal.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`bg-background/50 border border-border/30 rounded-xl border-l-2 ${TYPE_LEFT_BORDER[signal.type]} overflow-hidden transition-all ${isDeprioritized ? "opacity-40" : ""}`}
            >
              <button
                className="w-full text-left px-4 py-3"
                onClick={() => setExpanded(isExpanded ? null : signal.id)}
              >
                <div className="flex items-start gap-3">
                  {/* Source badge */}
                  <div
                    className="flex items-center gap-1.5 px-2 py-0.5 rounded-md shrink-0 mt-0.5"
                    style={{ backgroundColor: `${srcCfg.color}25`, color: srcCfg.color }}
                  >
                    {srcCfg.icon}
                    <span className="text-xs font-medium">{srcCfg.label}</span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-muted-foreground">{signal.location}</span>
                      {signal.sensitive && (
                        <span className="flex items-center gap-0.5 text-xs text-red-400">
                          <ShieldAlert className="w-3 h-3" /> Restricted
                        </span>
                      )}
                    </div>
                    <p className={`text-sm leading-snug ${isDeprioritized ? "text-muted-foreground" : "text-foreground/90"} line-clamp-2`}>
                      {signal.excerpt}
                    </p>
                  </div>

                  {/* Right side */}
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium border ${typeCfg.bg} ${typeCfg.color}`}>
                        {typeCfg.label}
                      </span>
                      <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium border ${tierCfg.cls}`}>
                        {tierCfg.icon} T{signal.tier}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${statusCfg.cls}`}>{statusCfg.label}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                        <Clock className="w-3 h-3" />{signal.timestamp}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Confidence bar */}
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${signal.confidence * 100}%`,
                        backgroundColor: signal.confidence > 0.85 ? "#22c55e" : signal.confidence > 0.7 ? "#3b82f6" : "#f59e0b",
                      }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground w-10 text-right">
                    {Math.round(signal.confidence * 100)}%
                  </span>
                  <ChevronRight className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${isExpanded ? "rotate-90" : ""}`} />
                </div>
              </button>

              {/* Expanded: extracted knowledge object */}
              {isExpanded && signal.extracted && (
                <div className="px-4 pb-3 border-t border-border/20 pt-3 bg-white/[0.02]">
                  <p className="text-xs text-muted-foreground mb-2 font-medium uppercase tracking-wider">Extracted Knowledge Object</p>
                  <div className="grid grid-cols-2 gap-2">
                    {signal.extracted.question && (
                      <div className="bg-white/5 rounded-lg p-2.5">
                        <p className="text-xs text-muted-foreground mb-0.5">Question resolved</p>
                        <p className="text-xs text-foreground font-medium">{signal.extracted.question}</p>
                      </div>
                    )}
                    {signal.extracted.choice && (
                      <div className="bg-violet-500/10 border border-violet-500/20 rounded-lg p-2.5">
                        <p className="text-xs text-violet-400 mb-0.5">Decision</p>
                        <p className="text-xs text-foreground font-medium">{signal.extracted.choice}</p>
                      </div>
                    )}
                    {signal.extracted.process && (
                      <div className="bg-white/5 rounded-lg p-2.5">
                        <p className="text-xs text-muted-foreground mb-0.5">Process</p>
                        <p className="text-xs text-foreground font-medium">{signal.extracted.process}</p>
                      </div>
                    )}
                    {signal.extracted.change && (
                      <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-2.5">
                        <p className="text-xs text-blue-400 mb-0.5">Change recorded</p>
                        <p className="text-xs text-foreground font-medium">{signal.extracted.change}</p>
                      </div>
                    )}
                    {signal.extracted.lesson && (
                      <div className="col-span-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-2.5">
                        <p className="text-xs text-emerald-400 mb-0.5">Lesson extracted</p>
                        <p className="text-xs text-foreground font-medium">{signal.extracted.lesson}</p>
                      </div>
                    )}
                  </div>
                  <div className="mt-2 flex items-center gap-1.5">
                    <span className={`flex items-center gap-1 text-xs ${tierCfg.cls}`}>{tierCfg.icon} {tierCfg.label}</span>
                    {signal.tier === 3 && (
                      <button className="ml-auto text-xs px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 border border-amber-500/25 hover:bg-amber-500/25 transition-colors">
                        Review & confirm →
                      </button>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
