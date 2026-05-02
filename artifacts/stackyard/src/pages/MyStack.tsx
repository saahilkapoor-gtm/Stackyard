import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGetCompanySettings } from "@workspace/api-client-react";
import {
  CheckCircle2, ExternalLink, Lock, Search, Users, ChevronRight,
  X, Mail, Copy, Sparkles, ShieldCheck, AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface StackTool {
  id: string;
  name: string;
  slug: string;
  category: string;
  owner: string;
  ownerEmail: string;
  monthlyCost: number;
  usersCount: number;
  seatsTotal: number;
  usageLevel: string;
  ssoEnabled: boolean;
  myAccess: boolean;
  signUpUrl: string;
  description: string;
  setupInstructions: string;
  whoUses: string;
  logoUrl?: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  DevOps: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  Monitoring: "text-orange-400 bg-orange-500/10 border-orange-500/20",
  Design: "text-pink-400 bg-pink-500/10 border-pink-500/20",
  Productivity: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
  Communication: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  CRM: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  Finance: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
  HR: "text-teal-400 bg-teal-500/10 border-teal-500/20",
  Analytics: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  Security: "text-red-400 bg-red-500/10 border-red-500/20",
};

function ToolInitials({ name }: { name: string }) {
  const words = name.split(" ");
  const initials = words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2);
  return (
    <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-sm font-bold text-primary font-mono">
      {initials.toUpperCase()}
    </div>
  );
}

function AccessPanel({ tool, onClose, onRequested }: { tool: StackTool; onClose: () => void; onRequested: (id: string) => void }) {
  const [requested, setRequested] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRequest = async () => {
    try {
      await fetch(`/api/settings/stack/${tool.id}/request-access`, { method: "POST" });
    } catch { /* ignore */ }
    setRequested(true);
    onRequested(tool.id);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(tool.ownerEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ x: "100%", opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: "100%", opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed inset-y-0 right-0 w-[400px] bg-background border-l border-border/60 shadow-2xl z-50 flex flex-col"
    >
      {/* Header */}
      <div className="p-6 border-b border-border/60">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <ToolInitials name={tool.name} />
            <div>
              <h2 className="font-bold text-foreground font-display text-lg leading-tight">{tool.name}</h2>
              <Badge variant="outline" className={`text-[10px] font-mono uppercase tracking-wider px-2 mt-1 ${CATEGORY_COLORS[tool.category] || "text-muted-foreground"}`}>
                {tool.category}
              </Badge>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">{tool.description}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Access status */}
        {tool.myAccess ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/20">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-emerald-400">You already have access</p>
              <p className="text-xs text-muted-foreground mt-0.5">Click Launch to open {tool.name}</p>
            </div>
          </div>
        ) : requested ? (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-primary/8 border border-primary/20">
            <Sparkles className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="text-sm font-semibold text-primary">Access requested!</p>
              <p className="text-xs text-muted-foreground mt-0.5">{tool.owner} will be notified and respond within 24h.</p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/6 border border-amber-500/20">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-400">You don't have access yet</p>
              <p className="text-xs text-muted-foreground mt-0.5">Your company pays for {tool.name} — follow the steps below to join.</p>
            </div>
          </div>
        )}

        {/* Setup instructions */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">How to get access</p>
          <div className="bg-card/50 border border-border/50 rounded-xl p-4">
            <p className="text-sm text-foreground leading-relaxed">{tool.setupInstructions}</p>
          </div>
        </div>

        {/* SSO badge */}
        {tool.ssoEnabled && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-card/40 border border-border/50">
            <ShieldCheck className="w-4 h-4 text-primary" />
            <div>
              <p className="text-xs font-semibold text-foreground">SSO enabled</p>
              <p className="text-[11px] text-muted-foreground">Sign in with your Ardent Google account — no separate password needed.</p>
            </div>
          </div>
        )}

        {/* Tool details */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">Details</p>
          <div className="bg-card/50 border border-border/50 rounded-xl overflow-hidden">
            {[
              { label: "Owner", value: tool.owner },
              { label: "Who uses it", value: tool.whoUses },
              { label: "Active users", value: `${tool.usersCount} / ${tool.seatsTotal} seats` },
            ].map((row, i, arr) => (
              <div key={row.label} className={`flex justify-between items-center px-4 py-2.5 text-sm ${i < arr.length - 1 ? "border-b border-border/30" : ""}`}>
                <span className="text-muted-foreground">{row.label}</span>
                <span className="font-medium text-foreground">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Contact owner */}
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">Tool owner</p>
          <div className="flex items-center justify-between p-3 bg-card/50 border border-border/50 rounded-xl">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                {tool.owner.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{tool.owner}</p>
                <p className="text-[11px] text-muted-foreground">{tool.ownerEmail}</p>
              </div>
            </div>
            <button
              onClick={handleCopyEmail}
              className="text-muted-foreground hover:text-foreground transition-colors"
              title="Copy email"
            >
              {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-5 border-t border-border/60 space-y-2">
        {tool.myAccess ? (
          <a href={tool.signUpUrl} target="_blank" rel="noreferrer">
            <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2">
              Launch {tool.name}
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        ) : (
          <>
            {!requested && (
              <Button
                onClick={handleRequest}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
              >
                <Mail className="w-3.5 h-3.5" />
                Request Access
              </Button>
            )}
            <a href={tool.signUpUrl} target="_blank" rel="noreferrer">
              <Button variant="outline" className="w-full gap-2">
                Open Sign-Up Page
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </a>
          </>
        )}
      </div>
    </motion.div>
  );
}

export default function MyStack() {
  const { data: company, isLoading } = useGetCompanySettings();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedTool, setSelectedTool] = useState<StackTool | null>(null);
  const [requestedIds, setRequestedIds] = useState<Set<string>>(new Set());

  const stack = (company?.currentStack as StackTool[]) || [];

  const categories = ["All", ...Array.from(new Set(stack.map((t) => t.category))).sort()];

  const filtered = stack.filter((t) => {
    const matchSearch = !search || t.name.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()) || t.whoUses.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCategory === "All" || t.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const enrolled = stack.filter((t) => t.myAccess).length;
  const notEnrolled = stack.filter((t) => !t.myAccess).length;

  return (
    <div className="p-8 lg:p-12 max-w-7xl mx-auto pb-24">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-bold font-display text-foreground mb-1">Company Stack</h1>
        <p className="text-muted-foreground text-sm">Every tool Ardent Robotics pays for — and how to get access.</p>
      </motion.div>

      {/* Summary cards */}
      {!isLoading && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          <div className="bg-card/50 border border-border/60 rounded-xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-foreground">{stack.length}</div>
              <p className="text-xs text-muted-foreground">Licensed tools</p>
            </div>
          </div>
          <div className="bg-card/50 border border-emerald-500/20 rounded-xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-foreground">{enrolled}</div>
              <p className="text-xs text-muted-foreground">You have access to</p>
            </div>
          </div>
          <div className="bg-card/50 border border-amber-500/20 rounded-xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-foreground">{notEnrolled}</div>
              <p className="text-xs text-muted-foreground">You can request access</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search tools, categories, teams..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card/60 border-border/60"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs rounded-lg border font-medium transition-all ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground border-primary shadow-[0_0_12px_rgba(124,92,255,0.25)]"
                  : "border-border/50 text-muted-foreground hover:border-border hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Tool grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="bg-card/40 border border-border/60 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-xl" />
                <div><Skeleton className="h-4 w-24 mb-1.5" /><Skeleton className="h-3 w-16" /></div>
              </div>
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-8 w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((tool, i) => {
              const hasAccess = tool.myAccess || requestedIds.has(tool.id);
              const isRequested = requestedIds.has(tool.id) && !tool.myAccess;
              const seatPct = Math.round((tool.usersCount / tool.seatsTotal) * 100);

              return (
                <motion.div
                  key={tool.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ delay: Math.min(i * 0.04, 0.2) }}
                >
                  <div
                    className={`group relative bg-card/50 hover:bg-card/80 border rounded-xl p-5 transition-all duration-200 cursor-pointer hover:shadow-[0_4px_24px_rgba(0,0,0,0.3)] flex flex-col gap-4 ${
                      tool.myAccess
                        ? "border-emerald-500/20 hover:border-emerald-500/35"
                        : "border-border/60 hover:border-primary/30"
                    }`}
                    onClick={() => setSelectedTool(tool)}
                  >
                    {/* Access badge */}
                    <div className="absolute top-3 right-3">
                      {tool.myAccess ? (
                        <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Enrolled
                        </span>
                      ) : isRequested ? (
                        <span className="flex items-center gap-1 text-[10px] font-mono text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
                          <Sparkles className="w-2.5 h-2.5" /> Requested
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[10px] font-mono text-muted-foreground bg-muted/40 border border-border/50 px-2 py-0.5 rounded-full">
                          <Lock className="w-2.5 h-2.5" /> No access
                        </span>
                      )}
                    </div>

                    {/* Tool header */}
                    <div className="flex items-center gap-3 pr-20">
                      <ToolInitials name={tool.name} />
                      <div>
                        <h3 className="font-bold text-foreground text-sm">{tool.name}</h3>
                        <Badge variant="outline" className={`text-[9px] font-mono uppercase tracking-wider px-1.5 mt-0.5 ${CATEGORY_COLORS[tool.category] || ""}`}>
                          {tool.category}
                        </Badge>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{tool.description}</p>

                    {/* Seat bar */}
                    <div>
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
                        <span className="flex items-center gap-1"><Users className="w-2.5 h-2.5" /> {tool.usersCount} / {tool.seatsTotal} seats</span>
                        <span className="font-mono">{seatPct}%</span>
                      </div>
                      <div className="h-1 bg-muted/40 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${seatPct}%` }}
                          transition={{ duration: 0.8, delay: i * 0.04 }}
                          className={`h-full rounded-full ${seatPct > 85 ? "bg-amber-400" : "bg-emerald-400"}`}
                        />
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-2 border-t border-border/30">
                      <span className="text-[11px] text-muted-foreground">Used by {tool.whoUses}</span>
                      <span className="flex items-center gap-1 text-[11px] text-primary group-hover:gap-2 transition-all font-medium">
                        {tool.myAccess ? "Launch" : "Get Access"} <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Detail panel backdrop + panel */}
      <AnimatePresence>
        {selectedTool && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
              onClick={() => setSelectedTool(null)}
            />
            <AccessPanel
              tool={selectedTool}
              onClose={() => setSelectedTool(null)}
              onRequested={(id) => setRequestedIds((prev) => new Set([...prev, id]))}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
