import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListLearningModules,
  useGetLearningProgress,
  useListCustomModules,
  useDeleteCustomModule,
  useGetLearningProfile,
  useGetLearningRecommendations,
  getListCustomModulesQueryKey,
} from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlayCircle, Award, Clock, BookOpen, Search,
  CheckCircle2, Flame, Plus, Sparkles, BookMarked,
  User, ChevronRight, Zap, Edit2, Trash2, TrendingUp,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import BuildModuleDrawer from "@/components/learn/BuildModuleDrawer";
import ProfileSetupDrawer from "@/components/learn/ProfileSetupDrawer";

const DIFFICULTY_CONFIG = {
  beginner: { label: "Beginner", className: "text-emerald-400 border-emerald-500/25 bg-emerald-500/8" },
  intermediate: { label: "Intermediate", className: "text-amber-400 border-amber-500/25 bg-amber-500/8" },
  advanced: { label: "Advanced", className: "text-red-400 border-red-500/25 bg-red-500/8" },
};

const TOOL_COLORS: Record<string, string> = {
  linear: "bg-[#5E6AD2]",
  figma: "bg-[#F24E1E]",
  notion: "bg-[#FFFFFF]",
  github: "bg-[#24292F]",
  slack: "bg-[#4A154B]",
  datadog: "bg-[#632CA6]",
  mixpanel: "bg-[#7856FF]",
  rippling: "bg-[#F04E37]",
  stripe: "bg-[#635BFF]",
  intercom: "bg-[#286EFA]",
};

type TabId = "for-you" | "all" | "mine";

function ProgressRing({ progress, size = 36 }: { progress: number; size?: number }) {
  const r = (size - 4) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={2} className="text-border" />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke="currentColor" strokeWidth={2} className="text-primary"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.8s ease" }}
      />
    </svg>
  );
}

function ToolDot({ slug }: { slug: string }) {
  const color = TOOL_COLORS[slug] || "bg-primary";
  return <span className={`inline-block w-2 h-2 rounded-full ${color} shrink-0`} />;
}

function ModuleCard({ mod, index }: {
  mod: {
    id: string; toolSlug: string; toolName: string; moduleSlug: string;
    title: string; description: string; duration: string;
    progress: number; completed: boolean; chaptersCount: number;
    difficulty: string; reason?: string;
  };
  index: number;
}) {
  const diffConfig = DIFFICULTY_CONFIG[mod.difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.25) }}
      className="h-full"
    >
      <Link href={`/learn/${mod.toolSlug}/${mod.moduleSlug}`}>
        <div className="group relative bg-card border border-border/70 rounded-xl cursor-pointer transition-all hover:border-primary/40 hover:shadow-[0_0_0_1px_rgba(124,92,255,0.15),0_4px_24px_rgba(0,0,0,0.3)] overflow-hidden h-full flex flex-col">
          {/* Top accent strip */}
          <div className="h-[3px] w-full bg-border/40 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${mod.completed ? 100 : mod.progress}%` }}
              transition={{ duration: 0.9, delay: index * 0.06, ease: "easeOut" }}
              className={mod.completed ? "h-full bg-emerald-500" : "h-full bg-primary"}
            />
          </div>

          <div className="p-5 flex-1 flex flex-col gap-3">
            {/* Header row */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ToolDot slug={mod.toolSlug} />
                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider truncate">
                  {mod.toolName}
                </span>
              </div>
              <Badge variant="outline" className={`text-[9px] font-mono uppercase tracking-widest px-2 shrink-0 ${diffConfig.className}`}>
                {diffConfig.label}
              </Badge>
            </div>

            {/* Title + description */}
            <div className="flex-1">
              <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors mb-1.5 line-clamp-2 leading-snug">
                {mod.title}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{mod.description}</p>
            </div>

            {/* AI reason pill */}
            {mod.reason && (
              <div className="flex items-start gap-1.5 text-[10px] text-primary bg-primary/6 border border-primary/15 rounded-lg px-2.5 py-1.5">
                <Sparkles className="w-2.5 h-2.5 shrink-0 mt-0.5" />
                <span className="line-clamp-2 leading-relaxed">{mod.reason}</span>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-3 border-t border-border/50">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {mod.duration}</span>
                <span className="flex items-center gap-1"><PlayCircle className="w-3 h-3" /> {mod.chaptersCount} chapters</span>
              </div>
              <div className="flex items-center gap-1.5">
                {mod.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : mod.progress > 0 ? (
                  <div className="flex items-center gap-1.5">
                    <ProgressRing progress={mod.progress} size={20} />
                    <span className="text-[10px] font-mono text-primary">{mod.progress}%</span>
                  </div>
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-primary/60 transition-colors" />
                )}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function PersonalizeCard({ onSetup }: { onSetup: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="col-span-full"
    >
      <div className="relative rounded-2xl border border-primary/20 bg-primary/4 overflow-hidden p-8">
        {/* Background pattern */}
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full border border-primary/8"
              style={{
                width: `${(i + 1) * 120}px`,
                height: `${(i + 1) * 120}px`,
                right: `-${i * 30}px`,
                top: `${-60 + i * 10}px`,
              }}
            />
          ))}
        </div>

        <div className="relative flex flex-col md:flex-row items-center md:items-start gap-8">
          <div className="flex-1 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary mb-4">
              <Sparkles className="w-3 h-3" /> AI-Personalized
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">Set up your learning profile</h3>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed mb-6">
              Tell us your role, team, and what you want to master — we'll curate the right modules in the right order, tailored to how Ardent uses each tool.
            </p>
            <Button onClick={onSetup} className="bg-primary hover:bg-primary/90 text-white gap-2 shadow-[0_0_20px_rgba(124,92,255,0.35)]">
              <User className="w-4 h-4" /> Personalize for me
            </Button>
          </div>

          {/* Preview cards */}
          <div className="hidden lg:flex flex-col gap-2 w-64 opacity-60 pointer-events-none select-none">
            {["Getting Started with Linear", "Notion for Engineering Teams", "GitHub Advanced Workflows"].map((title, i) => (
              <div key={i} className="bg-card border border-border/60 rounded-lg p-3 text-xs">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                  <span className="text-muted-foreground font-semibold uppercase tracking-wider text-[10px]">{["Linear", "Notion", "GitHub"][i]}</span>
                </div>
                <p className="text-foreground font-medium text-[11px] line-clamp-1">{title}</p>
                <div className="flex items-center gap-2 mt-2 text-muted-foreground text-[10px]">
                  <Clock className="w-2.5 h-2.5" /> {["18 min", "24 min", "31 min"][i]}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Learn() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("for-you");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileDrawerOpen, setProfileDrawerOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: modules, isLoading: isModulesLoading } = useListLearningModules();
  const { data: progress, isLoading: isProgressLoading } = useGetLearningProgress();
  const { data: customModules, isLoading: isCustomLoading } = useListCustomModules();
  const { data: profile, isLoading: isProfileLoading } = useGetLearningProfile();
  const { data: recommendations, isLoading: isRecsLoading } = useGetLearningRecommendations();
  const { mutateAsync: deleteModule } = useDeleteCustomModule();

  const hasProfile = !isProfileLoading && !!profile;

  const filteredModules = modules?.filter(
    (m) => m.title.toLowerCase().includes(search.toLowerCase()) || m.toolName.toLowerCase().includes(search.toLowerCase())
  );
  const filteredRecs = recommendations?.filter(
    (m) => m.title.toLowerCase().includes(search.toLowerCase()) || m.toolName.toLowerCase().includes(search.toLowerCase())
  );
  const filteredCustom = customModules?.filter(
    (m) => m.title.toLowerCase().includes(search.toLowerCase()) || m.topic.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    await deleteModule({ id });
    await queryClient.invalidateQueries({ queryKey: getListCustomModulesQueryKey() });
  };

  const TABS = [
    { id: "for-you" as TabId, label: "For You", icon: Sparkles },
    { id: "all" as TabId, label: "All Modules", icon: BookOpen },
    { id: "mine" as TabId, label: "My Modules", icon: BookMarked, count: customModules?.length },
  ];

  return (
    <div className="p-8 lg:p-10 max-w-7xl mx-auto pb-28">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight mb-1">Learning Hub</h1>
          <p className="text-sm text-muted-foreground">Master the tools in Ardent Robotics' stack.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {hasProfile ? (
            <button
              onClick={() => setProfileDrawerOpen(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted/30 transition-colors text-sm text-muted-foreground hover:text-foreground"
            >
              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-[9px] font-bold text-white">
                {(profile?.name || profile?.role || "U").charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:block text-xs">{profile?.name || profile?.role}</span>
              <Edit2 className="w-3 h-3" />
            </button>
          ) : (
            <button
              onClick={() => setProfileDrawerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-primary/30 bg-primary/6 hover:bg-primary/10 transition-colors text-sm text-primary"
            >
              <Sparkles className="w-3.5 h-3.5" /> Personalize
            </button>
          )}
          <Button onClick={() => setDrawerOpen(true)} variant="outline" size="sm" className="gap-1.5 h-9 border-border">
            <Plus className="w-3.5 h-3.5" /> Build a Module
          </Button>
        </div>
      </motion.div>

      {/* Stats Row */}
      {!isProgressLoading && progress ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7"
        >
          {/* Modules */}
          <div className="bg-card border border-border/70 rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center shrink-0">
              <BookOpen className="w-4.5 h-4.5 text-violet-400" style={{ width: 18, height: 18 }} />
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold font-mono text-foreground">{progress.completedModules}</span>
                <span className="text-sm text-muted-foreground">/ {progress.totalModules}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">Modules done</p>
            </div>
          </div>

          {/* Hours */}
          <div className="bg-card border border-border/70 rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
              <Clock className="w-4.5 h-4.5 text-amber-400" style={{ width: 18, height: 18 }} />
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold font-mono text-foreground">{progress.completedHours}</span>
                <span className="text-sm text-muted-foreground">/ {progress.totalHours}h</span>
              </div>
              <p className="text-[11px] text-muted-foreground">Hours learned</p>
            </div>
          </div>

          {/* Weekly goal — spans 2 cols on lg */}
          <div className="col-span-2 bg-card border border-border/70 rounded-xl p-4 flex items-center gap-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <Flame className="w-4.5 h-4.5 text-primary" style={{ width: 18, height: 18 }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-foreground">Weekly goal: 2 hours</p>
                <span className="text-xs font-mono text-primary">75%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted/60 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: "75%" }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                  className="h-full rounded-full bg-primary"
                />
              </div>
              <p className="text-[11px] text-muted-foreground mt-1.5">1.5h completed — 30 min to go</p>
            </div>
            <Award className="w-8 h-8 text-primary/30 shrink-0 hidden sm:block" />
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-[72px] rounded-xl" />)}
        </div>
      )}

      {/* No-profile nudge */}
      {!isProfileLoading && !hasProfile && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between gap-4 px-5 py-3.5 mb-6 bg-primary/6 border border-primary/20 rounded-xl"
        >
          <div className="flex items-center gap-3">
            <Zap className="w-4 h-4 text-primary shrink-0" />
            <p className="text-sm">
              <span className="font-semibold text-foreground">Get personalized recommendations.</span>{" "}
              <span className="text-muted-foreground">Set up your profile to see courses picked for your role.</span>
            </p>
          </div>
          <button
            onClick={() => setProfileDrawerOpen(true)}
            className="flex items-center gap-1 text-sm text-primary font-medium hover:text-primary/80 whitespace-nowrap"
          >
            Set up <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}

      {/* Tabs + search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-1 bg-muted/30 border border-border/60 rounded-xl p-1">
          {TABS.map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === id
                  ? "bg-card text-foreground shadow-sm border border-border/60"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
              {count !== undefined && count > 0 && (
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                  activeTab === id ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"
                }`}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-60">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search modules..."
            className="pl-9 h-9 bg-card border-border/80 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">

        {/* FOR YOU */}
        {activeTab === "for-you" && (
          <motion.div key="for-you" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            {!hasProfile ? (
              <div className="grid grid-cols-1 gap-3">
                <PersonalizeCard onSetup={() => setProfileDrawerOpen(true)} />
              </div>
            ) : isRecsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-[220px] rounded-xl" />)}
              </div>
            ) : !filteredRecs?.length ? (
              <div className="py-16 text-center text-muted-foreground text-sm">No recommendations found.</div>
            ) : (
              <>
                {profile && (
                  <div className="flex items-center gap-2.5 mb-5">
                    <TrendingUp className="w-3.5 h-3.5 text-primary" />
                    <span className="text-xs text-muted-foreground">Personalized for</span>
                    <span className="text-xs font-semibold text-foreground bg-muted border border-border rounded-full px-2.5 py-0.5">
                      {profile.name || profile.role} · {profile.team}
                    </span>
                    <button onClick={() => setProfileDrawerOpen(true)} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
                      <Edit2 className="w-2.5 h-2.5" /> Edit
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredRecs?.map((mod, i) => <ModuleCard key={mod.id} mod={mod} index={i} />)}
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* ALL MODULES */}
        {activeTab === "all" && (
          <motion.div key="all" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {isModulesLoading
              ? [...Array(6)].map((_, i) => <Skeleton key={i} className="h-[220px] rounded-xl" />)
              : filteredModules?.length === 0
              ? <div className="col-span-full py-16 text-center text-muted-foreground text-sm">No modules found.</div>
              : filteredModules?.map((mod, i) => <ModuleCard key={mod.id} mod={mod} index={i} />)
            }
          </motion.div>
        )}

        {/* MY MODULES */}
        {activeTab === "mine" && (
          <motion.div key="mine" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
            {isCustomLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-[220px] rounded-xl" />)}
              </div>
            ) : filteredCustom?.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 gap-4">
                <div className="w-14 h-14 rounded-2xl bg-muted border border-border/60 flex items-center justify-center">
                  <BookMarked className="w-6 h-6 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <h3 className="font-semibold text-foreground mb-1.5">{search ? "No modules match" : "No custom modules yet"}</h3>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    {search ? "Try a different search term." : "Build a module to document a process or share knowledge with your team."}
                  </p>
                </div>
                {!search && (
                  <Button onClick={() => setDrawerOpen(true)} variant="outline" size="sm" className="gap-2 h-9 border-border">
                    <Plus className="w-3.5 h-3.5" /> Build a Module
                  </Button>
                )}
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence>
                  {filteredCustom?.map((mod, i) => {
                    const diffConfig = DIFFICULTY_CONFIG[mod.difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
                    return (
                      <motion.div
                        key={mod.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ delay: Math.min(i * 0.05, 0.2) }}
                      >
                        <div className="group bg-card border border-border/70 hover:border-primary/30 rounded-xl transition-all overflow-hidden flex flex-col">
                          <div className="h-[3px] w-full bg-primary/40" />
                          <div className="p-5 flex-1 flex flex-col">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{mod.topic}</span>
                                <span className="flex items-center gap-1 text-[9px] font-mono text-primary bg-primary/8 border border-primary/20 px-1.5 py-0.5 rounded-full">
                                  <Sparkles className="w-2 h-2" /> Custom
                                </span>
                              </div>
                              <Badge variant="outline" className={`text-[9px] font-mono uppercase tracking-widest px-2 ${diffConfig.className}`}>
                                {diffConfig.label}
                              </Badge>
                            </div>
                            <h3 className="font-semibold text-sm text-foreground mb-1.5 line-clamp-2">{mod.title}</h3>
                            <p className="text-xs text-muted-foreground mb-4 line-clamp-2 flex-1 leading-relaxed">{mod.description}</p>
                            <div className="flex items-center justify-between pt-3 border-t border-border/50 text-xs text-muted-foreground">
                              <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1"><BookOpen className="w-3 h-3" /> {mod.chapters.length} chapters</span>
                                <span className="opacity-50">by {mod.createdBy}</span>
                              </div>
                              <button
                                onClick={() => handleDelete(mod.id)}
                                className="opacity-0 group-hover:opacity-100 text-muted-foreground/40 hover:text-red-400 transition-all p-1 -m-1"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <BuildModuleDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <ProfileSetupDrawer open={profileDrawerOpen} onClose={() => setProfileDrawerOpen(false)} />
    </div>
  );
}
