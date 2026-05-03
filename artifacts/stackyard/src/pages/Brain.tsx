import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useGetBrainGraph, useGetBrainSuggestions } from "@workspace/api-client-react";
import { Link } from "wouter";
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
  forceX,
  forceY,
  type SimulationNodeDatum,
  type SimulationLinkDatum,
} from "d3-force";
import {
  Sparkles, X, Users, Wrench, GitBranch, FileText, Folder,
  Maximize2, Network, Building2, ChevronDown, ChevronRight, ChevronLeft,
  ArrowRight, Clock, User, Zap, Radio, BookMarked, Eye, EyeOff, Search,
} from "lucide-react";
import { BrainCapture } from "./BrainCapture";
import { BrainKnowledge } from "./BrainKnowledge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

// ─── Graph types ─────────────────────────────────────────────────────────────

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

// ─── Workflow data ────────────────────────────────────────────────────────────

const TOOL_LABELS: Record<string, string> = {
  github: "GitHub", datadog: "Datadog", aws: "AWS", sentry: "Sentry",
  linear: "Linear", slack: "Slack", greenhouse: "Greenhouse", rippling: "Rippling",
  okta: "Okta", notion: "Notion", hubspot: "HubSpot", gong: "Gong",
  brex: "Brex", intercom: "Intercom", loom: "Loom", stripe: "Stripe",
  netsuite: "NetSuite",
};

const TOOL_COLORS: Record<string, string> = {
  github: "#6e40c9", datadog: "#632ca6", aws: "#FF9900", sentry: "#F55138",
  linear: "#5E6AD2", slack: "#4A154B", greenhouse: "#24a148", rippling: "#F76808",
  okta: "#007DC1", notion: "#000000", hubspot: "#FF7A59", gong: "#6C47FF",
  brex: "#7B5EA7", intercom: "#1F8DED", loom: "#625DF5", stripe: "#635BFF",
  netsuite: "#DC1928",
};

interface WorkflowDef {
  id: string;
  label: string;
  group: string;
  owner: string;
  frequency: string;
  tools: string[];
  description: string;
  steps: Array<{ tool: string; action: string }>;
}

const WORKFLOW_DETAILS: WorkflowDef[] = [
  {
    id: "w-deploy",
    label: "CI/CD Pipeline",
    group: "engineering",
    owner: "James Koh",
    frequency: "100× / day",
    tools: ["github", "aws", "datadog"],
    description: "Automated build, test and deploy pipeline for all production services.",
    steps: [
      { tool: "github", action: "PR merged → trigger build" },
      { tool: "aws",    action: "Deploy container to ECS" },
      { tool: "datadog",action: "Monitor deployment health" },
    ],
  },
  {
    id: "w-incident",
    label: "Incident Response",
    group: "engineering",
    owner: "James Koh",
    frequency: "As needed",
    tools: ["datadog", "sentry", "slack", "linear"],
    description: "End-to-end alerting and resolution flow for production incidents.",
    steps: [
      { tool: "datadog", action: "Threshold alert fires" },
      { tool: "sentry",  action: "Error context attached" },
      { tool: "slack",   action: "On-call notified via #incidents" },
      { tool: "linear",  action: "Incident issue created & tracked" },
    ],
  },
  {
    id: "w-sprint",
    label: "Sprint Cycle",
    group: "engineering",
    owner: "Priya Singh",
    frequency: "Biweekly",
    tools: ["linear", "github", "slack", "notion"],
    description: "Two-week sprint from planning to retrospective across all eng teams.",
    steps: [
      { tool: "linear",  action: "Sprint scope locked in Linear" },
      { tool: "github",  action: "PRs reviewed & merged" },
      { tool: "slack",   action: "Daily standups posted" },
      { tool: "notion",  action: "Retro doc written" },
    ],
  },
  {
    id: "w-hiring",
    label: "Hiring Pipeline",
    group: "hr",
    owner: "Dana Cho",
    frequency: "Continuous",
    tools: ["greenhouse", "rippling", "slack", "notion"],
    description: "Full-cycle recruiting from job post to offer acceptance.",
    steps: [
      { tool: "greenhouse", action: "JD posted & candidates sourced" },
      { tool: "slack",      action: "Interview panel coordinated" },
      { tool: "greenhouse", action: "Offer sent & signed" },
      { tool: "rippling",   action: "New hire provisioned" },
    ],
  },
  {
    id: "w-onboarding",
    label: "Employee Onboarding",
    group: "ops",
    owner: "Dana Cho",
    frequency: "Weekly",
    tools: ["rippling", "okta", "slack", "notion"],
    description: "Day-one setup and first-week experience for every new Ardent hire.",
    steps: [
      { tool: "rippling", action: "Payroll & benefits enrolled" },
      { tool: "okta",     action: "SSO & app access provisioned" },
      { tool: "slack",    action: "Added to team channels" },
      { tool: "notion",   action: "Onboarding wiki assigned" },
    ],
  },
  {
    id: "w-deal-desk",
    label: "Deal Desk",
    group: "sales",
    owner: "Nina Okafor",
    frequency: "Daily",
    tools: ["hubspot", "gong", "slack", "brex"],
    description: "Quote-to-close workflow for new and expansion deals.",
    steps: [
      { tool: "gong",    action: "Call reviewed for objections" },
      { tool: "hubspot", action: "Deal stage advanced" },
      { tool: "slack",   action: "Leadership approves discount" },
      { tool: "brex",    action: "Contract expense logged" },
    ],
  },
  {
    id: "w-cust-onboard",
    label: "Customer Onboarding",
    group: "cs",
    owner: "Rachel Wu",
    frequency: "Weekly",
    tools: ["intercom", "hubspot", "notion", "loom"],
    description: "Structured onboarding journey from contract-close to product adoption.",
    steps: [
      { tool: "hubspot",  action: "Account marked Closed-Won" },
      { tool: "intercom", action: "Welcome sequence triggered" },
      { tool: "loom",     action: "Setup walkthrough video sent" },
      { tool: "notion",   action: "Success plan shared" },
    ],
  },
  {
    id: "w-billing",
    label: "Billing Reconciliation",
    group: "finance",
    owner: "Leon Marsh",
    frequency: "Monthly",
    tools: ["stripe", "netsuite", "brex"],
    description: "Month-end close: revenue recognition, expense matching, and ledger sync.",
    steps: [
      { tool: "stripe",   action: "Revenue pulled from Stripe" },
      { tool: "brex",     action: "Expenses exported" },
      { tool: "netsuite", action: "Ledger reconciled & closed" },
    ],
  },
];

// ─── Workflows view ───────────────────────────────────────────────────────────

function WorkflowsView() {
  const [selected, setSelected] = useState<WorkflowDef | null>(null);
  const [filter, setFilter] = useState<string | null>(null);

  const displayed = filter ? WORKFLOW_DETAILS.filter((w) => w.group === filter) : WORKFLOW_DETAILS;
  const groups = [...new Set(WORKFLOW_DETAILS.map((w) => w.group))];

  return (
    <div className="flex h-full overflow-hidden bg-[#070b14]">
      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-5">
          {/* Header + filter */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-foreground">Company Workflows</h2>
              <p className="text-xs text-muted-foreground mt-0.5">How tools connect across every team process</p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {groups.map((g) => {
                const dc = DEPT_CONFIG[g];
                const active = filter === g;
                return (
                  <button
                    key={g}
                    onClick={() => setFilter(active ? null : g)}
                    className="text-[10px] px-2.5 py-1 rounded-full border transition-all font-medium"
                    style={{
                      color: active ? "#fff" : dc?.color ?? "#7C5CFF",
                      backgroundColor: active ? (dc?.color ?? "#7C5CFF") : (dc?.color ?? "#7C5CFF") + "15",
                      borderColor: active ? (dc?.color ?? "#7C5CFF") : (dc?.color ?? "#7C5CFF") + "40",
                    }}
                  >
                    {DEPT_FULL[g] ?? g}
                  </button>
                );
              })}
              {filter && (
                <button
                  onClick={() => setFilter(null)}
                  className="text-[10px] px-2.5 py-1 rounded-full border border-border/40 text-muted-foreground hover:text-foreground transition-colors"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
            {displayed.map((wf) => {
              const dc = DEPT_CONFIG[wf.group];
              const isSelected = selected?.id === wf.id;
              return (
                <button
                  key={wf.id}
                  onClick={() => setSelected(isSelected ? null : wf)}
                  className={[
                    "text-left rounded-xl border p-4 transition-all hover:border-border group",
                    isSelected
                      ? "border-primary/40 bg-primary/5"
                      : "border-border/50 bg-card/60 hover:bg-card/80",
                  ].join(" ")}
                >
                  {/* Header row */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: (dc?.color ?? "#F59E0B") + "22" }}
                      >
                        <GitBranch className="w-4 h-4" style={{ color: dc?.color ?? "#F59E0B" }} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{wf.label}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span
                            className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full"
                            style={{ background: (dc?.color ?? "#F59E0B") + "20", color: dc?.color ?? "#F59E0B" }}
                          >
                            {DEPT_FULL[wf.group] ?? wf.group}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <span className="text-[10px] text-muted-foreground">{wf.frequency}</span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{wf.description}</p>

                  {/* Tool flow */}
                  <div className="flex items-center gap-1 flex-wrap">
                    {wf.tools.map((t, i) => (
                      <span key={t} className="flex items-center gap-1">
                        <span
                          className="text-[10px] font-medium px-2 py-0.5 rounded-full border"
                          style={{
                            color: TOOL_COLORS[t] ?? "#7C5CFF",
                            borderColor: (TOOL_COLORS[t] ?? "#7C5CFF") + "40",
                            background: (TOOL_COLORS[t] ?? "#7C5CFF") + "15",
                          }}
                        >
                          {TOOL_LABELS[t] ?? t}
                        </span>
                        {i < wf.tools.length - 1 && (
                          <ArrowRight className="w-2.5 h-2.5 text-muted-foreground/40 shrink-0" />
                        )}
                      </span>
                    ))}
                  </div>

                  {/* Expanded steps */}
                  {isSelected && (
                    <div className="mt-4 pt-3 border-t border-border/40 space-y-2">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">Steps</p>
                      {wf.steps.map((step, i) => (
                        <div key={i} className="flex items-start gap-2.5">
                          <div
                            className="w-5 h-5 rounded-md flex items-center justify-center text-[9px] font-bold text-white shrink-0 mt-0.5"
                            style={{ background: TOOL_COLORS[step.tool] ?? "#7C5CFF" }}
                          >
                            {i + 1}
                          </div>
                          <div>
                            <p className="text-[10px] font-medium" style={{ color: TOOL_COLORS[step.tool] ?? "#7C5CFF" }}>
                              {TOOL_LABELS[step.tool] ?? step.tool}
                            </p>
                            <p className="text-[11px] text-muted-foreground leading-snug">{step.action}</p>
                          </div>
                        </div>
                      ))}
                      <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-border/30">
                        <User className="w-3 h-3 text-muted-foreground" />
                        <span className="text-[10px] text-muted-foreground">Owned by <span className="text-foreground font-medium">{wf.owner}</span></span>
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Org chart types ──────────────────────────────────────────────────────────

interface OrgPerson {
  id: string;
  name: string;
  role: string;
  dept: string | null;
  headcount?: number;
  reports?: OrgPerson[];
}

const ORG_TREE: OrgPerson = {
  id: "p-sarah", name: "Sarah Chen", role: "CEO & Co-Founder", dept: null, headcount: 200,
  reports: [
    {
      id: "p-tyler", name: "Tyler Banks", role: "COO", dept: "ops", headcount: 14,
      reports: [
        { id: "p-leon",   name: "Leon Marsh",  role: "CFO",                dept: "finance",  headcount: 9,  reports: [] },
        { id: "p-dana",   name: "Dana Cho",    role: "Head of People Ops", dept: "hr",       headcount: 8,  reports: [] },
        { id: "p-rachel", name: "Rachel Wu",   role: "Head of CS",         dept: "cs",       headcount: 15, reports: [] },
      ],
    },
    {
      id: "p-priya", name: "Priya Singh", role: "VP Engineering", dept: "engineering", headcount: 75,
      reports: [
        { id: "p-james",  name: "James Koh",      role: "Head of Platform",      dept: "engineering", headcount: 33, reports: [] },
        { id: "p-sw-e1",  name: "Elena Martinez", role: "Eng Manager (Backend)", dept: "engineering", headcount: 13, reports: [] },
        { id: "p-sw-e2",  name: "Kevin Patel",    role: "Eng Manager (Frontend)",dept: "engineering", headcount: 12, reports: [] },
        { id: "p-sw-e3",  name: "Aisha Johnson",  role: "Eng Manager (Mobile)",  dept: "engineering", headcount: 11, reports: [] },
        { id: "p-sw-e4",  name: "Raj Nakamura",   role: "Eng Manager (Infra)",   dept: "engineering", headcount: 11, reports: [] },
      ],
    },
    { id: "p-alex", name: "Alex Rivera", role: "VP Product", dept: "product", headcount: 12, reports: [] },
    {
      id: "p-nina", name: "Nina Okafor", role: "VP Sales", dept: "sales", headcount: 43,
      reports: [
        { id: "p-sam",    name: "Sam Yuen",     role: "Head of Marketing",        dept: "marketing", headcount: 18, reports: [] },
        { id: "p-sal-m1", name: "Tyler Hudson", role: "Sales Manager (West)",     dept: "sales",     headcount: 9,  reports: [] },
        { id: "p-sal-m2", name: "Uma Krishnan", role: "Sales Manager (East)",     dept: "sales",     headcount: 8,  reports: [] },
        { id: "p-sal-m3", name: "Victor Reyes", role: "Sales Manager (Central)",  dept: "sales",     headcount: 8,  reports: [] },
      ],
    },
    {
      id: "p-mara", name: "Mara Voss", role: "Head of Design", dept: "design", headcount: 18,
      reports: [
        { id: "p-des-l1", name: "Zara Ahmed", role: "Lead UX Designer", dept: "design", headcount: 9, reports: [] },
      ],
    },
  ],
};

// ─── Constants ────────────────────────────────────────────────────────────────

const NODE_CONFIG: Record<string, { color: string; bg: string; radius: number }> = {
  tool:     { color: "#7C5CFF", bg: "#7C5CFF22", radius: 20 },
  team:     { color: "#3B82F6", bg: "#3B82F622", radius: 16 },
  person:   { color: "#10B981", bg: "#10B98122", radius: 13 },
  workflow: { color: "#F59E0B", bg: "#F59E0B22", radius: 14 },
  document: { color: "#EC4899", bg: "#EC489922", radius: 13 },
  project:  { color: "#06B6D4", bg: "#06B6D422", radius: 14 },
};

const TYPE_LABELS: Record<string, string> = {
  tool: "Tool", team: "Team", person: "Person",
  workflow: "Workflow", document: "Document", project: "Project",
};

const DEPT_CONFIG: Record<string, { label: string; color: string }> = {
  engineering: { label: "Eng",      color: "#7C5CFF" },
  design:      { label: "Design",   color: "#EC4899" },
  product:     { label: "Product",  color: "#06B6D4" },
  sales:       { label: "Sales",    color: "#F59E0B" },
  marketing:   { label: "Marketing",color: "#10B981" },
  cs:          { label: "CS",       color: "#3B82F6" },
  ops:         { label: "Ops",      color: "#8B5CF6" },
  finance:     { label: "Finance",  color: "#14B8A6" },
  hr:          { label: "People",   color: "#F43F5E" },
  security:    { label: "Security", color: "#EF4444" },
};

const DEPT_FULL: Record<string, string> = {
  engineering: "Engineering",
  design:      "Design",
  product:     "Product",
  sales:       "Sales",
  marketing:   "Marketing",
  cs:          "Customer Success",
  ops:         "Operations",
  finance:     "Finance",
  hr:          "People Ops",
  security:    "Security & IT",
};

function getInitials(label: string): string {
  const words = label.split(" ");
  if (words.length === 1) return label.slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

// ─── Org chart layout ─────────────────────────────────────────────────────────

const CARD_W = 180;
const CARD_H = 86;
const X_GAP = 14;
const LEVEL_H = 136;
const PAD = 40;

function subtreeWidth(node: OrgPerson): number {
  if (!node.reports || node.reports.length === 0) return CARD_W;
  const total = node.reports.reduce((s, c) => s + subtreeWidth(c), 0) + (node.reports.length - 1) * X_GAP;
  return Math.max(CARD_W, total);
}

type Pos = { x: number; y: number };

function layoutNodes(node: OrgPerson, x: number, y: number, result: Map<string, Pos>): void {
  const w = subtreeWidth(node);
  result.set(node.id, { x: x + (w - CARD_W) / 2, y });
  if (node.reports && node.reports.length > 0) {
    let cx = x;
    for (const child of node.reports) {
      const cw = subtreeWidth(child);
      layoutNodes(child, cx, y + LEVEL_H, result);
      cx += cw + X_GAP;
    }
  }
}

function findPerson(root: OrgPerson, id: string): OrgPerson | null {
  if (root.id === id) return root;
  for (const child of root.reports ?? []) {
    const f = findPerson(child, id);
    if (f) return f;
  }
  return null;
}

function collectEdges(node: OrgPerson, result: Array<[string, string]>): void {
  for (const child of node.reports ?? []) {
    result.push([node.id, child.id]);
    collectEdges(child, result);
  }
}

// ─── Org chart card ───────────────────────────────────────────────────────────

function OrgCard({
  person,
  selected,
  onClick,
}: {
  person: OrgPerson;
  selected: boolean;
  onClick: () => void;
}) {
  const color = DEPT_CONFIG[person.dept ?? ""]?.color ?? "#7C5CFF";
  const initials = person.name.split(" ").map((w) => w[0]).join("").toUpperCase();
  const deptLabel = person.dept ? (DEPT_FULL[person.dept] ?? person.dept) : "Company";

  return (
    <button
      onClick={onClick}
      style={{ width: CARD_W, height: CARD_H }}
      className={[
        "relative rounded-xl border text-left p-3 transition-all select-none overflow-hidden",
        selected
          ? "border-primary/60 bg-primary/10 shadow-[0_0_0_1px_rgba(124,92,255,0.25)]"
          : "border-border/50 bg-card/80 hover:border-border hover:bg-card",
      ].join(" ")}
    >
      <div
        className="absolute inset-y-0 left-0 w-0.5 rounded-l-xl"
        style={{ background: color }}
      />
      <div className="flex items-center gap-2 mb-1.5 pl-1.5">
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
          style={{ background: color }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold text-foreground leading-tight truncate">{person.name}</p>
          <p className="text-[10px] text-muted-foreground leading-tight truncate">{person.role}</p>
        </div>
      </div>
      <div className="pl-1.5 flex items-center gap-1.5">
        <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
        <p className="text-[9px] text-muted-foreground truncate">
          {deptLabel}{person.headcount ? ` · ${person.headcount} people` : ""}
        </p>
      </div>
    </button>
  );
}

// ─── Org chart view ───────────────────────────────────────────────────────────

const DEPT_MANAGERS: Record<string, string> = {
  ops:         "Tyler Banks",
  engineering: "Priya Singh",
  product:     "Alex Rivera",
  sales:       "Nina Okafor",
  marketing:   "Sam Yuen",
  design:      "Mara Voss",
  cs:          "Rachel Wu",
  finance:     "Leon Marsh",
  hr:          "Dana Cho",
  security:    "James Koh",
};

function OrgChartView({ personNodes }: { personNodes: GraphNode[] }) {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<GraphNode | null>(null);
  const [openDepts, setOpenDepts] = useState<Set<string>>(
    new Set(Object.keys(DEPT_CONFIG))
  );

  const byDept = useMemo(() => {
    const map: Record<string, GraphNode[]> = {};
    for (const p of personNodes) {
      const d = p.group ?? "other";
      if (!map[d]) map[d] = [];
      map[d].push(p);
    }
    return map;
  }, [personNodes]);

  const filtered = useMemo(() => {
    if (!search) return null;
    const q = search.toLowerCase();
    return personNodes.filter(
      (p) =>
        p.label.toLowerCase().includes(q) ||
        ((p.metadata?.role as string) ?? "").toLowerCase().includes(q) ||
        (DEPT_FULL[p.group ?? ""] ?? "").toLowerCase().includes(q)
    );
  }, [personNodes, search]);

  const toggleDept = (d: string) => {
    setOpenDepts((prev) => {
      const next = new Set(prev);
      if (next.has(d)) next.delete(d);
      else next.add(d);
      return next;
    });
  };

  // Executive row: CEO + direct reports
  const executives: OrgPerson[] = [
    { id: "p-sarah", name: "Sarah Chen", role: "CEO & Co-Founder", dept: null, headcount: 200, reports: [] },
    ...ORG_TREE.reports,
  ];

  return (
    <div className="flex h-full overflow-hidden">
      {/* ── Main scroll area ── */}
      <div className="flex-1 overflow-y-auto bg-[#070b14]">

        {/* Executive leadership strip */}
        <div className="px-8 pt-6 pb-5 border-b border-border/20">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            Executive Leadership
          </p>
          <div className="flex flex-wrap gap-2">
            {executives.map((exec) => {
              const color = DEPT_CONFIG[exec.dept ?? ""]?.color ?? "#7C5CFF";
              const initials = exec.name.split(" ").map((w) => w[0]).join("").toUpperCase();
              return (
                <div
                  key={exec.id}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl border border-border/40 bg-card/60"
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                    style={{ background: color }}
                  >
                    {initials}
                  </div>
                  <div>
                    <p className="text-[12px] font-semibold text-foreground leading-tight">{exec.name}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight">{exec.role}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Search bar */}
        <div className="px-8 py-4 flex items-center gap-3 sticky top-0 bg-[#070b14]/95 backdrop-blur-sm z-10 border-b border-border/10">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
            <input
              type="text"
              placeholder={`Search all ${personNodes.length} people…`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-8 pl-8 pr-8 text-[12px] bg-background/50 border border-border/50 rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/50"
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
          {search && filtered && (
            <span className="text-[11px] text-muted-foreground shrink-0">
              {filtered.length} result{filtered.length !== 1 ? "s" : ""}
            </span>
          )}
          {!search && (
            <span className="text-[11px] text-muted-foreground shrink-0">
              {personNodes.length} people · {Object.keys(byDept).length} departments
            </span>
          )}
        </div>

        <div className="px-8 py-5 space-y-3 pb-12">
          {/* Search results */}
          {filtered ? (
            <div className="grid gap-1.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}>
              {filtered.map((p) => {
                const color = DEPT_CONFIG[p.group ?? ""]?.color ?? "#10B981";
                const initials = p.label.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();
                const isSelected = selected?.id === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setSelected(isSelected ? null : p)}
                    className={[
                      "flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all",
                      isSelected
                        ? "border-primary/50 bg-primary/10"
                        : "border-border/30 bg-card/30 hover:bg-card/60 hover:border-border/60",
                    ].join(" ")}
                  >
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                      style={{ backgroundColor: color }}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium text-foreground truncate">{p.label}</p>
                      <p className="text-[9px] text-muted-foreground truncate">{p.metadata?.role as string}</p>
                      <p className="text-[9px] truncate" style={{ color }}>{DEPT_FULL[p.group ?? ""] ?? p.group}</p>
                    </div>
                  </button>
                );
              })}
              {filtered.length === 0 && (
                <p className="text-sm text-muted-foreground col-span-full py-8 text-center">No people match "{search}"</p>
              )}
            </div>
          ) : (
            /* Department accordions */
            Object.entries(DEPT_CONFIG).map(([deptKey, cfg]) => {
              const people = byDept[deptKey] ?? [];
              if (people.length === 0) return null;
              const open = openDepts.has(deptKey);
              const manager = DEPT_MANAGERS[deptKey];

              return (
                <div key={deptKey} className="rounded-xl border border-border/30 overflow-hidden">
                  {/* Dept header */}
                  <button
                    onClick={() => toggleDept(deptKey)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-card/60 hover:bg-card/80 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: cfg.color }} />
                      <span className="text-sm font-semibold text-foreground">
                        {DEPT_FULL[deptKey] ?? cfg.label}
                      </span>
                      {manager && (
                        <span className="text-[11px] text-muted-foreground hidden sm:inline">
                          · {manager}
                        </span>
                      )}
                      <span
                        className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: cfg.color + "22", color: cfg.color }}
                      >
                        {people.length}
                      </span>
                    </div>
                    <ChevronDown
                      className={[
                        "w-4 h-4 text-muted-foreground transition-transform duration-200 shrink-0",
                        open ? "" : "-rotate-90",
                      ].join(" ")}
                    />
                  </button>

                  {/* People grid */}
                  {open && (
                    <div
                      className="p-3 grid gap-1.5"
                      style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}
                    >
                      {people.map((p) => {
                        const initials = p.label.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();
                        const isSelected = selected?.id === p.id;
                        const isManager = p.label === manager;
                        return (
                          <button
                            key={p.id}
                            onClick={() => setSelected(isSelected ? null : p)}
                            className={[
                              "flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-all",
                              isSelected
                                ? "border-primary/50 bg-primary/10"
                                : "border-border/30 bg-card/30 hover:bg-card/60 hover:border-border/60",
                            ].join(" ")}
                          >
                            <div
                              className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                              style={{ backgroundColor: cfg.color }}
                            >
                              {initials}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <p className="text-[11px] font-medium text-foreground truncate">{p.label}</p>
                                {isManager && (
                                  <span
                                    className="text-[8px] font-semibold px-1 py-0.5 rounded shrink-0"
                                    style={{ backgroundColor: cfg.color + "30", color: cfg.color }}
                                  >
                                    LEAD
                                  </span>
                                )}
                              </div>
                              <p className="text-[9px] text-muted-foreground truncate">{p.metadata?.role as string}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ── Person detail panel ── */}
      <AnimatePresence>
        {selected && (
          <motion.aside
            initial={{ x: 280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 280, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            className="w-64 border-l border-border/50 bg-background/95 backdrop-blur-xl overflow-y-auto shrink-0"
          >
            <div className="p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-[13px] font-bold text-white shrink-0"
                    style={{ backgroundColor: DEPT_CONFIG[selected.group ?? ""]?.color ?? "#7C5CFF" }}
                  >
                    {selected.label.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-foreground leading-tight">{selected.label}</h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{selected.metadata?.role as string}</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="p-1 hover:bg-muted rounded-md transition-colors shrink-0"
                >
                  <X className="w-3.5 h-3.5 text-muted-foreground" />
                </button>
              </div>

              <div className="rounded-lg border border-border/50 p-3 space-y-2">
                <div>
                  <p className="text-[10px] text-muted-foreground mb-0.5">Department</p>
                  <p className="text-xs font-medium text-foreground">
                    {DEPT_FULL[selected.group ?? ""] ?? selected.group ?? "—"}
                  </p>
                </div>
                {DEPT_MANAGERS[selected.group ?? ""] && (
                  <div>
                    <p className="text-[10px] text-muted-foreground mb-0.5">Manager</p>
                    <p className="text-xs font-medium text-foreground">
                      {DEPT_MANAGERS[selected.group ?? ""]}
                    </p>
                  </div>
                )}
              </div>

              {/* Team-mates */}
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                  Team ({(byDept[selected.group ?? ""] ?? []).length})
                </p>
                <div className="space-y-1">
                  {(byDept[selected.group ?? ""] ?? [])
                    .filter((p) => p.id !== selected.id)
                    .slice(0, 8)
                    .map((p) => {
                      const color = DEPT_CONFIG[p.group ?? ""]?.color ?? "#7C5CFF";
                      return (
                        <button
                          key={p.id}
                          onClick={() => setSelected(p)}
                          className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-muted/40 transition-colors text-left"
                        >
                          <div
                            className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-white shrink-0"
                            style={{ backgroundColor: color }}
                          >
                            {p.label.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] font-medium text-foreground truncate">{p.label}</p>
                            <p className="text-[9px] text-muted-foreground truncate">{p.metadata?.role as string}</p>
                          </div>
                        </button>
                      );
                    })}
                  {(byDept[selected.group ?? ""] ?? []).length > 9 && (
                    <p className="text-[10px] text-muted-foreground px-2 pt-1">
                      +{(byDept[selected.group ?? ""] ?? []).length - 9} more
                    </p>
                  )}
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Graph view ───────────────────────────────────────────────────────────────

export default function Brain() {
  const { data: graphData, isLoading } = useGetBrainGraph();
  const { data: suggestions } = useGetBrainSuggestions();

  const [view, setView] = useState<"graph" | "org" | "workflows" | "capture" | "knowledge">("graph");
  const [search, setSearch] = useState("");
  const [selectedNode, setSelectedNode] = useState<SelectedNode | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [deptFilter, setDeptFilter] = useState<string | null>(null);
  const [requestedTools, setRequestedTools] = useState<Set<string>>(new Set());
  const [showEdges, setShowEdges] = useState(true);
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showSuggestionsPanel, setShowSuggestionsPanel] = useState(true);
  const showEdgesRef = useRef(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<GraphNode[]>([]);
  const edgesRef = useRef<GraphEdge[]>([]);
  const simRef = useRef<ReturnType<typeof forceSimulation<GraphNode>> | null>(null);
  const animFrameRef = useRef<number>(0);
  const particleRef = useRef(0);

  // State refs — avoids setState during tight loops (eliminates React re-render jitter)
  const zoomRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const hoveredRef = useRef<string | null>(null);
  const selectedIdRef = useRef<string | null>(null);
  const deptFilterRef = useRef<string | null>(null);
  const simSettledRef = useRef(false);
  const interactingRef = useRef(false);

  const dragRef = useRef({ active: false, startX: 0, startY: 0, moved: false, offsetX: 0, offsetY: 0 });

  useEffect(() => { deptFilterRef.current = deptFilter; }, [deptFilter]);

  // ─── Canvas resize ──────────────────────────────────────────────────────────

  useEffect(() => {
    const el = containerRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    const resize = () => { canvas.width = el.clientWidth; canvas.height = el.clientHeight; };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ─── Draw ───────────────────────────────────────────────────────────────────

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const zoom = zoomRef.current;
    const off = offsetRef.current;
    const hovered = hoveredRef.current;
    const selectedId = selectedIdRef.current;
    const dept = deptFilterRef.current;
    const nodes = nodesRef.current;
    const edges = edgesRef.current;
    const showEdges = showEdgesRef.current;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#070b14";
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = "rgba(255,255,255,0.025)";
    ctx.lineWidth = 1;
    const gs = 60;
    for (let x = ((off.x % gs) + w / 2) % gs; x < w; x += gs) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = ((off.y % gs) + h / 2) % gs; y < h; y += gs) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    ctx.save();
    ctx.translate(w / 2 + off.x, h / 2 + off.y);
    ctx.scale(zoom, zoom);

    const focusId = selectedId ?? hovered;
    const neighborIds = new Set<string>();
    if (focusId) {
      edges.forEach((e) => {
        const src = typeof e.source === "object" ? (e.source as GraphNode).id : e.source as string;
        const tgt = typeof e.target === "object" ? (e.target as GraphNode).id : e.target as string;
        if (src === focusId) neighborIds.add(tgt);
        if (tgt === focusId) neighborIds.add(src);
      });
    }

    const deptNodeIds = dept
      ? new Set(nodes.filter((n) => n.group === dept).map((n) => n.id))
      : null;

    particleRef.current = (particleRef.current + 0.005) % 1;

    // ── Edges ──
    if (showEdges) {
      // Pass 1: non-reporting edges (tool usage, membership, etc.)
      edges.forEach((e) => {
        if (e.label === "→") return; // drawn in pass 2
        const src = typeof e.source === "object" ? e.source as GraphNode : nodes.find((n) => n.id === e.source);
        const tgt = typeof e.target === "object" ? e.target as GraphNode : nodes.find((n) => n.id === e.target);
        if (!src || !tgt || src.x == null || tgt.x == null) return;

        const isConnected = focusId ? (src.id === focusId || tgt.id === focusId) : true;

        let alpha: number;
        if (dept) {
          alpha = (deptNodeIds!.has(src.id) || deptNodeIds!.has(tgt.id)) ? (e.active ? 0.55 : 0.15) : 0.02;
        } else {
          alpha = focusId ? (isConnected ? 0.6 : 0.03) : (e.active ? 0.22 : 0.07);
        }

        ctx.beginPath();
        ctx.moveTo(src.x!, src.y!);
        ctx.lineTo(tgt.x!, tgt.y!);
        ctx.strokeStyle = e.active ? `rgba(124,92,255,${alpha})` : `rgba(100,110,135,${alpha})`;
        ctx.lineWidth = isConnected && e.active ? 1.5 : 0.8;
        ctx.stroke();

        // Edge label
        if (isConnected && e.label && e.active && alpha > 0.3) {
          const mx = (src.x! + tgt.x!) / 2;
          const my = (src.y! + tgt.y!) / 2;
          ctx.font = "8px Inter, sans-serif";
          ctx.textAlign = "center";
          ctx.fillStyle = `rgba(180,180,200,${alpha * 0.8})`;
          ctx.fillText(e.label, mx, my - 4);
        }

        // Particle on active connected edges
        if (e.active && isConnected && alpha > 0.3) {
          const t = particleRef.current;
          const px = src.x! + (tgt.x! - src.x!) * t;
          const py = src.y! + (tgt.y! - src.y!) * t;
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(124,92,255,0.9)";
          ctx.shadowColor = "#7C5CFF";
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      // Pass 2: reporting edges ("→") — always rendered on top, bright and thick
      edges.forEach((e) => {
        if (e.label !== "→") return;
        const src = typeof e.source === "object" ? e.source as GraphNode : nodes.find((n) => n.id === e.source);
        const tgt = typeof e.target === "object" ? e.target as GraphNode : nodes.find((n) => n.id === e.target);
        if (!src || !tgt || src.x == null || tgt.x == null) return;

        const isConnected = focusId ? (src.id === focusId || tgt.id === focusId || neighborIds.has(src.id) || neighborIds.has(tgt.id)) : true;

        let alpha: number;
        if (dept) {
          alpha = (deptNodeIds!.has(src.id) && deptNodeIds!.has(tgt.id)) ? 0.75 : 0.04;
        } else {
          alpha = focusId ? (isConnected ? 0.9 : 0.05) : 0.55;
        }

        // Draw a glowing reporting line
        ctx.beginPath();
        ctx.moveTo(src.x!, src.y!);
        ctx.lineTo(tgt.x!, tgt.y!);
        ctx.strokeStyle = `rgba(160,130,255,${alpha})`;
        ctx.lineWidth = focusId && isConnected ? 2.5 : 1.8;
        ctx.stroke();

        // Particle: flows from report (tgt) → manager (src)
        if (alpha > 0.2) {
          const t = 1 - particleRef.current;
          const px = src.x! + (tgt.x! - src.x!) * t;
          const py = src.y! + (tgt.y! - src.y!) * t;
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(200,180,255,${Math.min(alpha + 0.1, 1)})`;
          ctx.shadowColor = "#a78bfa";
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });
    }

    // ── Nodes ──
    nodes.forEach((node) => {
      if (node.x == null || node.y == null) return;
      const cfg = NODE_CONFIG[node.type] ?? NODE_CONFIG.tool;
      const isHovered = node.id === hovered;
      const isSelected = node.id === selectedId;
      const isNeighbor = neighborIds.has(node.id);
      const isFocused = isHovered || isSelected;

      let isDimmed: boolean;
      if (dept) {
        isDimmed = node.group !== dept && !isNeighbor && !isFocused;
      } else if (focusId) {
        isDimmed = !isFocused && !isNeighbor;
      } else {
        isDimmed = false;
      }

      const alpha = isDimmed ? 0.1 : 1;
      const r = cfg.radius;

      ctx.save();
      ctx.globalAlpha = alpha;

      // Selection ring
      if (isSelected) {
        ctx.beginPath();
        ctx.arc(node.x!, node.y!, r + 7, 0, Math.PI * 2);
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = alpha * 0.35;
        ctx.stroke();
        ctx.globalAlpha = alpha;
      }

      // Dept highlight ring
      if (dept && node.group === dept && !isFocused) {
        const dc = DEPT_CONFIG[dept];
        if (dc) {
          ctx.beginPath();
          ctx.arc(node.x!, node.y!, r + 4, 0, Math.PI * 2);
          ctx.strokeStyle = dc.color + "55";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }

      ctx.shadowColor = isFocused ? cfg.color : "transparent";
      ctx.shadowBlur = isFocused ? 16 : 0;

      ctx.beginPath();
      ctx.arc(node.x!, node.y!, r, 0, Math.PI * 2);
      ctx.fillStyle = isFocused ? cfg.color + "55" : cfg.bg;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(node.x!, node.y!, r, 0, Math.PI * 2);
      ctx.strokeStyle = isFocused ? cfg.color : cfg.color + "99";
      ctx.lineWidth = isFocused ? 2.5 : 1.5;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Initials
      ctx.font = `bold ${Math.max(8, r * 0.6)}px Inter, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isFocused ? "#fff" : cfg.color;
      ctx.globalAlpha = alpha * (isFocused ? 1 : 0.9);
      ctx.fillText(getInitials(node.label), node.x!, node.y!);

      // Label below node (fixed 11px in world-space so it scales with zoom)
      ctx.font = `${isFocused ? "600 " : ""}11px Inter, sans-serif`;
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

  // ─── RAF loop — only runs when needed ───────────────────────────────────────

  const startLoop = useCallback(() => {
    if (animFrameRef.current) return;
    const loop = () => {
      draw();
      const stillRunning = !simSettledRef.current || interactingRef.current;
      if (stillRunning) {
        animFrameRef.current = requestAnimationFrame(loop);
      } else {
        animFrameRef.current = 0;
      }
    };
    animFrameRef.current = requestAnimationFrame(loop);
  }, [draw]);

  // ─── Simulation setup ───────────────────────────────────────────────────────

  useEffect(() => {
    if (!graphData) return;

    const filteredNodes: GraphNode[] = (graphData.nodes as GraphNode[]).filter(
      (n) => search === "" || n.label.toLowerCase().includes(search.toLowerCase())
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
    animFrameRef.current = 0;
    simSettledRef.current = false;

    // ── Hierarchy layout: BFS over "→" (reporting) edges ──────────────────────
    const reportingEdges = filteredEdges.filter((e) => e.label === "→");

    // parent map: child id → manager id (source=manager, target=report)
    const parentMap = new Map<string, string>();
    reportingEdges.forEach((e) => {
      const srcId = typeof e.source === "object" ? (e.source as GraphNode).id : (e.source as string);
      const tgtId = typeof e.target === "object" ? (e.target as GraphNode).id : (e.target as string);
      parentMap.set(tgtId, srcId);
    });

    const personNodes = nodes.filter((n) => n.type === "person");
    const ceoNode = personNodes.find((n) => !parentMap.has(n.id));

    const depthMap = new Map<string, number>();  // node id → hierarchy depth
    const branchMap = new Map<string, string>(); // node id → VP-branch id

    if (ceoNode) {
      depthMap.set(ceoNode.id, 0);
      const queue: string[] = [ceoNode.id];
      while (queue.length > 0) {
        const cur = queue.shift()!;
        const depth = depthMap.get(cur)!;
        reportingEdges.forEach((e) => {
          const srcId = typeof e.source === "object" ? (e.source as GraphNode).id : (e.source as string);
          const tgtId = typeof e.target === "object" ? (e.target as GraphNode).id : (e.target as string);
          if (srcId === cur && !depthMap.has(tgtId)) {
            depthMap.set(tgtId, depth + 1);
            // VP-level nodes (depth 1) start their own branch; everyone below inherits it
            branchMap.set(tgtId, depth === 0 ? tgtId : (branchMap.get(cur) ?? tgtId));
            queue.push(tgtId);
          }
        });
      }
    }

    // Y target per depth: CEO at top, ICs at bottom (wide spacing for clarity)
    const depthYTarget: Record<number, number> = { 0: -600, 1: -370, 2: -110, 3: 180, 4: 430 };

    // X target per VP-branch: spread branches evenly with generous spacing
    const vpBranches = [...new Set(branchMap.values())];
    const xSpacing = 650;
    const branchXTarget = new Map<string, number>();
    vpBranches.forEach((vpId, i) => {
      branchXTarget.set(vpId, (i - (vpBranches.length - 1) / 2) * xSpacing);
    });

    const sim = forceSimulation<GraphNode>(nodes)
      .force("link", forceLink<GraphNode, GraphEdge>(filteredEdges).id((d) => d.id).distance(90).strength((e) => {
        // Weaken reporting-edge link pull so hierarchy forces dominate
        const edge = e as GraphEdge;
        return edge.label === "→" ? 0.15 : 0.4;
      }))
      .force("charge", forceManyBody().strength(-280))
      .force("center", forceCenter(0, 0).strength(0.02))
      .force("collide", forceCollide<GraphNode>((d) => {
        const cfg = NODE_CONFIG[d.type] ?? NODE_CONFIG.tool;
        return cfg.radius + 20;
      }))
      // Vertical hierarchy: strongly push each person to their depth row
      .force("hier-y", forceY<GraphNode>((d) => {
        if (d.type !== "person") return 0;
        const depth = depthMap.get(d.id) ?? 3;
        return depthYTarget[Math.min(depth, 4)] ?? 400;
      }).strength((d) => (d.type === "person" ? 0.9 : 0.0)))
      // Horizontal grouping: cluster each person into their VP-branch column
      .force("hier-x", forceX<GraphNode>((d) => {
        if (d.type !== "person") return 0;
        const branch = branchMap.get(d.id);
        if (!branch) return 0; // CEO stays near center
        return branchXTarget.get(branch) ?? 0;
      }).strength((d) => {
        if (d.type !== "person") return 0;
        const depth = depthMap.get(d.id) ?? 3;
        return depth === 0 ? 0 : depth === 1 ? 0.12 : 0.55;
      }))
      .alphaDecay(0.02);

    sim.on("end", () => {
      simSettledRef.current = true;
      // Auto-fit: zoom + pan so all person nodes are visible
      const canvas = canvasRef.current;
      if (canvas && depthMap.size > 0) {
        const personNds = nodesRef.current.filter((n) => n.type === "person" && n.x != null && n.y != null);
        if (personNds.length > 0) {
          const xs = personNds.map((n) => n.x!);
          const ys = personNds.map((n) => n.y!);
          const minX = Math.min(...xs), maxX = Math.max(...xs);
          const minY = Math.min(...ys), maxY = Math.max(...ys);
          const pad = 80;
          const scaleX = (canvas.width - pad * 2) / (maxX - minX || 1);
          const scaleY = (canvas.height - pad * 2) / (maxY - minY || 1);
          const newZoom = Math.min(scaleX, scaleY, 0.9);
          zoomRef.current = newZoom;
          offsetRef.current = {
            x: -((minX + maxX) / 2) * newZoom,
            y: -((minY + maxY) / 2) * newZoom,
          };
        }
      }
      draw();
    });

    // Start zoomed out so the hierarchy is visible while settling
    zoomRef.current = 0.45;
    offsetRef.current = { x: 0, y: 60 };

    simRef.current = sim;
    nodesRef.current = nodes;
    edgesRef.current = filteredEdges;

    startLoop();

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = 0;
      sim.stop();
    };
  }, [graphData, search, draw, startLoop]);

  // ─── Hit test ───────────────────────────────────────────────────────────────

  const getNodeAt = useCallback((clientX: number, clientY: number): GraphNode | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = (clientX - rect.left - canvas.width / 2 - offsetRef.current.x) / zoomRef.current;
    const my = (clientY - rect.top - canvas.height / 2 - offsetRef.current.y) / zoomRef.current;
    let best: GraphNode | null = null;
    let bestDist = Infinity;
    for (const n of nodesRef.current) {
      if (n.x == null || n.y == null) continue;
      const dx = n.x - mx, dy = n.y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const cfg = NODE_CONFIG[n.type] ?? NODE_CONFIG.tool;
      if (dist < cfg.radius + 8 && dist < bestDist) { best = n; bestDist = dist; }
    }
    return best;
  }, []);

  // ─── Mouse handlers ─────────────────────────────────────────────────────────

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const d = dragRef.current;
    if (d.active) {
      const dx = e.clientX - d.startX;
      const dy = e.clientY - d.startY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) d.moved = true;
      // Only update ref — no setState to avoid React re-renders during pan
      offsetRef.current = { x: d.offsetX + dx, y: d.offsetY + dy };
      startLoop();
      return;
    }
    const node = getNodeAt(e.clientX, e.clientY);
    const id = node?.id ?? null;
    if (id !== hoveredRef.current) {
      hoveredRef.current = id;
      setHoveredNodeId(id); // needed to trigger side panel re-render
      interactingRef.current = !!id;
      if (id) startLoop();
    }
    if (canvasRef.current) canvasRef.current.style.cursor = node ? "pointer" : "grab";
  }, [getNodeAt, startLoop]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      offsetX: offsetRef.current.x,
      offsetY: offsetRef.current.y,
    };
    interactingRef.current = true;
    startLoop();
    if (canvasRef.current) canvasRef.current.style.cursor = "grabbing";
  }, [startLoop]);

  const handleMouseUp = useCallback(() => {
    dragRef.current.active = false;
    interactingRef.current = !!hoveredRef.current;
    if (canvasRef.current) canvasRef.current.style.cursor = "grab";
    // Draw once to ensure final state
    draw();
  }, [draw]);

  const handleClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (dragRef.current.moved) return;
    const node = getNodeAt(e.clientX, e.clientY);
    if (!node) {
      selectedIdRef.current = null;
      setSelectedNode(null);
      return;
    }

    const connections = edgesRef.current
      .flatMap((edge) => {
        const src = typeof edge.source === "object" ? (edge.source as GraphNode).id : edge.source as string;
        const tgt = typeof edge.target === "object" ? (edge.target as GraphNode).id : edge.target as string;
        if (src === node.id) return [tgt];
        if (tgt === node.id) return [src];
        return [];
      });

    const connectedLabels = [...new Set(connections)].map(
      (id) => nodesRef.current.find((n) => n.id === id)?.label ?? id
    );

    selectedIdRef.current = node.id;
    setSelectedNode({ id: node.id, label: node.label, type: node.type, group: node.group, metadata: node.metadata, connections: connectedLabels });
    interactingRef.current = true;
    startLoop();
  }, [getNodeAt, startLoop]);

  const handleWheel = useCallback((e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    // Update ref only — no setState avoids jitter during continuous zoom
    zoomRef.current = Math.min(3, Math.max(0.25, zoomRef.current * (e.deltaY > 0 ? 0.9 : 1.1)));
    startLoop();
  }, [startLoop]);

  const handleMouseLeave = useCallback(() => {
    dragRef.current.active = false;
    hoveredRef.current = null;
    setHoveredNodeId(null);
    interactingRef.current = false;
    draw();
    if (canvasRef.current) canvasRef.current.style.cursor = "grab";
  }, [draw]);

  const resetView = () => {
    zoomRef.current = 1;
    offsetRef.current = { x: 0, y: 0 };
    startLoop();
  };

  const closePanel = () => {
    selectedIdRef.current = null;
    setSelectedNode(null);
    interactingRef.current = false;
    draw();
  };

  const toggleDept = (group: string) => {
    setDeptFilter((prev) => {
      const next = prev === group ? null : group;
      deptFilterRef.current = next;
      return next;
    });
    selectedIdRef.current = null;
    setSelectedNode(null);
    startLoop();
  };

  const deptTools = deptFilter && graphData
    ? (graphData.nodes as GraphNode[]).filter((n) => n.type === "tool" && n.group === deptFilter)
    : [];
  const deptTeam = deptFilter && graphData
    ? (graphData.nodes as GraphNode[]).find((n) => n.type === "team" && n.group === deptFilter)
    : null;

  const showDeptPanel = !!deptFilter && !selectedNode;
  const showNodePanel = !!selectedNode;

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="flex flex-col h-full bg-[#070b14]">
      {/* View toggle bar */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border/30 bg-background/60 backdrop-blur shrink-0">
        <button
          onClick={() => setView("graph")}
          className={[
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
            view === "graph"
              ? "bg-primary/15 text-primary border border-primary/25"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          ].join(" ")}
        >
          <Network className="w-3.5 h-3.5" />
          Tool Graph
        </button>
        <button
          onClick={() => setView("org")}
          className={[
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
            view === "org"
              ? "bg-primary/15 text-primary border border-primary/25"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          ].join(" ")}
        >
          <Building2 className="w-3.5 h-3.5" />
          Org Chart
        </button>
        <button
          onClick={() => setView("workflows")}
          className={[
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
            view === "workflows"
              ? "bg-primary/15 text-primary border border-primary/25"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          ].join(" ")}
        >
          <Zap className="w-3.5 h-3.5" />
          Workflows
        </button>
        <button
          onClick={() => setView("capture")}
          className={[
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
            view === "capture"
              ? "bg-primary/15 text-primary border border-primary/25"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          ].join(" ")}
        >
          <Radio className="w-3.5 h-3.5" />
          Capture
        </button>
        <button
          onClick={() => setView("knowledge")}
          className={[
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
            view === "knowledge"
              ? "bg-primary/15 text-primary border border-primary/25"
              : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
          ].join(" ")}
        >
          <BookMarked className="w-3.5 h-3.5" />
          Knowledge
        </button>
      </div>

      {/* Content area */}
      <div className="flex-1 overflow-hidden">
        {view === "capture" ? (
          <BrainCapture />
        ) : view === "knowledge" ? (
          <BrainKnowledge />
        ) : view === "workflows" ? (
          <WorkflowsView />
        ) : view === "org" ? (
          <OrgChartView personNodes={(graphData?.nodes as GraphNode[] ?? []).filter((n) => n.type === "person")} />
        ) : (
          <div className="flex h-full relative overflow-hidden">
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
                className="absolute inset-0 cursor-grab"
                onMouseMove={handleMouseMove}
                onMouseDown={handleMouseDown}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
                onClick={handleClick}
                onWheel={handleWheel}
              />

              {/* Top overlay controls */}
              <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-4 pointer-events-none z-10">
                {/* Left: controls panel or toggle button */}
                {showLeftPanel ? (
                  <div className="pointer-events-auto bg-background/80 backdrop-blur-xl border border-border/50 rounded-xl p-4 shadow-xl w-72 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h1 className="text-sm font-bold text-foreground">Tool Graph</h1>
                        <p className="text-[11px] text-muted-foreground">Click any node to explore</p>
                      </div>
                      <button
                        onClick={() => setShowLeftPanel(false)}
                        className="p-1.5 rounded-lg hover:bg-muted/70 text-muted-foreground hover:text-foreground transition-colors"
                        title="Collapse panel"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Dept pills */}
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground mb-1.5">Filter by department</p>
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(DEPT_CONFIG).map(([group, cfg]) => {
                          const active = deptFilter === group;
                          return (
                            <button
                              key={group}
                              onClick={() => toggleDept(group)}
                              className="text-[10px] px-2 py-0.5 rounded-full border transition-all font-medium"
                              style={{
                                color: active ? "#fff" : cfg.color,
                                backgroundColor: active ? cfg.color : cfg.color + "15",
                                borderColor: active ? cfg.color : cfg.color + "40",
                              }}
                            >
                              {cfg.label}
                            </button>
                          );
                        })}
                        {deptFilter && (
                          <button
                            onClick={() => { setDeptFilter(null); deptFilterRef.current = null; startLoop(); }}
                            className="text-[10px] px-2 py-0.5 rounded-full border border-border/40 text-muted-foreground hover:text-foreground transition-colors"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Search */}
                    <div className="relative">
                      <Input
                        placeholder="Search nodes..."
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
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cfg.color, opacity: 0.85 }} />
                          {TYPE_LABELS[type]}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowLeftPanel(true)}
                    className="pointer-events-auto w-8 h-8 rounded-lg bg-background/80 backdrop-blur border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background transition-all shadow-xl"
                    title="Show controls"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Right: Stack Gaps */}
                {suggestions && suggestions.length > 0 && !deptFilter && (
                  <div className="pointer-events-auto flex flex-col gap-1.5 items-end">
                    {showSuggestionsPanel ? (
                      <div className="bg-background/80 backdrop-blur-xl border border-primary/20 rounded-xl p-4 shadow-xl w-64 space-y-2">
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-primary" />
                            <p className="text-xs font-semibold text-primary">Stack Gaps</p>
                          </div>
                          <button
                            onClick={() => setShowSuggestionsPanel(false)}
                            className="p-1 rounded-md hover:bg-muted/70 text-muted-foreground hover:text-foreground transition-colors"
                            title="Hide Stack Gaps"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                        {suggestions.slice(0, 3).map((p) => (
                          <Link key={p.id} href={`/product/${p.slug}`}>
                            <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-primary/10 border border-transparent hover:border-primary/20 transition-colors cursor-pointer">
                              <div className="w-6 h-6 rounded bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary shrink-0">
                                {(p.name ?? "").slice(0, 2)}
                              </div>
                              <div>
                                <p className="text-xs font-medium text-foreground">{p.name}</p>
                                <p className="text-[10px] text-muted-foreground line-clamp-1">{p.tagline}</p>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <button
                        onClick={() => setShowSuggestionsPanel(true)}
                        className="bg-background/80 backdrop-blur-xl border border-primary/20 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 shadow-xl hover:bg-background/90 transition-all"
                        title="Show Stack Gaps"
                      >
                        <Sparkles className="w-3 h-3 text-primary" />
                        <span className="text-[10px] font-medium text-primary">Stack Gaps</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Bottom-right: zoom controls */}
              <div className="absolute bottom-4 right-4 flex flex-col gap-1.5 z-10">
                <button
                  onClick={() => { zoomRef.current = Math.min(3, zoomRef.current * 1.2); startLoop(); }}
                  className="w-8 h-8 rounded-lg bg-background/80 backdrop-blur border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background transition-all text-sm font-bold"
                >+</button>
                <button
                  onClick={() => { zoomRef.current = Math.max(0.25, zoomRef.current * 0.8); startLoop(); }}
                  className="w-8 h-8 rounded-lg bg-background/80 backdrop-blur border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background transition-all text-sm font-bold"
                >−</button>
                <button
                  onClick={resetView}
                  className="w-8 h-8 rounded-lg bg-background/80 backdrop-blur border border-border/50 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background transition-all"
                  title="Reset view"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => { const next = !showEdges; setShowEdges(next); showEdgesRef.current = next; startLoop(); }}
                  className={["w-8 h-8 rounded-lg backdrop-blur border flex items-center justify-center transition-all",
                    showEdges
                      ? "bg-background/80 border-border/50 text-muted-foreground hover:text-foreground hover:bg-background"
                      : "bg-primary/15 border-primary/40 text-primary hover:bg-primary/25"
                  ].join(" ")}
                  title={showEdges ? "Hide connections" : "Show connections"}
                >
                  {showEdges ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Dept sidebar */}
            <AnimatePresence>
              {showDeptPanel && deptFilter && (
                <motion.aside
                  key="dept-panel"
                  initial={{ x: 320, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 320, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 36 }}
                  className="w-72 border-l border-border/50 bg-background/95 backdrop-blur-xl overflow-y-auto shrink-0"
                >
                  <div className="p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-sm" style={{ color: DEPT_CONFIG[deptFilter]?.color }}>
                          {DEPT_FULL[deptFilter] ?? deptFilter}
                        </h3>
                        {deptTeam && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {(deptTeam.metadata?.headcount as number)} people · {deptTeam.metadata?.budget as string}
                          </p>
                        )}
                      </div>
                      <button onClick={() => { setDeptFilter(null); deptFilterRef.current = null; }} className="p-1 hover:bg-muted rounded-md">
                        <X className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </div>

                    {deptTeam && (
                      <div className="rounded-lg border border-border/50 p-3">
                        <p className="text-[10px] text-muted-foreground mb-0.5">Team lead</p>
                        <p className="text-xs font-medium text-foreground">{deptTeam.metadata?.lead as string}</p>
                      </div>
                    )}

                    {deptTools.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                          Stack ({deptTools.length})
                        </p>
                        <div className="space-y-1.5">
                          {deptTools.map((tool) => (
                            <div key={tool.id} className="flex items-center justify-between p-2.5 rounded-lg border border-border/40 bg-card/50">
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded bg-primary/20 flex items-center justify-center">
                                  <Wrench className="w-2.5 h-2.5 text-primary" />
                                </div>
                                <div>
                                  <p className="text-xs font-medium text-foreground">{tool.label}</p>
                                  <p className="text-[9px] text-muted-foreground">{tool.metadata?.users as number} users</p>
                                </div>
                              </div>
                              <p className="text-[10px] text-muted-foreground">{tool.metadata?.spend as string}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.aside>
              )}
            </AnimatePresence>

            {/* Node detail sidebar */}
            <AnimatePresence>
              {showNodePanel && selectedNode && (
                <motion.aside
                  key="node-panel"
                  initial={{ x: 320, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  exit={{ x: 320, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 36 }}
                  className="w-72 border-l border-border/50 bg-background/95 backdrop-blur-xl overflow-y-auto shrink-0"
                >
                  <div className="p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                          style={{ backgroundColor: (NODE_CONFIG[selectedNode.type] ?? NODE_CONFIG.tool).color + "22" }}
                        >
                          <span style={{ color: (NODE_CONFIG[selectedNode.type] ?? NODE_CONFIG.tool).color }}>
                            {selectedNode.type === "tool" ? <Wrench className="w-4 h-4" /> :
                             selectedNode.type === "team" || selectedNode.type === "person" ? <Users className="w-4 h-4" /> :
                             selectedNode.type === "workflow" ? <GitBranch className="w-4 h-4" /> :
                             selectedNode.type === "document" ? <FileText className="w-4 h-4" /> :
                             <Folder className="w-4 h-4" />}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-sm text-foreground">{selectedNode.label}</h3>
                          <p className="text-[10px] text-muted-foreground capitalize">
                            {TYPE_LABELS[selectedNode.type] ?? selectedNode.type} · {DEPT_FULL[selectedNode.group] ?? selectedNode.group}
                          </p>
                        </div>
                      </div>
                      <button onClick={closePanel} className="p-1 hover:bg-muted rounded-md transition-colors">
                        <X className="w-3.5 h-3.5 text-muted-foreground" />
                      </button>
                    </div>

                    {/* Metadata */}
                    {selectedNode.metadata && Object.keys(selectedNode.metadata).length > 0 && (
                      <div className="grid grid-cols-2 gap-2">
                        {Object.entries(selectedNode.metadata).map(([k, v]) => {
                          if (k === "logoUrl" || k === "tools" || Array.isArray(v)) return null;
                          return (
                            <div key={k} className="rounded-lg border border-border/50 p-2.5">
                              <p className="text-[9px] text-muted-foreground capitalize mb-0.5">{k.replace(/([A-Z])/g, " $1")}</p>
                              <p className="text-xs font-medium text-foreground truncate">{String(v)}</p>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Tools list if person */}
                    {selectedNode.type === "person" && Array.isArray(selectedNode.metadata?.tools) && (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">Tools used</p>
                        <div className="flex flex-wrap gap-1.5">
                          {(selectedNode.metadata!.tools as string[]).map((t) => (
                            <span key={t} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 capitalize">{t}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Tool actions */}
                    {selectedNode.type === "tool" && (
                      <div className="flex flex-col gap-2">
                        <Link href={`/product/${selectedNode.id.replace("t-", "")}`}>
                          <Button size="sm" className="w-full" variant="outline">View in Marketplace</Button>
                        </Link>
                        <Button
                          size="sm"
                          className="w-full"
                          variant={requestedTools.has(selectedNode.id) ? "ghost" : "default"}
                          onClick={() => setRequestedTools((prev) => new Set([...prev, selectedNode.id]))}
                          disabled={requestedTools.has(selectedNode.id)}
                        >
                          {requestedTools.has(selectedNode.id) ? "Access Requested ✓" : "Request Access"}
                        </Button>
                      </div>
                    )}

                    {/* Connections */}
                    {selectedNode.connections.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                          Connected to ({selectedNode.connections.length})
                        </p>
                        <div className="flex flex-wrap gap-1">
                          {selectedNode.connections.map((c) => (
                            <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-muted/60 text-muted-foreground border border-border/40">{c}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.aside>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
