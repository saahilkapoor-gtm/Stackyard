import { useState } from "react";
import { useListLearningModules, useGetLearningProgress } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { PlayCircle, Award, Clock, BookOpen, Search, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function Learn() {
  const [search, setSearch] = useState("");
  
  const { data: modules, isLoading: isModulesLoading } = useListLearningModules();
  const { data: progress, isLoading: isProgressLoading } = useGetLearningProgress();

  const filteredModules = modules?.filter(m => 
    m.title.toLowerCase().includes(search.toLowerCase()) || 
    m.toolName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8 lg:p-12 max-w-7xl mx-auto pb-24">
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-foreground font-display mb-2">Learning Hub</h1>
        <p className="text-muted-foreground">Master the tools in Ardent Robotics' stack.</p>
      </div>

      {/* Progress Summary */}
      {isProgressLoading ? (
        <Skeleton className="w-full h-32 mb-12 rounded-xl" />
      ) : progress ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-12">
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-2 text-muted-foreground">
                <BookOpen className="w-4 h-4" />
                <h3 className="text-sm font-medium">Modules</h3>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono text-foreground">{progress.completedModules}</span>
                <span className="text-sm text-muted-foreground">/ {progress.totalModules}</span>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-2 text-muted-foreground">
                <Clock className="w-4 h-4" />
                <h3 className="text-sm font-medium">Hours Learned</h3>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold font-mono text-foreground">{progress.completedHours}</span>
                <span className="text-sm text-muted-foreground">/ {progress.totalHours}h</span>
              </div>
            </CardContent>
          </Card>
          <Card className="md:col-span-2 bg-primary/5 border-primary/20 relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-primary/10 rounded-full blur-2xl"></div>
            <CardContent className="p-6 flex items-center justify-between h-full">
              <div>
                <h3 className="font-semibold text-primary mb-1">Weekly Goal: 2 hours</h3>
                <p className="text-sm text-muted-foreground">You're on track! 1.5h completed.</p>
              </div>
              <Award className="w-10 h-10 text-primary opacity-80" />
            </CardContent>
          </Card>
        </div>
      ) : null}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
        <h2 className="text-xl font-bold font-display text-foreground">Available Modules</h2>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search modules..." 
            className="pl-9 bg-card border-border"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isModulesLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="bg-card/50 border-border"><CardContent className="p-6 h-[200px] flex items-center justify-center"><Skeleton className="w-full h-full" /></CardContent></Card>
          ))
        ) : filteredModules?.length === 0 ? (
          <div className="col-span-full py-12 text-center text-muted-foreground">
            No modules found matching your search.
          </div>
        ) : (
          filteredModules?.map((mod, i) => (
            <motion.div
              key={mod.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.05, 0.3) }}
            >
              <Link href={`/learn/${mod.toolSlug}/${mod.moduleSlug}`}>
                <Card className="bg-card/50 hover:bg-card border-border hover:border-primary/40 transition-all cursor-pointer group h-full flex flex-col overflow-hidden">
                  <div className="h-2 w-full bg-muted">
                    <div className="h-full bg-primary transition-all duration-500" style={{ width: `${mod.progress}%` }}></div>
                  </div>
                  <CardContent className="p-6 flex-1 flex flex-col">
                    <div className="flex justify-between items-start mb-4">
                      <Badge variant="secondary" className="bg-background border-border text-xs">
                        {mod.toolName}
                      </Badge>
                      <Badge variant="outline" className={`text-[10px] font-mono uppercase ${
                        mod.difficulty === 'beginner' ? 'text-green-500 border-green-500/30' :
                        mod.difficulty === 'intermediate' ? 'text-amber-500 border-amber-500/30' :
                        'text-red-500 border-red-500/30'
                      }`}>
                        {mod.difficulty}
                      </Badge>
                    </div>
                    
                    <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors mb-2 line-clamp-2">{mod.title}</h3>
                    <p className="text-sm text-muted-foreground mb-6 line-clamp-2 flex-1">{mod.description}</p>
                    
                    <div className="flex items-center justify-between pt-4 border-t border-border/50 text-sm">
                      <div className="flex items-center gap-4 text-muted-foreground">
                        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {mod.duration}</span>
                        <span className="flex items-center gap-1.5"><PlayCircle className="w-3.5 h-3.5" /> {mod.chaptersCount} steps</span>
                      </div>
                      {mod.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                      ) : (
                        <span className="text-xs font-mono font-medium text-foreground">{mod.progress}%</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
