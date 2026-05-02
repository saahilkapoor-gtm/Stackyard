import { useState } from "react";
import { useListDemos } from "@workspace/api-client-react";
import type { ProductDemo } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play, Video, Users, Zap, Star, Eye, Clock, Check,
  X, ChevronRight, Calendar, ArrowRight, ShoppingCart,
  MonitorPlay, MousePointerClick, Radio
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TYPE_META: Record<string, { label: string; icon: React.ElementType; color: string; desc: string }> = {
  recorded:    { label: "Recorded",    icon: Video,             color: "text-violet-400",  desc: "Watch on demand" },
  live:        { label: "Live",        icon: Radio,             color: "text-rose-400",    desc: "Book a slot" },
  interactive: { label: "Interactive", icon: MousePointerClick, color: "text-cyan-400",    desc: "Try it yourself" },
};

const TYPE_FILTERS = ["All", "Recorded", "Live", "Interactive"];
const CAT_FILTERS  = ["All", "CRM", "DevOps", "Analytics", "HR", "Finance", "Productivity", "Design"];

function TypeBadge({ type, small }: { type: string; small?: boolean }) {
  const meta = TYPE_META[type];
  if (!meta) return null;
  const Icon = meta.icon;
  return (
    <span className={cn(
      "inline-flex items-center gap-1 font-medium rounded-full border",
      small ? "text-[9px] px-1.5 py-0.5" : "text-[10px] px-2 py-0.5",
      type === "recorded"    && "bg-violet-400/10 border-violet-400/25 text-violet-400",
      type === "live"        && "bg-rose-400/10 border-rose-400/25 text-rose-400",
      type === "interactive" && "bg-cyan-400/10 border-cyan-400/25 text-cyan-400",
    )}>
      <Icon className={cn(small ? "w-2 h-2" : "w-2.5 h-2.5")} />
      {meta.label}
    </span>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5 text-amber-400">
      <Star className="w-2.5 h-2.5 fill-current" />
      <span className="text-[10px] font-medium">{rating.toFixed(1)}</span>
    </span>
  );
}

function DemoCard({ demo, onClick }: { demo: ProductDemo; onClick: () => void }) {
  const meta = TYPE_META[demo.demoType];
  const Icon = meta?.icon ?? Play;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className="group relative bg-card border border-border/50 rounded-2xl overflow-hidden cursor-pointer hover:border-border hover:shadow-lg transition-all"
    >
      {/* Thumbnail */}
      <div
        className="relative h-40 flex items-center justify-center"
        style={{ backgroundColor: demo.color + "15" }}
      >
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-black"
          style={{ backgroundColor: demo.color + "25", color: demo.color, border: `1.5px solid ${demo.color}40` }}
        >
          {demo.productName.slice(0, 2).toUpperCase()}
        </div>

        {/* Play overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center">
            <Icon className="w-5 h-5 text-white ml-0.5" />
          </div>
        </div>

        {/* Duration pill */}
        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 text-[9px] font-medium px-1.5 py-0.5 rounded bg-black/60 text-white backdrop-blur-sm">
          <Clock className="w-2.5 h-2.5" />
          {demo.durationMin}m
        </div>

        {/* Live dot */}
        {demo.demoType === "live" && (
          <div className="absolute top-2.5 left-2.5 flex items-center gap-1 text-[9px] font-semibold px-1.5 py-0.5 rounded bg-rose-500/80 text-white backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            LIVE
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="font-bold text-foreground text-sm leading-tight group-hover:text-primary transition-colors">
              {demo.productName}
            </h3>
            <p className="text-[10px] text-muted-foreground mt-0.5 line-clamp-1">{demo.tagline}</p>
          </div>
          <TypeBadge type={demo.demoType} small />
        </div>

        <div className="flex items-center gap-3 mb-3">
          <StarRating rating={demo.rating} />
          <span className="flex items-center gap-0.5 text-[10px] text-muted-foreground">
            <Eye className="w-2.5 h-2.5" />
            {demo.views >= 1000 ? `${(demo.views / 1000).toFixed(1)}k` : demo.views}
          </span>
          <span className="text-[10px] text-muted-foreground bg-muted/40 px-1.5 py-0.5 rounded border border-border/40">
            {demo.category}
          </span>
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border/40">
          <div>
            <p className="text-xs font-semibold text-foreground">{demo.pricingBand}</p>
            {demo.trialAvailable && (
              <p className="text-[9px] text-emerald-400">Free trial available</p>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {demo.buyable && (
              <div
                className="text-[9px] font-semibold px-2 py-1 rounded-lg"
                style={{ backgroundColor: demo.color + "20", color: demo.color, border: `1px solid ${demo.color}35` }}
              >
                Buy now
              </div>
            )}
            <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Mock video player ─── */
function VideoPlayer({ demo }: { demo: ProductDemo }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(22);
  const [activeChapter, setActiveChapter] = useState(0);

  return (
    <div className="rounded-xl overflow-hidden border border-border/50" style={{ backgroundColor: demo.color + "08" }}>
      {/* Screen */}
      <div
        className="relative aspect-video flex items-center justify-center"
        style={{ backgroundColor: demo.color + "12" }}
        onClick={() => setPlaying(!playing)}
      >
        <div
          className="w-20 h-20 rounded-3xl flex items-center justify-center text-3xl font-black"
          style={{ backgroundColor: demo.color + "25", color: demo.color }}
        >
          {demo.productName.slice(0, 2).toUpperCase()}
        </div>
        <button
          className="absolute inset-0 flex items-center justify-center group"
          onClick={(e) => { e.stopPropagation(); setPlaying(!playing); }}
        >
          <div className={cn(
            "w-14 h-14 rounded-full flex items-center justify-center transition-all",
            playing ? "bg-white/10 opacity-0 group-hover:opacity-100" : "bg-black/50 backdrop-blur-sm"
          )}>
            {playing
              ? <span className="flex gap-1"><span className="w-1 h-5 bg-white rounded-sm" /><span className="w-1 h-5 bg-white rounded-sm" /></span>
              : <Play className="w-6 h-6 text-white ml-1" />}
          </div>
        </button>
        {playing && (
          <div className="absolute top-3 right-3 flex items-center gap-1 text-[9px] text-white bg-rose-500 px-2 py-0.5 rounded font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" /> PLAYING
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="px-3 pt-2 pb-1">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[9px] text-muted-foreground">{Math.floor(progress / 100 * demo.durationMin)}:{String(Math.floor((progress / 100 * demo.durationMin * 60) % 60)).padStart(2, "0")}</span>
          <div
            className="flex-1 h-1 rounded-full bg-muted/40 cursor-pointer relative"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setProgress(Math.round(((e.clientX - rect.left) / rect.width) * 100));
            }}
          >
            <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, backgroundColor: demo.color }} />
          </div>
          <span className="text-[9px] text-muted-foreground">{demo.durationMin}:00</span>
        </div>
      </div>

      {/* Chapters */}
      {demo.chapters.length > 0 && (
        <div className="px-3 pb-3 space-y-1">
          {demo.chapters.map((ch, i) => (
            <button
              key={i}
              onClick={() => { setActiveChapter(i); setProgress(Math.round((i / demo.chapters.length) * 100)); }}
              className={cn(
                "w-full flex items-center gap-2 text-[10px] px-2 py-1.5 rounded-lg transition-colors text-left",
                activeChapter === i
                  ? "text-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground"
              )}
              style={activeChapter === i ? { backgroundColor: demo.color + "15" } : {}}
            >
              <span className="shrink-0 font-mono" style={{ color: demo.color }}>{ch.time}</span>
              <span className="truncate">{ch.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Slot picker for live demos ─── */
function SlotPicker({ demo }: { demo: ProductDemo }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);

  if (booked) {
    return (
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="rounded-xl p-5 border border-emerald-500/30 bg-emerald-500/8 text-center"
      >
        <div className="w-10 h-10 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-3">
          <Check className="w-5 h-5 text-emerald-400" />
        </div>
        <p className="text-sm font-semibold text-foreground mb-1">Demo booked!</p>
        <p className="text-xs text-muted-foreground">
          A calendar invite and join link from {demo.presenter?.name} will land in your inbox shortly.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-3">
      {demo.presenter && (
        <div className="flex items-center gap-3 p-3 bg-card/50 border border-border/40 rounded-xl">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ backgroundColor: demo.color + "20", color: demo.color }}
          >
            {demo.presenter.name.split(" ").map(n => n[0]).join("")}
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">{demo.presenter.name}</p>
            <p className="text-[10px] text-muted-foreground">{demo.presenter.title}</p>
          </div>
          <div className="ml-auto flex items-center gap-1 text-[9px] text-rose-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
            Live
          </div>
        </div>
      )}

      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
        Pick a time slot
      </p>

      <div className="grid grid-cols-2 gap-2">
        {demo.availableSlots.map((slot) => (
          <button
            key={slot.id}
            onClick={() => setSelected(slot.id)}
            className={cn(
              "text-xs px-3 py-2.5 rounded-xl border text-left transition-all",
              selected === slot.id
                ? "text-foreground font-medium"
                : "border-border/40 text-muted-foreground hover:border-border/70 hover:text-foreground"
            )}
            style={selected === slot.id ? { backgroundColor: demo.color + "15", borderColor: demo.color + "50", color: demo.color } : {}}
          >
            <Calendar className="w-3 h-3 mb-1" style={selected === slot.id ? { color: demo.color } : {}} />
            {slot.label}
          </button>
        ))}
      </div>

      <Button
        className="w-full gap-2 h-10"
        disabled={!selected}
        style={selected ? { backgroundColor: demo.color } : {}}
        onClick={() => setBooked(true)}
      >
        <Users className="w-4 h-4" />
        Book this slot
      </Button>
    </div>
  );
}

/* ─── Interactive launcher ─── */
function InteractiveLauncher({ demo }: { demo: ProductDemo }) {
  const [launched, setLaunched] = useState(false);
  return (
    <div className="rounded-xl overflow-hidden border border-border/50">
      <div
        className="relative aspect-video flex items-center justify-center"
        style={{ backgroundColor: demo.color + "10" }}
      >
        <div className="text-center">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black mx-auto mb-3"
            style={{ backgroundColor: demo.color + "25", color: demo.color }}
          >
            {demo.productName.slice(0, 2).toUpperCase()}
          </div>
          {!launched ? (
            <>
              <p className="text-sm font-semibold text-foreground mb-1">Interactive demo</p>
              <p className="text-xs text-muted-foreground mb-4">No account needed — explore the real product</p>
              <Button
                size="sm"
                className="gap-2"
                style={{ backgroundColor: demo.color }}
                onClick={() => setLaunched(true)}
              >
                <MousePointerClick className="w-3.5 h-3.5" />
                Launch demo
              </Button>
            </>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className="flex items-center gap-1.5 text-xs text-emerald-400 justify-center">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Demo environment loading…
              </div>
              <p className="text-[10px] text-muted-foreground mt-2">
                A sandboxed {demo.productName} instance is spinning up
              </p>
            </motion.div>
          )}
        </div>
      </div>
      {launched && (
        <div className="px-3 pb-3 pt-2 flex items-center gap-2 text-[10px] text-muted-foreground border-t border-border/40">
          <Zap className="w-3 h-3 text-cyan-400" />
          Full feature access · Pre-loaded with sample data · Resets after session
        </div>
      )}
    </div>
  );
}

/* ─── Detail panel ─── */
function DemoDetail({ demo, onClose }: { demo: ProductDemo; onClose: () => void }) {
  const [bought, setBought] = useState(false);
  const meta = TYPE_META[demo.demoType];

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="fixed inset-y-0 right-0 w-[500px] bg-background border-l border-border/60 flex flex-col z-50 shadow-2xl"
    >
      <div className="h-1 w-full" style={{ backgroundColor: demo.color }} />

      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-black"
            style={{ backgroundColor: demo.color + "20", color: demo.color, border: `1.5px solid ${demo.color}40` }}
          >
            {demo.productName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-foreground leading-tight">{demo.productName}</h2>
              <TypeBadge type={demo.demoType} small />
            </div>
            <p className="text-[10px] text-muted-foreground">{demo.tagline}</p>
          </div>
        </div>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="p-5 space-y-5">
          {/* Demo content area */}
          {demo.demoType === "recorded" && <VideoPlayer demo={demo} />}
          {demo.demoType === "live" && <SlotPicker demo={demo} />}
          {demo.demoType === "interactive" && <InteractiveLauncher demo={demo} />}

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-card/50 border border-border/40 rounded-xl p-3 text-center">
              <StarRating rating={demo.rating} />
              <p className="text-[9px] text-muted-foreground mt-1">Rating</p>
            </div>
            <div className="bg-card/50 border border-border/40 rounded-xl p-3 text-center">
              <p className="text-sm font-bold text-foreground">{demo.durationMin}m</p>
              <p className="text-[9px] text-muted-foreground">Duration</p>
            </div>
            <div className="bg-card/50 border border-border/40 rounded-xl p-3 text-center">
              <p className="text-sm font-bold text-foreground">
                {demo.views >= 1000 ? `${(demo.views / 1000).toFixed(1)}k` : demo.views}
              </p>
              <p className="text-[9px] text-muted-foreground">Views</p>
            </div>
          </div>

          {/* Highlights */}
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2.5">
              What you'll see
            </p>
            <div className="space-y-2">
              {demo.highlights.map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-2.5 text-xs text-muted-foreground"
                >
                  <div
                    className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{ backgroundColor: demo.color + "20" }}
                  >
                    <Check className="w-2.5 h-2.5" style={{ color: demo.color }} />
                  </div>
                  <span className="leading-relaxed">{h}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer: buy / trial */}
      {(demo.buyable || demo.trialAvailable) && (
        <div className="p-5 border-t border-border/50 bg-background/80 backdrop-blur-sm space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-0.5">Pricing</p>
              <p className="text-base font-bold text-foreground">{demo.pricingBand}</p>
            </div>
            {demo.trialAvailable && (
              <span className="text-[10px] font-semibold text-emerald-400 bg-emerald-400/10 border border-emerald-400/25 px-2 py-1 rounded-full">
                Free trial available
              </span>
            )}
          </div>

          <div className="flex gap-2">
            {demo.buyable && (
              bought ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-sm font-semibold"
                >
                  <Check className="w-4 h-4" /> Added to your stack
                </motion.div>
              ) : (
                <Button
                  className="flex-1 h-10 gap-2 text-sm font-semibold"
                  style={{ backgroundColor: demo.color }}
                  onClick={() => setBought(true)}
                >
                  <ShoppingCart className="w-4 h-4" />
                  Buy now
                  <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                </Button>
              )
            )}
            {demo.trialAvailable && !bought && (
              <Button variant="outline" className="flex-1 h-10 text-sm gap-2">
                <Zap className="w-3.5 h-3.5" />
                Start free trial
              </Button>
            )}
          </div>
          <p className="text-[9px] text-muted-foreground text-center">
            No sales calls. No spam. Cancel any time.
          </p>
        </div>
      )}
    </motion.div>
  );
}

/* ─── Page ─── */
export default function Demos() {
  const [typeFilter, setTypeFilter] = useState("All");
  const [catFilter,  setCatFilter]  = useState("All");
  const [selected, setSelected] = useState<ProductDemo | null>(null);

  const queryType     = typeFilter === "All" ? undefined : typeFilter.toLowerCase() as "recorded" | "live" | "interactive";
  const queryCategory = catFilter  === "All" ? undefined : catFilter;
  const { data: demos = [], isLoading } = useListDemos({ type: queryType, category: queryCategory });

  const recorded    = demos.filter((d) => d.demoType === "recorded").length;
  const live        = demos.filter((d) => d.demoType === "live").length;
  const interactive = demos.filter((d) => d.demoType === "interactive").length;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-full overflow-y-auto pb-20"
      >
        {/* Hero */}
        <div className="px-10 lg:px-14 pt-12 pb-10 border-b border-border/50 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/4 via-transparent to-transparent pointer-events-none" />
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative max-w-2xl"
          >
            <div className="flex items-center gap-2 mb-5">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted/60 border border-border/60 rounded-full px-3 py-1">
                <MonitorPlay className="w-3 h-3 text-primary" />
                Demo Centre
              </span>
            </div>

            <h1 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight leading-[1.1] mb-4">
              Skip the sales call.<br />
              <span className="text-primary">Watch, try, and buy.</span>
            </h1>

            <p className="text-base text-muted-foreground leading-relaxed mb-6 max-w-lg">
              Every vendor wants a 30-minute discovery call. We built a shortcut — browse demos on your own schedule, explore products hands-on, and purchase directly if you like what you see.
            </p>

            <div className="flex items-center gap-6">
              {[
                { icon: Video,             color: "text-violet-400", label: "Recorded",    count: recorded },
                { icon: Radio,             color: "text-rose-400",   label: "Live",         count: live },
                { icon: MousePointerClick, color: "text-cyan-400",   label: "Interactive",  count: interactive },
              ].map(({ icon: Icon, color, label, count }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon className={cn("w-4 h-4", color)} />
                  <div>
                    <p className="text-base font-bold text-foreground leading-none">{count}</p>
                    <p className="text-[10px] text-muted-foreground">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Filters */}
        <div className="px-10 lg:px-14 py-4 flex items-center gap-5 border-b border-border/40 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground mr-1">Type</span>
            {TYPE_FILTERS.map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  typeFilter === t
                    ? "bg-primary/15 border-primary/35 text-primary font-medium"
                    : "border-border/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="w-px h-5 bg-border/40" />

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-muted-foreground mr-1">Category</span>
            {CAT_FILTERS.map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                  catFilter === c
                    ? "bg-primary/15 border-primary/35 text-primary font-medium"
                    : "border-border/40 text-muted-foreground hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="ml-auto text-xs text-muted-foreground">
            {demos.length} demo{demos.length !== 1 ? "s" : ""}
          </div>
        </div>

        {/* Grid */}
        <div className="px-10 lg:px-14 pt-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-72 rounded-2xl bg-muted/20 animate-pulse" />
              ))}
            </div>
          ) : demos.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <MonitorPlay className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No demos match your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {demos.map((demo) => (
                <DemoCard key={demo.id} demo={demo} onClick={() => setSelected(demo)} />
              ))}
            </div>
          )}

          <div className="mt-10 p-6 rounded-2xl border border-border/50 bg-card/30 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-foreground mb-1">Don't see what you're looking for?</h3>
              <p className="text-sm text-muted-foreground">
                Request a demo from any vendor in the Marketplace — we'll arrange it without the cold call.
              </p>
            </div>
            <Button variant="outline" className="shrink-0 gap-2 ml-6">
              Request a demo
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {selected && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
            />
            <DemoDetail demo={selected} onClose={() => setSelected(null)} />
          </>
        )}
      </AnimatePresence>
    </>
  );
}
