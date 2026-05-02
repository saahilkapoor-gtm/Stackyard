import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListLearningModules,
  useGetLearningProgress,
  useListCustomModules,
  useDeleteCustomModule,
  getListCustomModulesQueryKey,
} from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  PlayCircle, Award, Clock, BookOpen, Search,
  CheckCircle2, Flame, Plus, Trash2, Sparkles, BookMarked,
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import BuildModuleDrawer from "@/components/learn/BuildModuleDrawer";

const DIFFICULTY_CONFIG = {
  beginner: { label: "Beginner", className: "text-emerald-400 border-emerald-500/25 bg-emerald-500/8" },
  intermediate: { label: "Intermediate", className: "text-amber-400 border-amber-500/25 bg-amber-500/8" },
  advanced: { label: "Advanced", className: "text-red-400 border-red-500/25 bg-red-500/8" },
};

type TabId = "curated" | "mine";

export default function Learn() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("curated");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: modules, isLoading: isModulesLoading } = useListLearningModules();
  const { data: progress, isLoading: isProgressLoading } = useGetLearningProgress();
  const { data: customModules, isLoading: isCustomLoading } = useListCustomModules();
  const { mutateAsync: deleteModule } = useDeleteCustomModule();

  const filteredModules = modules?.filter(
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
    <div className="p-8 lg:p-12 max-w-7xl mx-auto pb-24">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground font-display mb-1">Learning Hub</h1>
            <p className="text-muted-foreground text-sm">Master the tools in Ardent Robotics' stack.</p>
          </div>
          <Button
            onClick={() => setDrawerOpen(true)}
            className="shrink-0 bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_20px_rgba(124,92,255,0.25)] gap-2"
          >
            <Plus className="w-4 h-4" />
            Build a Module
          </Button>
        </div>
      </motion.div>

      {/* Progress Summary */}
      {!isProgressLoading && progress && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-10"
        >
          <div className="bg-card/50 border border-border/60 rounded-xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-mono text-foreground">{progress.completedModules}</span>
                <span className="text-sm text-muted-foreground">/ {progress.totalModules}</span>
              </div>
              <p className="text-xs text-muted-foreground">Modules</p>
            </div>
          </div>

          <div className="bg-card/50 border border-border/60 rounded-xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-accent" />
            </div>
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold font-mono text-foreground">{progress.completedHours}</span>
                <span className="text-sm text-muted-foreground">/ {progress.totalHours}h</span>
              </div>
              <p className="text-xs text-muted-foreground">Hours Learned</p>
            </div>
          </div>

          <div className="sm:col-span-2 relative bg-gradient-to-r from-primary/10 to-accent/8 border border-primary/20 rounded-xl p-5 overflow-hidden">
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-primary/15 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute right-12 -bottom-4 w-16 h-16 bg-accent/15 rounded-full blur-xl pointer-events-none" />
            <div className="relative flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Flame className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-sm text-primary">Weekly Goal: 2 hours</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-3">You're on track! 1.5h completed.</p>
                <Progress value={75} className="h-1.5 w-48 bg-muted/50" />
              </div>
              <Award className="w-12 h-12 text-primary opacity-70 shrink-0" />
            </div>
          </div>
        </motion.div>
      )}
      {isProgressLoading && <Skeleton className="w-full h-28 mb-10 rounded-xl" />}

      {/* Tabs + search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-1 bg-card/40 border border-border/50 rounded-xl p-1">
          {([
            { id: "curated" as TabId, label: "Curated", icon: BookOpen },
            { id: "mine" as TabId, label: "My Modules", icon: BookMarked, count: customModules?.length },
          ]).map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === id
                  ? "bg-primary text-primary-foreground shadow-[0_0_12px_rgba(124,92,255,0.3)]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
              {count !== undefined && count > 0 && (
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full ${
                  activeTab === id ? "bg-white/20" : "bg-primary/20 text-primary"
                }`}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search modules..."
            className="pl-9 h-8 bg-card/60 border-border/60 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "curated" ? (
          <motion.div
            key="curated"
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={{ duration: 0.15 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            {isModulesLoading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-card/40 border border-border/60 rounded-xl h-[200px]">
                    <Skeleton className="h-1 w-full rounded-t-xl" />
                    <div className="p-5"><Skeleton className="h-4 w-2/3 mb-3" /><Skeleton className="h-3 w-full" /></div>
                  </div>
                ))
              : filteredModules?.length === 0
              ? (
                <div className="col-span-full py-16 text-center text-muted-foreground text-sm">
                  No modules found matching your search.
                </div>
              )
              : filteredModules?.map((mod, i) => {
                  const diffConfig = DIFFICULTY_CONFIG[mod.difficulty as keyof typeof DIFFICULTY_CONFIG] || DIFFICULTY_CONFIG.beginner;
                  return (
                    <motion.div
                      key={mod.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.05, 0.3) }}
                    >
                      <Link href={`/learn/${mod.toolSlug}/${mod.moduleSlug}`}>
                        <div className="group relative bg-card/50 hover:bg-card/80 border border-border/60 hover:border-primary/40 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-[0_4px_28px_rgba(124,92,255,0.12)] overflow-hidden h-full flex flex-col">
                          <div className="h-1 w-full bg-muted/40">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${mod.progress}%` }}
                              transition={{ duration: 0.8, delay: i * 0.06, ease: "easeOut" }}
                              className="h-full bg-gradient-to-r from-primary to-accent rounded-r-full"
                            />
                          </div>
                          <div className="p-5 flex-1 flex flex-col">
                            <div className="flex justify-between items-start mb-3">
                              <Badge variant="outline" className="border-border/70 bg-background/50 text-xs font-medium text-foreground/80">
                                {mod.toolName}
                              </Badge>
                              <Badge variant="outline" className={`text-[9px] font-mono uppercase tracking-widest px-2 ${diffConfig.className}`}>
                                {diffConfig.label}
                              </Badge>
                            </div>
                            <h3 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors mb-2 line-clamp-2 leading-snug">
                              {mod.title}
                            </h3>
                            <p className="text-xs text-muted-foreground mb-5 line-clamp-2 flex-1 leading-relaxed">{mod.description}</p>
                            <div className="flex items-center justify-between pt-3 border-t border-border/40 text-xs text-muted-foreground">
                              <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {mod.duration}</span>
                                <span className="flex items-center gap-1"><PlayCircle className="w-3 h-3" /> {mod.chaptersCount} steps</span>
                              </div>
                              {mod.completed ? (
                                <CheckCircle2 className="w-4 h-4 text-primary drop-shadow-[0_0_4px_rgba(124,92,255,0.7)]" />
                              ) : mod.progress > 0 ? (
                                <span className="font-mono text-primary text-[10px]">{mod.progress}%</span>
                              ) : null}
                            </div>
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
          </motion.div>
        ) : (
          <motion.div
            key="mine"
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 6 }}
            transition={{ duration: 0.15 }}
          >
            {isCustomLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="bg-card/40 border border-border/60 rounded-xl h-[200px]">
                    <Skeleton className="h-1 w-full rounded-t-xl" />
                    <div className="p-5"><Skeleton className="h-4 w-2/3 mb-3" /><Skeleton className="h-3 w-full" /></div>
                  </div>
                ))}
              </div>
            ) : filteredCustom?.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-24 gap-5"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 flex items-center justify-center">
                  <Sparkles className="w-7 h-7 text-primary" />
                </div>
                <div className="text-center">
                  <h3 className="font-bold text-foreground mb-1">
                    {search ? "No modules match your search" : "No custom modules yet"}
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    {search
                      ? "Try a different search term."
                      : "Build your first module to share knowledge with your team."}
                  </p>
                </div>
                {!search && (
                  <Button
                    onClick={() => setDrawerOpen(true)}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 shadow-[0_0_20px_rgba(124,92,255,0.25)]"
                  >
                    <Plus className="w-4 h-4" />
                    Build a Module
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
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: Math.min(i * 0.05, 0.2) }}
                      >
                        <div className="group relative bg-card/50 hover:bg-card/80 border border-border/60 hover:border-accent/40 rounded-xl transition-all duration-200 hover:shadow-[0_4px_28px_rgba(94,234,212,0.08)] overflow-hidden flex flex-col">
                          {/* Custom module gradient top bar */}
                          <div className="h-1 w-full bg-gradient-to-r from-accent to-primary" />

                          {/* Custom badge */}
                          <div className="absolute top-3 right-3">
                            <span className="flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-accent/80 bg-accent/10 border border-accent/20 px-2 py-0.5 rounded-full">
                              <Sparkles className="w-2.5 h-2.5" /> Custom
                            </span>
                          </div>

                          <div className="p-5 flex-1 flex flex-col">
                            <div className="flex justify-between items-start mb-3 pr-16">
                              <Badge variant="outline" className="border-border/70 bg-background/50 text-xs font-medium text-foreground/80">
                                {mod.topic}
                              </Badge>
                              <Badge variant="outline" className={`text-[9px] font-mono uppercase tracking-widest px-2 ${diffConfig.className}`}>
                                {diffConfig.label}
                              </Badge>
                            </div>

                            <h3 className="font-bold text-sm text-foreground mb-2 line-clamp-2 leading-snug">
                              {mod.title}
                            </h3>
                            <p className="text-xs text-muted-foreground mb-4 line-clamp-2 flex-1 leading-relaxed">{mod.description}</p>

                            <div className="flex items-center justify-between pt-3 border-t border-border/40 text-xs text-muted-foreground">
                              <div className="flex items-center gap-3">
                                <span className="flex items-center gap-1">
                                  <BookOpen className="w-3 h-3" /> {mod.chapters.length} chapters
                                </span>
                                <span className="text-muted-foreground/50">by {mod.createdBy}</span>
                              </div>
                              <button
                                onClick={() => handleDelete(mod.id)}
                                className="opacity-0 group-hover:opacity-100 text-muted-foreground/50 hover:text-red-400 transition-all p-1 -m-1"
                                title="Delete module"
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

                {/* Add more card */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  <button
                    onClick={() => setDrawerOpen(true)}
                    className="w-full h-full min-h-[180px] flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border/40 hover:border-primary/40 text-muted-foreground hover:text-primary transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl border border-dashed border-current flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                      <Plus className="w-5 h-5" />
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
    </div>
  );
}
