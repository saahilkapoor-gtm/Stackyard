import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Scale, BookOpen, HelpCircle, UserCheck,
  AlertTriangle, ChevronDown, ChevronRight,
  User, Calendar, ThumbsDown, Link2,
} from "lucide-react";

// ─── Decay helpers ────────────────────────────────────────────────────────────
// Exponential decay: decay(age, halfLife) = 1 - 2^(−age/halfLife)
// half-lives per document: product decisions 18mo, technical 12mo,
// personnel expertise 6mo, market context 3mo

function decayScore(ageMonths: number, halfLifeMonths: number): number {
  return 1 - Math.pow(0.5, ageMonths / halfLifeMonths);
}

function decayLabel(score: number): string {
  if (score < 0.30) return "Fresh";
  if (score < 0.55) return "Aging";
  if (score < 0.75) return "Stale";
  return "Critical";
}

function decayColor(score: number): string {
  if (score < 0.30) return "#22c55e";
  if (score < 0.55) return "#f59e0b";
  if (score < 0.75) return "#f97316";
  return "#ef4444";
}

function decayBg(score: number): string {
  if (score < 0.30) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
  if (score < 0.55) return "text-amber-400 bg-amber-500/10 border-amber-500/20";
  if (score < 0.75) return "text-orange-400 bg-orange-500/10 border-orange-500/20";
  return "text-red-400 bg-red-500/10 border-red-500/20";
}

// ─── Decisions ────────────────────────────────────────────────────────────────

interface Decision {
  id: string;
  question: string;
  options: string[];
  choice: string;
  rationale: string;
  dissenters: string[];
  owner: string;
  team: string;
  ageMonths: number;
  halfLife: number;
  status: "active" | "monitoring" | "superseded";
  note?: string;
}

const DECISIONS: Decision[] = [
  {
    id: "d-001",
    question: "Project management tool: Jira or Linear?",
    options: ["Jira (existing)", "Linear", "Asana"],
    choice: "Linear",
    rationale: "Linear's keyboard-first UX eliminated ~2h/week per engineer in admin overhead. Native GitHub integration aligned with our PR-first workflow. Jira's flexibility was adding complexity we no longer needed at 75 engineers.",
    dissenters: ["James Koh — concerned about enterprise audit trail gaps in Linear"],
    owner: "Priya Singh", team: "Engineering",
    ageMonths: 6, halfLife: 12,
    status: "active",
  },
  {
    id: "d-002",
    question: "Cloud provider: AWS or GCP?",
    options: ["AWS", "GCP", "Self-hosted / hybrid"],
    choice: "AWS",
    rationale: "Team had stronger AWS expertise, broader IaC tooling support (CDK, Terraform providers), and the robotics industry has more AWS-native partners. GCP's ML tooling was compelling but premature at our scale.",
    dissenters: [],
    owner: "James Koh", team: "Platform",
    ageMonths: 28, halfLife: 12,
    status: "monitoring",
    note: "GCP Robotics Platform has launched since this decision — re-verification recommended. AWS Lock-in cost is rising.",
  },
  {
    id: "d-003",
    question: "Design source of truth: Figma or Sketch?",
    options: ["Figma", "Sketch + Abstract", "Storybook-first"],
    choice: "Figma",
    rationale: "Cross-functional collaboration was broken with Sketch's siloed workflow. Figma's real-time editing and Dev Mode inspection eliminated design-to-engineering handoff latency. Design system versioning is now automated.",
    dissenters: [],
    owner: "Mara Voss", team: "Design",
    ageMonths: 11, halfLife: 12,
    status: "active",
  },
  {
    id: "d-004",
    question: "Defer mobile app launch to Q3 2026?",
    options: ["Build now", "Defer 1 quarter", "Defer 2 quarters", "Kill mobile track"],
    choice: "Defer to Q3 2026",
    rationale: "Mobile segment is a $2M ARR opportunity but web dashboard is still missing features that cost us 3 deals in Q4 2025. Web-first until NPS > 60 and churn < 3%. Mobile resourcing requires 4 additional engineers.",
    dissenters: ["Rachel Wu — enterprise customers specifically requested mobile monitoring"],
    owner: "Alex Rivera", team: "Product",
    ageMonths: 3, halfLife: 18,
    status: "active",
  },
  {
    id: "d-005",
    question: "Pursue SOC 2 Type II over ISO 27001?",
    options: ["SOC 2 Type II", "ISO 27001 first", "Defer security certification 12 months"],
    choice: "SOC 2 Type II",
    rationale: "Lost 3 enterprise deals totaling $380K ARR in Q1 2024 because procurement failed us on security questionnaires. Enterprise segment at $50K+ ACV requires SOC 2 as table stakes. Fastest path to unblocking revenue.",
    dissenters: [],
    owner: "Dana Cho", team: "People & Security",
    ageMonths: 7, halfLife: 18,
    status: "active",
  },
  {
    id: "d-006",
    question: "Hire dedicated CS team or expand AE coverage?",
    options: ["3 new AEs", "2 dedicated CSMs", "Hybrid: 1 AE + 1 CSM"],
    choice: "2 dedicated Customer Success Managers",
    rationale: "Churn was 8% — 5 points above category average. Root cause: customers weren't adopting fleet analytics features. CSMs targeting activation have higher NDR impact than AEs at current ARR. Net expansion revenue is the growth lever.",
    dissenters: ["Nina Okafor — argued pipeline coverage was the constraint, not retention"],
    owner: "Nina Okafor", team: "Sales & CS",
    ageMonths: 9, halfLife: 18,
    status: "active",
  },
  {
    id: "d-007",
    question: "Monorepo or polyrepo architecture?",
    options: ["Polyrepo (status quo)", "Monorepo with Nx", "Monorepo with pnpm workspaces"],
    choice: "Monorepo with pnpm workspaces",
    rationale: "Dependency drift across 7 repos was causing integration bugs weekly. Monorepo unified the toolchain and made cross-team refactoring possible without 3-team coordination overhead. Build times are 40% faster with caching.",
    dissenters: [],
    owner: "James Koh", team: "Platform",
    ageMonths: 14, halfLife: 12,
    status: "monitoring",
    note: "Turborepo integration may offer meaningful build cache improvements — worth a 1-week spike.",
  },
];

// ─── Lessons ──────────────────────────────────────────────────────────────────

interface Lesson {
  id: string;
  title: string;
  what_happened: string;
  what_we_learned: string;
  contexts: string[];
  owner: string;
  date: string;
  confidence: number;
}

const LESSONS: Lesson[] = [
  {
    id: "l-001",
    title: "Enterprise always requires SOC 2 before signing",
    what_happened: "Lost 3 deals totaling ~$380K ARR in Q1 2024. In each case, procurement introduced a security questionnaire in the final stage of negotiation. All three failed on SOC 2 Type II compliance.",
    what_we_learned: "No enterprise deal above $30K ACV closes without SOC 2 Type II. Start the certification process at Series A — not when you first lose a deal. The 6-month certification timeline is a pipeline killer if you wait.",
    contexts: ["Enterprise sales qualification", "Series B fundraising due diligence", "New security tool evaluation"],
    owner: "Dana Cho", date: "Apr 2024", confidence: 0.99,
  },
  {
    id: "l-002",
    title: "Outbound SDR motion doesn't work for robotics buyers",
    what_happened: "Ran a 90-day outbound experiment with 2 SDRs targeting Ops Directors at logistics companies. Result: 2,400 sequences sent, 23 replies, 4 demos booked, 0 closed. CAC was $0 revenue on $180K spend.",
    what_we_learned: "Robotics buyers purchase through conferences (Automate, ProMat, MODEX), peer referral, and technical content. Cold outreach creates brand damage more than pipeline. Shut down the SDR function in Q1 2025 and redirected $180K to field marketing and conference presence.",
    contexts: ["Sales strategy planning", "New GTM experiments", "Sales hiring decisions", "Conference budget allocation"],
    owner: "Nina Okafor", date: "Mar 2025", confidence: 0.98,
  },
  {
    id: "l-003",
    title: "Ship to 1 customer before building the feature fully",
    what_happened: "Built the complete fleet analytics dashboard (6 weeks of engineering) before any customer had seen the concept. On launch, 3 of 5 pilot customers said they'd never use fleet-level views — they operate from single sites.",
    what_we_learned: "Always sell the idea before building it. If a customer commits to pay before it's built, build it. If not, it's a hypothesis. Every new feature now requires a signed LOI or customer-funded pilot before full engineering resource commitment.",
    contexts: ["Feature prioritization sessions", "Engineering planning", "Product scoping", "Pilot customer conversations"],
    owner: "Alex Rivera", date: "Sep 2024", confidence: 0.97,
  },
  {
    id: "l-004",
    title: "Managed observability beats self-hosted at our team size",
    what_happened: "Ran self-hosted Prometheus + Grafana for 18 months. Total maintenance load was roughly 1 FTE equivalent spread across 3 engineers. Two production incidents were delayed >45 minutes because alerting was silently broken and no one noticed.",
    what_we_learned: "At under 100 engineers, managed observability always wins on TCO. Datadog at $3.2K/month costs less than 10% of the engineering time we were spending on infra maintenance. Reliability of the observability system is non-negotiable.",
    contexts: ["Infrastructure tool evaluation", "Platform team hiring decisions", "Vendor contract renewals", "New tool buy vs build decisions"],
    owner: "James Koh", date: "Nov 2024", confidence: 0.99,
  },
];

// ─── Open Questions ───────────────────────────────────────────────────────────

interface OpenQuestion {
  id: string;
  question: string;
  context: string;
  owner: string;
  priority: "high" | "medium" | "low";
  ageDays: number;
  related: string[];
}

const OPEN_QUESTIONS: OpenQuestion[] = [
  {
    id: "oq-001",
    question: "Build or buy a data warehouse?",
    context: "We're hitting the limits of Mixpanel for product analytics. dbt + BigQuery gives us full flexibility but requires a dedicated data engineer. Snowflake is faster to set up but expensive at scale. The decision gates the Q3 analytics roadmap.",
    owner: "Alex Rivera", priority: "high", ageDays: 67,
    related: ["d-002 — AWS provider choice", "Hiring plan Q3"],
  },
  {
    id: "oq-002",
    question: "Is it the right time to hire a dedicated ML engineer?",
    context: "Atlas v3 firmware requires real-time anomaly detection on 14-channel sensor data. We're using a contractor for the ML components but the roadmap makes this a full-time role by Q4. ML hiring at this stage is a 4-6 month process.",
    owner: "Priya Singh", priority: "high", ageDays: 34,
    related: ["Atlas v3 firmware roadmap", "Q3/Q4 headcount plan"],
  },
  {
    id: "oq-003",
    question: "Enterprise pricing: seat-based or usage-based?",
    context: "Two enterprise prospects asked for usage-based pricing — per robot, per API call. Our current per-seat model creates friction at point of expansion. Usage-based aligns incentives better but introduces revenue volatility that complicates forecasting.",
    owner: "Nina Okafor", priority: "high", ageDays: 89,
    related: ["d-005 — Enterprise strategy", "Series B revenue model"],
  },
  {
    id: "oq-004",
    question: "Full-time security engineer or continue with fractional CISO?",
    context: "SOC 2 Type II is complete, but Tier 1 enterprise customers now want quarterly security reviews and annual penetration testing. Fractional CISO runs $12K/month with limited availability. Full-time would be $180K/yr base with dedicated coverage.",
    owner: "Dana Cho", priority: "medium", ageDays: 22,
    related: ["d-005 — SOC 2 decision", "Headcount plan H2"],
  },
  {
    id: "oq-005",
    question: "Should we expand to the European market in 2026?",
    context: "3 qualified inbound leads from DE and NL manufacturing companies — all fleet operators with 100+ robots. GDPR compliance and EU data residency would require 3-4 months of engineering work plus a GDPR DPO designation. TAM in European industrial automation is significant.",
    owner: "Nina Okafor", priority: "medium", ageDays: 45,
    related: ["Leon Marsh — financial modeling", "Q4 engineering capacity planning"],
  },
];

// ─── Expertise ────────────────────────────────────────────────────────────────

interface ExpertiseTopic {
  topic: string;
  confidence: number;
  evidence: string;
}

interface PersonExpertise {
  name: string;
  role: string;
  avatar: string;
  topics: ExpertiseTopic[];
}

const EXPERTISE: PersonExpertise[] = [
  {
    name: "Priya Singh", role: "VP Engineering", avatar: "PS",
    topics: [
      { topic: "System Architecture", confidence: 0.95, evidence: "Authored 3 ADRs, led migration" },
      { topic: "Kubernetes", confidence: 0.92, evidence: "Owns k8s cluster config" },
      { topic: "Incident Command", confidence: 0.88, evidence: "Led 9 P0 incidents as IC" },
      { topic: "Linear", confidence: 0.84, evidence: "Configured all team workflows" },
    ],
  },
  {
    name: "James Koh", role: "Head of Platform", avatar: "JK",
    topics: [
      { topic: "AWS", confidence: 0.98, evidence: "Designed all infra, 4 years ownership" },
      { topic: "Security Architecture", confidence: 0.93, evidence: "SOC 2 control owner" },
      { topic: "Datadog", confidence: 0.91, evidence: "Owns all observability config" },
      { topic: "Zero-trust Networking", confidence: 0.80, evidence: "Authored network security ADR" },
    ],
  },
  {
    name: "Mara Voss", role: "Head of Design", avatar: "MV",
    topics: [
      { topic: "Design Systems", confidence: 0.98, evidence: "Built Ardent DS v1.0–1.4" },
      { topic: "Figma", confidence: 0.97, evidence: "22 published libraries" },
      { topic: "User Research", confidence: 0.86, evidence: "Led 8 customer discovery rounds" },
      { topic: "Accessibility (WCAG)", confidence: 0.81, evidence: "Conducted full audit Q2" },
    ],
  },
  {
    name: "Alex Rivera", role: "VP Product", avatar: "AR",
    topics: [
      { topic: "Product Analytics", confidence: 0.93, evidence: "Owns Mixpanel setup & KPIs" },
      { topic: "Roadmap Strategy", confidence: 0.90, evidence: "Authored 4 product strategies" },
      { topic: "Pricing Models", confidence: 0.74, evidence: "Led pricing redesign in Q1" },
      { topic: "Data Warehousing", confidence: 0.62, evidence: "Currently evaluating options" },
    ],
  },
  {
    name: "Nina Okafor", role: "Head of Sales", avatar: "NO",
    topics: [
      { topic: "Enterprise Sales", confidence: 0.96, evidence: "Closed all $50K+ deals" },
      { topic: "HubSpot", confidence: 0.92, evidence: "Built entire CRM architecture" },
      { topic: "GTM Strategy", confidence: 0.90, evidence: "Authored ICP and channel strategy" },
      { topic: "Pricing & Packaging", confidence: 0.85, evidence: "Owns commercial model" },
    ],
  },
  {
    name: "Leon Marsh", role: "CFO", avatar: "LM",
    topics: [
      { topic: "Financial Modeling", confidence: 0.97, evidence: "Series A / B models, board decks" },
      { topic: "GAAP Accounting", confidence: 0.95, evidence: "Owns all GAAP reporting" },
      { topic: "SaaS Metrics", confidence: 0.93, evidence: "ARR, NRR, CAC/LTV framework" },
      { topic: "Fundraising", confidence: 0.90, evidence: "Led $12M Series A" },
    ],
  },
  {
    name: "Dana Cho", role: "VP People", avatar: "DC",
    topics: [
      { topic: "Recruiting", confidence: 0.94, evidence: "Hired 47 people in 18 months" },
      { topic: "Employee Onboarding", confidence: 0.91, evidence: "Owns onboarding program" },
      { topic: "Compliance", confidence: 0.84, evidence: "SOC 2 HR controls owner" },
      { topic: "People Analytics", confidence: 0.76, evidence: "Built eNPS program" },
    ],
  },
  {
    name: "Rachel Wu", role: "Head of CS", avatar: "RW",
    topics: [
      { topic: "Customer Success", confidence: 0.94, evidence: "Owns all CS motions" },
      { topic: "Intercom", confidence: 0.90, evidence: "Configured all sequences" },
      { topic: "NPS Methodology", confidence: 0.86, evidence: "Runs quarterly NPS program" },
      { topic: "Churn Analysis", confidence: 0.83, evidence: "Led 3 churn cohort analyses" },
    ],
  },
];

// ─── Sub-tabs ─────────────────────────────────────────────────────────────────

type KnowledgeTab = "decisions" | "lessons" | "questions" | "expertise";

// ─── DecayBar ────────────────────────────────────────────────────────────────

function DecayBar({ score }: { score: number }) {
  const label = decayLabel(score);
  const color = decayColor(score);
  const badgeCls = decayBg(score);
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${score * 100}%`, backgroundColor: color }} />
      </div>
      <span className={`text-xs px-1.5 py-0.5 rounded border font-medium ${badgeCls}`}>{label}</span>
      <span className="text-xs text-muted-foreground w-8 text-right">{Math.round(score * 100)}%</span>
    </div>
  );
}

// ─── Confidence dots ──────────────────────────────────────────────────────────

function ConfidenceDots({ value }: { value: number }) {
  const filled = Math.round(value * 5);
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: i <= filled ? "#7C5CFF" : "rgba(255,255,255,0.1)" }}
        />
      ))}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function BrainKnowledge() {
  const [tab, setTab] = useState<KnowledgeTab>("decisions");
  const [expanded, setExpanded] = useState<string | null>(null);

  const tabs: { id: KnowledgeTab; label: string; icon: React.ReactNode; count: number }[] = [
    { id: "decisions", label: "Decisions",    icon: <Scale className="w-3.5 h-3.5" />,     count: DECISIONS.length },
    { id: "lessons",   label: "Lessons",      icon: <BookOpen className="w-3.5 h-3.5" />,   count: LESSONS.length },
    { id: "questions", label: "Open Questions", icon: <HelpCircle className="w-3.5 h-3.5" />, count: OPEN_QUESTIONS.length },
    { id: "expertise", label: "Expertise Map", icon: <UserCheck className="w-3.5 h-3.5" />, count: EXPERTISE.length },
  ];

  return (
    <div className="h-full flex flex-col overflow-hidden bg-[#070b14]">
      {/* Sub-tab bar */}
      <div className="flex items-center gap-1 px-4 py-2.5 border-b border-border/30 bg-background/40 shrink-0">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              tab === t.id
                ? "bg-primary/15 text-primary border border-primary/25"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            {t.icon}
            {t.label}
            <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${tab === t.id ? "bg-primary/20 text-primary" : "bg-white/8 text-muted-foreground"}`}>
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">

        {/* ── Decisions ── */}
        {tab === "decisions" && (
          <>
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-xs text-muted-foreground">
                {DECISIONS.filter(d => decayScore(d.ageMonths, d.halfLife) > 0.55).length} decisions need re-verification
              </span>
            </div>
            {DECISIONS.sort((a, b) => decayScore(b.ageMonths, b.halfLife) - decayScore(a.ageMonths, a.halfLife)).map((d, i) => {
              const decay = decayScore(d.ageMonths, d.halfLife);
              const isOpen = expanded === d.id;
              return (
                <motion.div
                  key={d.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="bg-background/50 border border-border/30 rounded-xl overflow-hidden"
                >
                  <button
                    className="w-full text-left px-4 py-3.5"
                    onClick={() => setExpanded(isOpen ? null : d.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-foreground leading-snug">{d.question}</p>
                        <div className="flex items-center gap-3 mt-1.5">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <User className="w-3 h-3" />{d.owner}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Calendar className="w-3 h-3" />{d.ageMonths}mo ago
                          </span>
                          <span className="text-xs text-primary/80">{d.team}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-sm font-semibold text-foreground bg-primary/10 border border-primary/20 rounded-lg px-2.5 py-1">
                          {d.choice.length > 20 ? d.choice.substring(0, 20) + "…" : d.choice}
                        </span>
                        <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </div>
                    </div>
                    <div className="mt-2.5">
                      <DecayBar score={decay} />
                    </div>
                    {d.note && (
                      <p className="mt-2 text-xs text-amber-400/80 flex items-start gap-1.5">
                        <AlertTriangle className="w-3 h-3 mt-0.5 shrink-0" />{d.note}
                      </p>
                    )}
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 pt-3 border-t border-border/20 space-y-3 bg-white/[0.02]">
                          {/* Options */}
                          <div>
                            <p className="text-xs text-muted-foreground mb-1.5 font-medium uppercase tracking-wider">Options considered</p>
                            <div className="flex flex-wrap gap-1.5">
                              {d.options.map((o) => (
                                <span
                                  key={o}
                                  className={`text-xs px-2.5 py-1 rounded-lg border font-medium ${o === d.choice ? "bg-primary/15 text-primary border-primary/25" : "bg-white/5 text-muted-foreground border-border/30"}`}
                                >
                                  {o === d.choice ? "✓ " : ""}{o}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Rationale */}
                          <div>
                            <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wider">Rationale</p>
                            <p className="text-sm text-foreground/80 leading-relaxed">{d.rationale}</p>
                          </div>

                          {/* Dissenters */}
                          {d.dissenters.length > 0 && (
                            <div>
                              <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wider">Dissenting views</p>
                              {d.dissenters.map((dis) => (
                                <p key={dis} className="text-xs text-foreground/70 flex items-start gap-1.5">
                                  <ThumbsDown className="w-3 h-3 text-muted-foreground mt-0.5 shrink-0" />{dis}
                                </p>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </>
        )}

        {/* ── Lessons ── */}
        {tab === "lessons" && LESSONS.map((l, i) => {
          const isOpen = expanded === l.id;
          return (
            <motion.div
              key={l.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="bg-background/50 border border-border/30 rounded-xl overflow-hidden border-l-2 border-l-emerald-500"
            >
              <button
                className="w-full text-left px-4 py-3.5"
                onClick={() => setExpanded(isOpen ? null : l.id)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{l.title}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><User className="w-3 h-3" />{l.owner}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" />{l.date}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ConfidenceDots value={l.confidence} />
                    <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform ${isOpen ? "rotate-90" : ""}`} />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{l.what_happened}</p>
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 pt-3 border-t border-border/20 space-y-3 bg-white/[0.02]">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wider">What happened</p>
                        <p className="text-sm text-foreground/80 leading-relaxed">{l.what_happened}</p>
                      </div>
                      <div>
                        <p className="text-xs text-emerald-400 mb-1 font-medium uppercase tracking-wider">What we learned</p>
                        <p className="text-sm text-foreground leading-relaxed">{l.what_we_learned}</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1.5 font-medium uppercase tracking-wider">Applicable contexts</p>
                        <div className="flex flex-wrap gap-1.5">
                          {l.contexts.map((c) => (
                            <span key={c} className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">{c}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}

        {/* ── Open Questions ── */}
        {tab === "questions" && [...OPEN_QUESTIONS]
          .sort((a, b) => {
            const pOrder = { high: 0, medium: 1, low: 2 };
            return pOrder[a.priority] - pOrder[b.priority] || b.ageDays - a.ageDays;
          })
          .map((q, i) => {
            const isOpen = expanded === q.id;
            const priorityMap = {
              high:   { cls: "text-red-400 bg-red-500/10 border-red-500/20",    label: "High" },
              medium: { cls: "text-amber-400 bg-amber-500/10 border-amber-500/20", label: "Medium" },
              low:    { cls: "text-blue-400 bg-blue-500/10 border-blue-500/20", label: "Low" },
            };
            const pCfg = priorityMap[q.priority];
            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="bg-background/50 border border-border/30 rounded-xl overflow-hidden"
              >
                <button
                  className="w-full text-left px-4 py-3.5"
                  onClick={() => setExpanded(isOpen ? null : q.id)}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">{q.question}</p>
                      <div className="flex items-center gap-3 mt-1.5">
                        <span className="text-xs text-muted-foreground flex items-center gap-1"><User className="w-3 h-3" />{q.owner}</span>
                        <span className={`text-xs px-1.5 py-0.5 rounded border font-medium ${pCfg.cls}`}>{pCfg.label}</span>
                        <span className="text-xs text-muted-foreground">{q.ageDays}d open</span>
                      </div>
                    </div>
                    <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform shrink-0 mt-1 ${isOpen ? "rotate-180" : ""}`} />
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 pt-3 border-t border-border/20 space-y-3 bg-white/[0.02]">
                        <div>
                          <p className="text-xs text-muted-foreground mb-1 font-medium uppercase tracking-wider">Context</p>
                          <p className="text-sm text-foreground/80 leading-relaxed">{q.context}</p>
                        </div>
                        {q.related.length > 0 && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-1.5 font-medium uppercase tracking-wider">Related knowledge</p>
                            <div className="flex flex-col gap-1">
                              {q.related.map((r) => (
                                <span key={r} className="text-xs flex items-center gap-1.5 text-primary/70">
                                  <Link2 className="w-3 h-3" />{r}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}

        {/* ── Expertise Map ── */}
        {tab === "expertise" && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Expertise inferred from: authored docs, code ownership, Slack participation, meeting attendance. Confidence decays over 6 months of inactivity.
            </p>
            {EXPERTISE.map((person, i) => (
              <motion.div
                key={person.name}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-background/50 border border-border/30 rounded-xl px-4 py-3.5"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-xs font-bold text-primary shrink-0">
                    {person.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{person.name}</p>
                    <p className="text-xs text-muted-foreground">{person.role}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  {person.topics.map((t) => (
                    <div key={t.topic}>
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-xs text-foreground/80 font-medium">{t.topic}</span>
                        <span className="text-xs text-muted-foreground">{Math.round(t.confidence * 100)}%</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${t.confidence * 100}%`,
                              backgroundColor: t.confidence > 0.85 ? "#7C5CFF" : t.confidence > 0.7 ? "#7C5CFF99" : "#7C5CFF55",
                            }}
                          />
                        </div>
                        <span className="text-[10px] text-muted-foreground text-right leading-tight min-w-[120px]">{t.evidence}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
