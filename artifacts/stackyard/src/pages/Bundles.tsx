import { useState } from "react";
import { useListBundles } from "@workspace/api-client-react";
import type { StackBundle } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Rocket, X, Check, Clock, Tag, ChevronRight, Zap,
  Package, ArrowRight, Star, Shield, Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const STAGE_COLORS: Record<string, string> = {
  "Pre-Seed": "text-emerald-400 bg-emerald-400/10 border-emerald-400/25",
  "Seed":     "text-amber-400  bg-amber-400/10  border-amber-400/25",
  "Series A": "text-violet-400 bg-violet-400/10 border-violet-400/25",
};

const STAGE_ORDER = ["Pre-Seed", "Seed", "Series A"];
const ALL_STAGES = ["All", ...STAGE_ORDER];
const ALL_CATS   = ["All", "SaaS", "Sales-Led", "AI/ML", "Dev Tools", "Operations"];

function ToolPill({ name, logoUrl, color }: { name: string; logoUrl: string; color: string }) {
  return (
    <div
      className="inline-flex items-center gap-1.5 text-[10px] px-2 py-1 rounded-md border font-medium"
      style={{ color, backgroundColor: color + "15", borderColor: color + "35" }}
    >
      <div
        className="w-3.5 h-3.5 rounded-sm flex items-center justify-center text-[8px] font-bold shrink-0"
        style={{ backgroundColor: color + "30" }}
      >
        {name.slice(0, 1)}
      </div>
      {name}
    </div>
  );
}

function BundleCard({ bundle, onClick }: { bundle: StackBundle; onClick: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25 }}
      onClick={onClick}
      className="relative bg-card border border-border/50 rounded-2xl p-5 cursor-pointer group overflow-hidden hover:border-border transition-all hover:shadow-lg"
    >
      {/* Top accent line */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ backgroundColor: bundle.color }}
      />

      {/* Popular badge */}
      {bundle.popular && (
        <div className="absolute top-3 right-3 flex items-center gap-1 text-[9px] font-semibold px-2 py-0.5 rounded-full bg-primary/15 border border-primary/30 text-primary">
          <Star className="w-2.5 h-2.5 fill-current" />
          Most Popular
        </div>
      )}

      {/* Header */}
      <div className="mb-4">
        <div className="flex items-start gap-3 mb-2">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: bundle.color + "20", border: `1.5px solid ${bundle.color}40` }}
          >
            <Rocket className="w-5 h-5" style={{ color: bundle.color }} />
          </div>
          <div className="flex-1 min-w-0 pt-0.5">
            <h3 className="font-bold text-foreground text-base leading-tight group-hover:text-primary transition-colors">
              {bundle.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">{bundle.tagline}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${STAGE_COLORS[bundle.stage] || ""}`}>
            {bundle.stage}
          </span>
          <span className="text-[10px] text-muted-foreground bg-muted/40 border border-border/40 px-2 py-0.5 rounded-full">
            {bundle.category}
          </span>
        </div>
      </div>

      {/* Tool pills */}
      <div className="flex flex-wrap gap-1 mb-4">
        {bundle.tools.slice(0, 6).map((t) => (
          <ToolPill key={t.name} name={t.name} logoUrl={t.logoUrl} color={bundle.color} />
        ))}
        {bundle.tools.length > 6 && (
          <span className="inline-flex items-center text-[10px] text-muted-foreground px-2 py-1">
            +{bundle.tools.length - 6} more
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-end justify-between pt-3 border-t border-border/40">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold text-foreground">${bundle.monthlyTotal.toLocaleString()}</span>
            <span className="text-xs text-muted-foreground">/mo</span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] text-muted-foreground line-through">${bundle.originalTotal.toLocaleString()}</span>
            <span className="text-[10px] font-semibold text-emerald-400">{bundle.discount}% off</span>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Clock className="w-3.5 h-3.5" />
          {bundle.setupDays}d setup
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </motion.div>
  );
}

function BundleDetail({ bundle, onClose }: { bundle: StackBundle; onClose: () => void }) {
  const [purchased, setPurchased] = useState(false);

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed inset-y-0 right-0 w-[480px] bg-background border-l border-border/60 flex flex-col z-50 shadow-2xl"
    >
      {/* Accent bar */}
      <div className="h-1 w-full" style={{ backgroundColor: bundle.color }} />

      {/* Header */}
      <div className="flex items-start justify-between p-6 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: bundle.color + "20", border: `1.5px solid ${bundle.color}40` }}
          >
            <Rocket className="w-5 h-5" style={{ color: bundle.color }} />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <h2 className="font-bold text-lg text-foreground leading-tight">{bundle.name}</h2>
              {bundle.popular && (
                <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/25">
                  Popular
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${STAGE_COLORS[bundle.stage] || ""}`}>
                {bundle.stage}
              </span>
              <span className="text-xs text-muted-foreground">{bundle.category}</span>
            </div>
          </div>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors mt-1">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Description */}
        <div className="px-6 py-4 border-b border-border/40">
          <p className="text-sm text-muted-foreground leading-relaxed">{bundle.description}</p>

          <div className="grid grid-cols-3 gap-3 mt-4">
            <div className="bg-card/50 border border-border/40 rounded-xl p-3 text-center">
              <Package className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <p className="text-sm font-bold text-foreground">{bundle.tools.length}</p>
              <p className="text-[9px] text-muted-foreground">Tools included</p>
            </div>
            <div className="bg-card/50 border border-border/40 rounded-xl p-3 text-center">
              <Clock className="w-4 h-4 text-muted-foreground mx-auto mb-1" />
              <p className="text-sm font-bold text-foreground">{bundle.setupDays}d</p>
              <p className="text-[9px] text-muted-foreground">Setup time</p>
            </div>
            <div className="bg-card/50 border border-border/40 rounded-xl p-3 text-center">
              <Tag className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
              <p className="text-sm font-bold text-emerald-400">{bundle.discount}%</p>
              <p className="text-[9px] text-muted-foreground">Bundle discount</p>
            </div>
          </div>
        </div>

        {/* Tools list */}
        <div className="px-6 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            What's included
          </p>
          <div className="space-y-2">
            {bundle.tools.map((tool, i) => (
              <motion.div
                key={tool.name}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-3 p-3 bg-card/40 border border-border/40 rounded-xl"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0"
                  style={{ backgroundColor: bundle.color + "20", color: bundle.color, border: `1px solid ${bundle.color}35` }}
                >
                  {tool.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-foreground">{tool.name}</p>
                    <span className="text-[9px] text-muted-foreground bg-muted/40 px-1.5 py-0.5 rounded">{tool.category}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">{tool.purpose}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-semibold text-foreground">{tool.monthlyPrice}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Included perks */}
        <div className="px-6 pb-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
            Every bundle includes
          </p>
          <div className="space-y-2">
            {[
              { icon: Zap, text: "Guided setup walkthrough — each tool configured for your team in order" },
              { icon: Shield, text: "Pre-built integrations between every tool in the bundle" },
              { icon: Sparkles, text: "Scout AI context — all tools connected to your Company Brain from day one" },
              { icon: Check, text: "90-day dedicated onboarding support" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                <Icon className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Purchase footer */}
      <div className="p-5 border-t border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-0.5">Bundle price</p>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-foreground">${bundle.monthlyTotal.toLocaleString()}</span>
              <span className="text-sm text-muted-foreground">/mo</span>
              <span className="text-xs text-muted-foreground line-through">${bundle.originalTotal.toLocaleString()}</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold text-emerald-400">Save ${(bundle.originalTotal - bundle.monthlyTotal).toLocaleString()}/mo</p>
            <p className="text-[10px] text-muted-foreground">{bundle.discount}% bundle discount</p>
          </div>
        </div>

        {purchased ? (
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-semibold text-sm"
          >
            <Check className="w-4 h-4" />
            Stack purchased — check your email for setup instructions
          </motion.div>
        ) : (
          <Button
            className="w-full h-11 font-semibold text-sm gap-2 shadow-lg"
            style={{ backgroundColor: bundle.color }}
            onClick={() => setPurchased(true)}
          >
            <Rocket className="w-4 h-4" />
            Get this stack
            <ArrowRight className="w-4 h-4 ml-auto" />
          </Button>
        )}

        <p className="text-[9px] text-muted-foreground text-center mt-2.5">
          Billed monthly. Cancel or swap tools any time. Setup begins within 24 hours.
        </p>
      </div>
    </motion.div>
  );
}

export default function Bundles() {
  const { data: bundles = [], isLoading } = useListBundles();
  const [selectedBundle, setSelectedBundle] = useState<StackBundle | null>(null);
  const [stageFilter, setStageFilter] = useState("All");
  const [catFilter, setCatFilter] = useState("All");

  const filtered = bundles.filter((b) => {
    if (stageFilter !== "All" && b.stage !== stageFilter) return false;
    if (catFilter !== "All" && b.category !== catFilter) return false;
    return true;
  });

  const totalSavings = bundles.reduce((sum, b) => sum + (b.originalTotal - b.monthlyTotal), 0);

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="pb-20 h-full overflow-y-auto"
      >
        {/* Hero */}
        <div className="px-10 lg:px-14 pt-12 pb-10 border-b border-border/50 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/4 via-transparent to-transparent pointer-events-none" />
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative max-w-2xl"
          >
            <div className="flex items-center gap-2 mb-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted/60 border border-border/60 rounded-full px-3 py-1">
                <Rocket className="w-3 h-3 text-primary" />
                Startup Bundles
              </span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight leading-[1.1] mb-4">
              Launch your stack<br />
              <span className="text-primary">in days, not months.</span>
            </h1>

            <p className="text-base text-muted-foreground leading-relaxed mb-6 max-w-lg">
              Pre-built tool bundles for every startup stage — fully integrated, negotiated at bundle pricing, and set up by our team so you can focus on building.
            </p>

            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{bundles.length}</p>
                <p className="text-xs text-muted-foreground">bundles</p>
              </div>
              <div className="w-px h-8 bg-border/50" />
              <div className="text-center">
                <p className="text-2xl font-bold text-emerald-400">${totalSavings.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">avg. monthly savings</p>
              </div>
              <div className="w-px h-8 bg-border/50" />
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">2–7d</p>
                <p className="text-xs text-muted-foreground">setup time</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Filters */}
        <div className="px-10 lg:px-14 py-5 flex items-center gap-6 border-b border-border/40">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground mr-1">Stage</span>
            {ALL_STAGES.map((s) => (
              <button
                key={s}
                onClick={() => setStageFilter(s)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  stageFilter === s
                    ? "bg-primary/15 border-primary/35 text-primary font-medium"
                    : "border-border/40 text-muted-foreground hover:text-foreground hover:border-border/70"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <div className="w-px h-5 bg-border/40" />

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground mr-1">Type</span>
            {ALL_CATS.map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  catFilter === c
                    ? "bg-primary/15 border-primary/35 text-primary font-medium"
                    : "border-border/40 text-muted-foreground hover:text-foreground hover:border-border/70"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="ml-auto text-xs text-muted-foreground">
            {filtered.length} bundle{filtered.length !== 1 ? "s" : ""}
          </div>
        </div>

        {/* Bundle grid */}
        <div className="px-10 lg:px-14 pt-8">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-64 rounded-2xl bg-muted/20 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No bundles match your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((bundle) => (
                <BundleCard
                  key={bundle.id}
                  bundle={bundle}
                  onClick={() => setSelectedBundle(bundle)}
                />
              ))}
            </div>
          )}

          {/* Custom bundle CTA */}
          <div className="mt-10 p-6 rounded-2xl border border-border/50 bg-card/30 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-foreground mb-1">Need something custom?</h3>
              <p className="text-sm text-muted-foreground">
                Tell us your stage, team size, and goals — we'll put together a bundle that fits.
              </p>
            </div>
            <Button variant="outline" className="shrink-0 gap-2 ml-6">
              Build custom stack
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Detail panel overlay */}
      <AnimatePresence>
        {selectedBundle && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBundle(null)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />
            <BundleDetail bundle={selectedBundle} onClose={() => setSelectedBundle(null)} />
          </>
        )}
      </AnimatePresence>
    </>
  );
}
