import { useState } from "react";
import { useListLearningModules, useGetLearningProgress } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { PlayCircle, Award, Clock, BookOpen, Search, CheckCircle2, Flame } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const DIFFICULTY_CONFIG = {
  beginner: { label: "Beginner", className: "text-emerald-400 border-emerald-500/25 bg-emerald-500/8" },
  intermediate: { label: "Intermediate", className: "text-amber-400 border-amber-500/25 bg-amber-500/8" },
  advanced: { label: "Advanced", className: "text-red-400 border-red-500/25 bg-red-500/8" },
};

export default function Learn() {
  const [search, setSearch] = useState("");

  const { data: modules, isLoading: isModulesLoading } = useListLearningModules();
  const { data: progress, isLoading: isProgressLoading } = useGetLearningProgress();

  const filteredModules = modules?.filter(
    (m) =>
      m.title.toLowerCase().includes(search.toLowerCase()) ||
      m.toolName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 lg:p-12 max-w-7xl mx-auto pb-24">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-3xl font-bold text-foreground font-display mb-1">Learning Hub</h1>
        <p className="text-muted-foreground text-sm">Master the tools in Ardent Robotics' stack.</p>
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

      {/* Modules header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <h2 className="text-lg font-bold font-display text-foreground">Available Modules</h2>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                      {/* Progress bar top */}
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
      </div>
    </div>
  );
}
