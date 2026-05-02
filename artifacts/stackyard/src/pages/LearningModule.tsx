import { useState, useMemo } from "react";
import { useRoute, Link } from "wouter";
import { useGetLearningModule } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Play, Pause, SkipForward, SkipBack,
  CheckCircle2, ChevronRight, BookOpen, Clock,
  Mic2, FileText, Award, Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const TOOL_ACCENT: Record<string, string> = {
  linear: "#5E6AD2",
  figma: "#F24E1E",
  notion: "#737373",
  github: "#58A6FF",
  slack: "#E01E5A",
  datadog: "#632CA6",
  mixpanel: "#7856FF",
  rippling: "#F04E37",
  stripe: "#635BFF",
  intercom: "#286EFA",
};

function WaveformBar({ active, playing, height }: { active: boolean; playing: boolean; height: number }) {
  return (
    <motion.div
      className="rounded-full flex-1"
      style={{ backgroundColor: active ? "#7C5CFF" : "#2a2a3a" }}
      animate={{ scaleY: active && playing ? [1, 1.4, 0.8, 1.2, 1] : 1 }}
      transition={{ duration: 0.6, repeat: active && playing ? Infinity : 0, repeatType: "loop", delay: Math.random() * 0.3 }}
      initial={{ height: `${height}%` }}
    />
  );
}

export default function LearningModule() {
  const [, params] = useRoute("/learn/:toolSlug/:moduleSlug");
  const toolSlug = params?.toolSlug || "";
  const moduleSlug = params?.moduleSlug || "";

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [progress, setProgress] = useState(32);
  const [activeTab, setActiveTab] = useState<"transcript" | "notes">("transcript");

  const { data: module, isLoading } = useGetLearningModule(toolSlug, moduleSlug, {
    query: { enabled: !!(toolSlug && moduleSlug), queryKey: ["/api/learning/modules", toolSlug, moduleSlug] },
  });

  const accent = TOOL_ACCENT[toolSlug] || "#7C5CFF";

  const barHeights = useMemo(() => Array.from({ length: 64 }, () => Math.max(15, Math.floor(Math.random() * 85))), []);

  if (isLoading) {
    return (
      <div className="p-8 max-w-5xl mx-auto space-y-6">
        <Skeleton className="w-48 h-5" />
        <Skeleton className="w-2/3 h-10" />
        <Skeleton className="w-full h-[220px] rounded-2xl" />
        <div className="grid grid-cols-3 gap-6">
          <Skeleton className="col-span-2 h-[360px] rounded-xl" />
          <Skeleton className="h-[360px] rounded-xl" />
        </div>
      </div>
    );
  }

  if (!module) return <div className="p-8 text-center text-muted-foreground">Module not found</div>;

  const totalSeconds = parseInt(module.duration) * 60 || 1080;
  const elapsed = Math.floor((progress / 100) * totalSeconds);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden">
      <div className="flex-1 overflow-auto">
        <div className="max-w-5xl mx-auto p-6 lg:p-10 pb-28">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-7">
            <Link href="/learn" className="hover:text-foreground transition-colors flex items-center gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" /> Learning Hub
            </Link>
            <span className="text-border/60">/</span>
            <span className="capitalize">{module.toolName}</span>
            <span className="text-border/60">/</span>
            <span className="text-foreground truncate max-w-[200px]">{module.title}</span>
          </div>

          {/* Title block */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <Badge variant="outline" className="border-border/60 text-muted-foreground text-[10px] font-mono uppercase tracking-wider">
                {module.toolName}
              </Badge>
              <span className="w-1 h-1 rounded-full bg-border" />
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="w-3 h-3" /> {module.duration}
              </span>
              <span className="w-1 h-1 rounded-full bg-border" />
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <BookOpen className="w-3 h-3" /> {module.chapters?.length} chapters
              </span>
            </div>
            <h1 className="text-3xl font-bold font-display text-foreground tracking-tight mb-2">{module.title}</h1>
            <p className="text-base text-muted-foreground max-w-2xl leading-relaxed">{module.description}</p>
          </div>

          {/* Audio Player */}
          <div className="rounded-2xl overflow-hidden border border-border/60 mb-10 shadow-2xl bg-card">
            {/* Player header — dark gradient with accent */}
            <div className="relative p-6 overflow-hidden" style={{ background: `linear-gradient(135deg, ${accent}18 0%, #0e0e14 100%)` }}>
              <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${accent}50, transparent)` }} />

              {/* Hosts */}
              <div className="flex items-start gap-4 mb-5">
                <div className="flex -space-x-2 shrink-0">
                  {["A", "B"].map((host, i) => (
                    <div
                      key={host}
                      className="w-9 h-9 rounded-full border-2 border-card flex items-center justify-center text-xs font-bold text-white"
                      style={{ background: i === 0 ? accent : "#2a2a3a", zIndex: i === 0 ? 1 : 0 }}
                    >
                      <Mic2 className="w-3.5 h-3.5" />
                    </div>
                  ))}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Deep Dive Audio</span>
                    {isPlaying && (
                      <span className="flex items-center gap-1 text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-full">
                        <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" /> Live
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-foreground truncate">
                    {module.chapters?.[activeChapter]?.title || "Overview"}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-mono font-bold text-foreground">{fmt(elapsed)}</p>
                  <p className="text-[10px] text-muted-foreground">/ {module.duration}</p>
                </div>
              </div>

              {/* Waveform + scrubber */}
              <div
                className="h-14 flex items-end gap-[2px] cursor-pointer rounded-lg overflow-hidden relative mb-2"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setProgress(Math.round(((e.clientX - rect.left) / rect.width) * 100));
                }}
              >
                {barHeights.map((h, i) => {
                  const isActive = i < Math.floor((progress / 100) * barHeights.length);
                  return <WaveformBar key={i} active={isActive} playing={isPlaying} height={h} />;
                })}
                {/* Playhead */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white/80 shadow-[0_0_6px_rgba(255,255,255,0.5)] pointer-events-none"
                  style={{ left: `${progress}%` }}
                />
              </div>

              {/* Scrub bar */}
              <div className="flex items-center gap-2 text-[10px] font-mono text-muted-foreground">
                <span>{fmt(elapsed)}</span>
                <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full rounded-full bg-primary/60" style={{ width: `${progress}%` }} />
                </div>
                <span>{module.duration}</span>
              </div>
            </div>

            {/* Controls */}
            <div className="px-6 py-4 border-t border-border/40 flex items-center justify-between bg-muted/10">
              <div className="flex items-center gap-1">
                <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-all text-xs font-mono">
                  0.75×
                </button>
                <button className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-all text-xs font-mono">
                  1×
                </button>
                <button className="p-2 rounded-lg text-primary bg-primary/10 text-xs font-mono">
                  1.5×
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => { setProgress(Math.max(0, progress - 10)); }}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-all"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-12 h-12 rounded-full text-primary-foreground flex items-center justify-center shadow-lg transition-all hover:scale-105"
                  style={{ background: accent, boxShadow: `0 0 20px ${accent}50` }}
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
                <button
                  onClick={() => setProgress(Math.min(100, progress + 10))}
                  className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/40 transition-all"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <Volume2 className="w-3.5 h-3.5 text-muted-foreground" />
                <div className="w-20 h-1 bg-muted/60 rounded-full overflow-hidden">
                  <div className="h-full w-4/5 bg-muted-foreground/60 rounded-full" />
                </div>
              </div>
            </div>
          </div>

          {/* Main content: transcript + chapters */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-7">
            {/* Transcript / notes */}
            <div className="bg-card border border-border/70 rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-3.5 border-b border-border/50 bg-muted/20">
                <div className="flex items-center gap-1 p-0.5 bg-muted/40 border border-border/40 rounded-lg">
                  {(["transcript", "notes"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                        activeTab === tab ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {tab === "transcript" ? <FileText className="w-3 h-3" /> : <BookOpen className="w-3 h-3" />}
                      {tab}
                    </button>
                  ))}
                </div>
                <span className="text-[10px] font-mono text-muted-foreground">Chapter {activeChapter + 1}</span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.12 }}
                  className="p-6 space-y-5 text-sm text-muted-foreground leading-relaxed"
                >
                  {activeTab === "transcript" ? (
                    <>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-[9px] font-bold text-primary shrink-0 mt-0.5">A</div>
                        <p>
                          In this module, we're looking at how <span className="text-foreground font-medium">{module.toolName}</span> fits
                          into Ardent Robotics' specific workflows. Based on how your 200-person engineering structure is set up...
                        </p>
                      </div>
                      <div className="ml-9 pl-4 border-l-2 rounded-sm" style={{ borderColor: `${accent}60` }}>
                        <p className="text-foreground/80 italic text-[13px]">
                          "The key shift here is moving from decentralized issue tracking to a unified graph. Let's look at the setup."
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-muted border border-border flex items-center justify-center text-[9px] font-bold text-muted-foreground shrink-0 mt-0.5">B</div>
                        <p>
                          {module.transcript || `Welcome to ${module.toolName} at Ardent Robotics. In this module, you'll learn how our engineering team uses it as the single source of truth for all technical work — from sprint planning to roadmap communication.`}
                        </p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center text-[9px] font-bold text-primary shrink-0 mt-0.5">A</div>
                        <p>
                          Right — and what makes this particularly powerful for Ardent is the bi-directional GitHub sync. Every branch
                          your engineers create automatically ties to an issue, and when the PR merges, the ticket closes itself.
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
                        <p className="text-xs font-semibold text-foreground mb-2">Key takeaway</p>
                        <p className="text-xs">{module.toolName} reduces context-switching for engineering teams by keeping issues, PRs, and roadmap in one place.</p>
                      </div>
                      <div className="rounded-lg border border-border/60 bg-muted/20 p-4">
                        <p className="text-xs font-semibold text-foreground mb-2">To try at Ardent</p>
                        <ul className="text-xs space-y-1.5">
                          <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 shrink-0 mt-0.5 text-primary" /> Set up a cycle for your team's next sprint</li>
                          <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 shrink-0 mt-0.5 text-primary" /> Enable the GitHub integration in workspace settings</li>
                          <li className="flex items-start gap-2"><ChevronRight className="w-3 h-3 shrink-0 mt-0.5 text-primary" /> Create a roadmap view for your Q3 milestones</li>
                        </ul>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Chapters sidebar */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-foreground px-1">Chapters</h3>
              <div className="space-y-1.5">
                {module.chapters?.map((chapter, i) => (
                  <button
                    key={chapter.id}
                    onClick={() => setActiveChapter(i)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 group ${
                      i === activeChapter
                        ? "border-primary/30 bg-primary/8"
                        : "border-border/50 bg-card hover:border-primary/20 hover:bg-muted/20"
                    }`}
                  >
                    {/* Status indicator */}
                    <div className="mt-0.5 shrink-0">
                      {chapter.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : i === activeChapter ? (
                        <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center" style={{ borderColor: accent }}>
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
                        </div>
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-border" />
                      )}
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-medium leading-snug mb-1 ${i === activeChapter ? "text-primary" : "text-foreground"}`}>
                        {chapter.title}
                      </p>
                      <p className="text-[10px] font-mono text-muted-foreground">{chapter.duration}</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* Quiz CTA */}
              <div className="mt-6 rounded-xl border border-border/60 bg-card p-4 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto">
                  <Award className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Test your knowledge</p>
                  <p className="text-xs text-muted-foreground mt-1">5 quick questions on this module</p>
                </div>
                <Button variant="outline" size="sm" className="w-full gap-1.5 border-border/70 text-xs h-8">
                  Take Quiz <ChevronRight className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
