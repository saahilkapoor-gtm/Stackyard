import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGetCompanySettings } from "@workspace/api-client-react";
import {
  CheckCircle2, ExternalLink, Lock, Search, Users, ChevronRight,
  X, Copy, ShieldCheck, AlertCircle,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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

function ToolAvatar({ name }: { name: string }) {
  const words = name.split(" ");
  const initials = words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2);
  return (
    <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center text-xs font-semibold text-muted-foreground font-mono shrink-0">
      {initials.toUpperCase()}
    </div>
  );
}

function AccessPanel({ tool, onClose, onRequested }: {
  tool: StackTool;
  onClose: () => void;
  onRequested: (id: string) => void;
}) {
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
      transition={{ type: "spring", stiffness: 320, damping: 32 }}
      className="fixed inset-y-0 right-0 w-[380px] bg-card border-l border-border shadow-2xl z-50 flex flex-col"
    >
      {/* Header */}
      <div className="flex items-start justify-between p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <ToolAvatar name={tool.name} />
          <div>
            <h2 className="font-semibold text-foreground">{tool.name}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{tool.category} · {tool.whoUses}</p>
          </div>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-1">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-5 space-y-5">
          {/* Description */}
          <p className="text-sm text-muted-foreground leading-relaxed">{tool.description}</p>

          {/* Access status banner */}
          {tool.myAccess ? (
            <div className="flex items-center gap-2.5 p-3 rounded-lg bg-emerald-500/8 border border-emerald-500/15">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <p className="text-sm text-emerald-400 font-medium">You have access</p>
            </div>
          ) : requested ? (
            <div className="flex items-center gap-2.5 p-3 rounded-lg bg-primary/8 border border-primary/15">
              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
              <div>
                <p className="text-sm text-primary font-medium">Request sent</p>
                <p className="text-xs text-muted-foreground mt-0.5">{tool.owner} will respond within 24h.</p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-muted/40 border border-border">
              <AlertCircle className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">You don't have access yet. Your company pays for this tool.</p>
            </div>
          )}

          {/* How to get access */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">How to get access</p>
            <p className="text-sm text-foreground leading-relaxed bg-muted/30 rounded-lg px-4 py-3 border border-border/60">
              {tool.setupInstructions}
            </p>
          </div>

          {/* SSO */}
          {tool.ssoEnabled && (
            <div className="flex items-center gap-2.5 p-3 rounded-lg border border-border/60">
              <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
              <div>
                <p className="text-xs font-medium text-foreground">SSO enabled</p>
                <p className="text-xs text-muted-foreground mt-0.5">Sign in with your Ardent Google account — no extra password.</p>
              </div>
            </div>
          )}

          {/* Details */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Details</p>
            <div className="border border-border rounded-lg overflow-hidden divide-y divide-border/60">
              {[
                { label: "Owner", value: tool.owner },
                { label: "Who uses it", value: tool.whoUses },
                { label: "Seats", value: `${tool.usersCount} / ${tool.seatsTotal}` },
              ].map((row) => (
                <div key={row.label} className="flex justify-between items-center px-4 py-2.5">
                  <span className="text-xs text-muted-foreground">{row.label}</span>
                  <span className="text-xs font-medium text-foreground">{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Owner contact */}
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Tool owner</p>
            <div className="flex items-center justify-between p-3 border border-border rounded-lg">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-semibold text-muted-foreground">
                  {tool.owner.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <p className="text-xs font-medium text-foreground">{tool.owner}</p>
                  <p className="text-[10px] text-muted-foreground">{tool.ownerEmail}</p>
                </div>
              </div>
              <button
                onClick={handleCopyEmail}
                className="text-muted-foreground hover:text-foreground transition-colors p-1"
                title="Copy email"
              >
                {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-5 border-t border-border space-y-2">
        {tool.myAccess ? (
          <a href={tool.signUpUrl} target="_blank" rel="noreferrer">
            <Button className="w-full bg-primary hover:bg-primary/90 text-white gap-2 h-9">
              Launch {tool.name}
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>
          </a>
        ) : (
          <>
            {!requested && (
              <Button onClick={handleRequest} className="w-full bg-primary hover:bg-primary/90 text-white h-9">
                Request access
              </Button>
            )}
            <a href={tool.signUpUrl} target="_blank" rel="noreferrer">
              <Button variant="outline" className="w-full border-border h-9 gap-2">
                Open sign-up page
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
    const matchSearch = !search
      || t.name.toLowerCase().includes(search.toLowerCase())
      || t.category.toLowerCase().includes(search.toLowerCase())
      || t.whoUses.toLowerCase().includes(search.toLowerCase());
    const matchCat = selectedCategory === "All" || t.category === selectedCategory;
    return matchSearch && matchCat;
  });

  const enrolled = stack.filter((t) => t.myAccess).length;
  const notEnrolled = stack.filter((t) => !t.myAccess).length;

  return (
    <div className="p-8 lg:p-10 max-w-6xl mx-auto pb-24">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-2xl font-bold text-foreground mb-1">Company Stack</h1>
        <p className="text-sm text-muted-foreground">Every tool Ardent Robotics pays for — and how to get access.</p>
      </motion.div>

      {/* Summary */}
      {!isLoading && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="grid grid-cols-3 gap-3 mb-7"
        >
          {[
            { value: stack.length, label: "Licensed tools", color: "text-foreground" },
            { value: enrolled, label: "You have access to", color: "text-emerald-400" },
            { value: notEnrolled, label: "You can request", color: "text-muted-foreground" },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-border rounded-xl px-5 py-4">
              <div className={`text-2xl font-bold font-mono ${s.color}`}>{s.value}</div>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </motion.div>
      )}

      {/* Search + category filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card border-border/80 h-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs rounded-lg border font-medium transition-colors ${
                selectedCategory === cat
                  ? "bg-primary text-white border-primary"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-border/80"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="bg-card border border-border rounded-xl p-5 h-[170px] space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="w-9 h-9 rounded-lg" />
                <div><Skeleton className="h-4 w-20 mb-1.5" /><Skeleton className="h-3 w-14" /></div>
              </div>
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((tool, i) => {
              const hasBeenRequested = requestedIds.has(tool.id);
              const seatPct = Math.round((tool.usersCount / tool.seatsTotal) * 100);

              return (
                <motion.div
                  key={tool.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ delay: Math.min(i * 0.03, 0.15) }}
                >
                  <div
                    className="group bg-card hover:bg-card/80 border border-border rounded-xl p-5 transition-colors cursor-pointer flex flex-col gap-3 h-full"
                    onClick={() => setSelectedTool(tool)}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <ToolAvatar name={tool.name} />
                        <div>
                          <h3 className="font-semibold text-sm text-foreground">{tool.name}</h3>
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-mono mt-0.5">{tool.category}</p>
                        </div>
                      </div>
                      {/* Status badge */}
                      {tool.myAccess ? (
                        <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" /> Enrolled
                        </span>
                      ) : hasBeenRequested ? (
                        <span className="text-[10px] font-medium text-primary">Requested</span>
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-muted-foreground/50" />
                      )}
                    </div>

                    {/* Description */}
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2 flex-1">{tool.description}</p>

                    {/* Seat bar */}
                    <div>
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                        <span className="flex items-center gap-1"><Users className="w-2.5 h-2.5" /> {tool.usersCount}/{tool.seatsTotal}</span>
                        <span className="font-mono">{seatPct}%</span>
                      </div>
                      <div className="h-0.5 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${seatPct}%` }}
                          transition={{ duration: 0.7, delay: i * 0.03 }}
                          className="h-full rounded-full bg-muted-foreground/40"
                        />
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-2 border-t border-border/60">
                      <span className="text-[11px] text-muted-foreground">{tool.whoUses}</span>
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground group-hover:text-foreground transition-colors">
                        {tool.myAccess ? "Launch" : "Get access"} <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Panel backdrop + panel */}
      <AnimatePresence>
        {selectedTool && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40"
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
