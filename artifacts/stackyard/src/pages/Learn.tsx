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
  CheckCircle2, Flame, Plus, Trash2, Sparkles, BookMarked,
  User, ChevronRight, Zap, Edit2,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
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

type TabId = "for-you" | "all" | "mine";

function ModuleCard({ mod, index }: { mod: { id: string; toolSlug: string; toolName: string; moduleSlug: string; title: string; description: string; duration: string; progress: number; completed: boolean; chaptersCount: number; difficulty: string; reason?: string }; index: number }) {
  const diffConfig = DIFFICULTY_CONFIG[mod.difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.05, 0.25) }}
    >
      <Link href={`/learn/${mod.toolSlug}/${mod.moduleSlug}`}>
        <div className="group bg-card hover:bg-card/80 border border-border rounded-xl cursor-pointer transition-colors overflow-hidden h-full flex flex-col">
          {/* Progress bar */}
          <div className="h-0.5 w-full bg-muted/40">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${mod.progress}%` }}
              transition={{ duration: 0.8, delay: index * 0.06 }}
              className="h-full bg-primary"
            />
          </div>
          <div className="p-5 flex-1 flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <Badge variant="outline" className="border-border/70 bg-background/50 text-xs font-medium text-foreground/80">
                {mod.toolName}
              </Badge>
              <Badge variant="outline" className={`text-[9px] font-mono uppercase tracking-widest px-2 ${diffConfig.className}`}>
                {diffConfig.label}
              </Badge>
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors mb-1.5 line-clamp-2 leading-snug">
                {mod.title}
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{mod.description}</p>
            </div>
            {mod.reason && (
              <div className="flex items-center gap-1.5 text-[10px] text-primary bg-primary/6 border border-primary/15 rounded px-2 py-1">
                <Sparkles className="w-2.5 h-2.5 shrink-0" />
                <span className="line-clamp-1">{mod.reason}</span>
              </div>
            )}
            <div className="flex items-center justify-between pt-3 border-t border-border/60 text-xs text-muted-foreground">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {mod.duration}</span>
                <span className="flex items-center gap-1"><PlayCircle className="w-3 h-3" /> {mod.chaptersCount} steps</span>
              </div>
              {mod.completed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : mod.progress > 0 ? (
                <span className="font-mono text-primary text-[10px]">{mod.progress}%</span>
              ) : null}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

function ProfileSetupCard({ onSetup }: { onSetup: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="col-span-full"
    >
      <div className="flex flex-col items-center text-center py-14 px-8 bg-card border border-dashed border-border rounded-xl">
        <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mb-4">
          <User className="w-5 h-5 text-primary" />
        </div>
        <h3 className="font-semibold text-foreground mb-1.5">Personalize your learning</h3>
        <p className="text-sm text-muted-foreground max-w-sm mb-6 leading-relaxed">
          Tell us your role, team, and what you want to learn — we'll recommend the right modules in the right order for you.
        </p>
        <Button onClick={onSetup} className="bg-primary hover:bg-primary/90 text-white gap-2 h-9">
          <Sparkles className="w-3.5 h-3.5" />
          Set up my profile
        </Button>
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
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.toolName.toLowerCase().includes(search.toLowerCase())
  );

  const filteredRecs = recommendations?.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.toolName.toLowerCase().includes(search.toLowerCase())
  );

  const filteredCustom = customModules?.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.topic.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    await deleteModule({ id });
    await queryClient.invalidateQueries({ queryKey: getListCustomModulesQueryKey() });
  };

  return (
    <div className="p-8 lg:p-10 max-w-7xl mx-auto pb-24">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-start justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-1">Learning Hub</h1>
          <p className="text-sm text-muted-foreground">Master the tools in Ardent Robotics' stack.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* Profile button */}
          {hasProfile ? (
            <button
              onClick={() => setProfileDrawerOpen(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card hover:bg-card/80 transition-colors text-sm text-muted-foreground hover:text-foreground"
            >
              <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-[9px] font-bold text-white">
                {(profile?.name || profile?.role || "U").charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:block">{profile?.name || profile?.role}</span>
              <Edit2 className="w-3 h-3" />
            </button>
          ) : (
            <button
              onClick={() => setProfileDrawerOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-primary/30 bg-primary/6 hover:bg-primary/10 transition-colors text-sm text-primary"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Personalize
            </button>
          )}
          <Button
            onClick={() => setDrawerOpen(true)}
            variant="outline"
            size="sm"
            className="border-border gap-1.5 h-9"
          >
            <Plus className="w-3.5 h-3.5" />
            Build a Module
          </Button>
        </div>
      </motion.div>

      {/* Progress Summary */}
      {!isProgressLoading && progress && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-7"
        >
          <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <BookOpen className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold font-mono text-foreground">{progress.completedModules}</span>
                <span className="text-sm text-muted-foreground">/ {progress.totalModules}</span>
              </div>
              <p className="text-xs text-muted-foreground">Modules done</p>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold font-mono text-foreground">{progress.completedHours}</span>
                <span className="text-sm text-muted-foreground">/ {progress.totalHours}h</span>
              </div>
              <p className="text-xs text-muted-foreground">Hours learned</p>
            </div>
          </div>

          <div className="sm:col-span-2 bg-card border border-border rounded-xl p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1.5">
                  <Flame className="w-3.5 h-3.5 text-primary" />
                  <h3 className="font-medium text-sm text-foreground">Weekly goal: 2 hours</h3>
                </div>
                <p className="text-xs text-muted-foreground mb-3">1.5h completed this week.</p>
                <Progress value={75} className="h-1 bg-muted" />
              </div>
              <Award className="w-9 h-9 text-primary/40 shrink-0" />
            </div>
          </div>
        </motion.div>
      )}
      {isProgressLoading && <Skeleton className="w-full h-24 mb-7 rounded-xl" />}

      {/* Personalized banner — only show if no profile */}
      {!isProfileLoading && !hasProfile && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between gap-4 px-5 py-3.5 mb-5 bg-primary/6 border border-primary/20 rounded-xl"
        >
          <div className="flex items-center gap-3">
            <Zap className="w-4 h-4 text-primary shrink-0" />
            <p className="text-sm text-foreground">
              <span className="font-medium">Get personalized recommendations.</span>{" "}
              <span className="text-muted-foreground">Set up your profile to see courses picked for your role.</span>
            </p>
          </div>
          <button
            onClick={() => setProfileDrawerOpen(true)}
            className="flex items-center gap-1 text-sm text-primary font-medium hover:text-primary/80 transition-colors whitespace-nowrap"
          >
            Set up <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </motion.div>
      )}

      {/* Tabs + search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-0.5 bg-muted/40 border border-border/60 rounded-lg p-1">
          {([
            { id: "for-you" as TabId, label: "For You", icon: Sparkles },
            { id: "all" as TabId, label: "All Modules", icon: BookOpen },
            { id: "mine" as TabId, label: "My Modules", icon: BookMarked, count: customModules?.length },
          ]).map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`relative flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === id
                  ? "bg-card text-foreground shadow-sm border border-border/60"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
              {count !== undefined && count > 0 && (
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                  activeTab === id ? "bg-muted text-muted-foreground" : "bg-primary/15 text-primary"
                }`}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search modules..."
            className="pl-9 h-8 bg-card border-border/80 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* FOR YOU TAB */}
        {activeTab === "for-you" && (
          <motion.div
            key="for-you"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {!hasProfile ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                <ProfileSetupCard onSetup={() => setProfileDrawerOpen(true)} />
              </div>
            ) : isRecsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-card border border-border rounded-xl h-[200px]">
                    <div className="h-0.5 w-full bg-muted" />
                    <div className="p-5"><Skeleton className="h-4 w-1/2 mb-3" /><Skeleton className="h-3 w-full" /></div>
                  </div>
                ))}
              </div>
            ) : !filteredRecs?.length ? (
              <div className="py-16 text-center text-muted-foreground text-sm">
                No recommendations found.
              </div>
            ) : (
              <>
                {/* Profile context */}
                {profile && (
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-xs text-muted-foreground">
                      Showing recommendations for
                    </span>
                    <span className="text-xs font-medium text-foreground bg-muted border border-border rounded-full px-2.5 py-0.5">
                      {profile.name || profile.role} · {profile.team}
                    </span>
                    <button
                      onClick={() => setProfileDrawerOpen(true)}
                      className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                    >
                      <Edit2 className="w-2.5 h-2.5" /> Edit
                    </button>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredRecs?.map((mod, i) => (
                    <ModuleCard key={mod.id} mod={mod} index={i} />
                  ))}
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* ALL MODULES TAB */}
        {activeTab === "all" && (
          <motion.div
            key="all"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            {isModulesLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-card border border-border rounded-xl h-[200px]">
                    <div className="h-0.5 w-full bg-muted" />
                    <div className="p-5"><Skeleton className="h-4 w-2/3 mb-3" /><Skeleton className="h-3 w-full" /></div>
                  </div>
                ))
              : filteredModules?.length === 0
              ? (
                <div className="col-span-full py-16 text-center text-muted-foreground text-sm">
                  No modules found.
                </div>
              )
              : filteredModules?.map((mod, i) => (
                  <ModuleCard key={mod.id} mod={mod} index={i} />
                ))}
          </motion.div>
        )}

        {/* MY MODULES TAB */}
        {activeTab === "mine" && (
          <motion.div
            key="mine"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {isCustomLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="bg-card border border-border rounded-xl h-[200px]">
                    <div className="h-0.5 w-full bg-muted" />
                    <div className="p-5"><Skeleton className="h-4 w-2/3 mb-3" /><Skeleton className="h-3 w-full" /></div>
                  </div>
                ))}
              </div>
            ) : filteredCustom?.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 gap-4"
              >
                <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                  <BookMarked className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="text-center">
                  <h3 className="font-semibold text-foreground mb-1">
                    {search ? "No modules match your search" : "No custom modules yet"}
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    {search ? "Try a different search term." : "Build a module to document a process or share knowledge with your team."}
                  </p>
                </div>
                {!search && (
                  <Button
                    onClick={() => setDrawerOpen(true)}
                    variant="outline"
                    size="sm"
                    className="gap-2 h-9 border-border"
                  >
                    <Plus className="w-3.5 h-3.5" /> Build a Module
                  </Button>
                )}
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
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
                        <div className="group bg-card hover:bg-card/80 border border-border rounded-xl transition-colors overflow-hidden flex flex-col">
                          <div className="h-0.5 w-full bg-accent/60" />
                          <div className="p-5 flex-1 flex flex-col">
                            <div className="flex justify-between items-start mb-3">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="border-border/70 bg-background/50 text-xs font-medium text-foreground/80">
                                  {mod.topic}
                                </Badge>
                                <span className="flex items-center gap-1 text-[9px] font-mono text-muted-foreground bg-muted/40 border border-border/60 px-1.5 py-0.5 rounded-full">
                                  <Sparkles className="w-2 h-2" /> Custom
                                </span>
                              </div>
                              <Badge variant="outline" className={`text-[9px] font-mono uppercase tracking-widest px-2 ${diffConfig.className}`}>
                                {diffConfig.label}
                              </Badge>
                            </div>
                            <h3 className="font-semibold text-sm text-foreground mb-1.5 line-clamp-2">{mod.title}</h3>
                            <p className="text-xs text-muted-foreground mb-4 line-clamp-2 flex-1 leading-relaxed">{mod.description}</p>
                            <div className="flex items-center justify-between pt-3 border-t border-border/60 text-xs text-muted-foreground">
                              <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1">
                                  <BookOpen className="w-3 h-3" /> {mod.chapters.length} chapters
                                </span>
                                <span className="opacity-50">by {mod.createdBy}</span>
                              </div>
                              <button
                                onClick={() => handleDelete(mod.id)}
                                className="opacity-0 group-hover:opacity-100 text-muted-foreground/50 hover:text-red-400 transition-all p-1 -m-1"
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

                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
                  <button
                    onClick={() => setDrawerOpen(true)}
                    className="w-full h-full min-h-[180px] flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border hover:border-primary/40 text-muted-foreground hover:text-primary transition-all group"
                  >
                    <div className="w-9 h-9 rounded-lg border border-dashed border-current flex items-center justify-center group-hover:bg-primary/6 transition-colors">
                      <Plus className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-medium">New Module</span>
                  </button>
                </motion.div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <BuildModuleDrawer open={drawerOpen} onOpenChange={setDrawerOpen} />
      <ProfileSetupDrawer
        open={profileDrawerOpen}
        onOpenChange={setProfileDrawerOpen}
        existingProfile={profile}
      />
    </div>
  );
}
