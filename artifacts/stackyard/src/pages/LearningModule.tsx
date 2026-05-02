import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useGetLearningModule } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { ArrowLeft, Play, Pause, SkipForward, SkipBack, Volume2, MessageSquare, CheckCircle2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

export default function LearningModule() {
  const [, params] = useRoute("/learn/:toolSlug/:moduleSlug");
  const toolSlug = params?.toolSlug || "";
  const moduleSlug = params?.moduleSlug || "";

  const [isPlaying, setIsPlaying] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);

  const { data: module, isLoading } = useGetLearningModule(toolSlug, moduleSlug, {
    query: { enabled: !!(toolSlug && moduleSlug), queryKey: ['/api/learning/modules', toolSlug, moduleSlug] }
  });

  if (isLoading) {
    return (
      <div className="p-8 max-w-6xl mx-auto space-y-8">
        <Skeleton className="w-32 h-6" />
        <Skeleton className="w-full h-[300px] rounded-xl" />
        <div className="grid grid-cols-3 gap-8">
          <Skeleton className="col-span-2 h-[400px] rounded-xl" />
          <Skeleton className="h-[400px] rounded-xl" />
        </div>
      </div>
    );
  }

  if (!module) return <div className="p-8 text-center text-muted-foreground">Module not found</div>;

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden">
      <div className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-6 lg:p-10 pb-32">
          <div className="mb-8 flex items-center gap-4 text-sm text-muted-foreground">
            <Link href="/learn" className="hover:text-foreground transition-colors flex items-center">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Hub
            </Link>
            <span>/</span>
            <span>{module.toolName}</span>
            <span>/</span>
            <span className="text-foreground">{module.title}</span>
          </div>

          <div className="mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold font-display text-foreground mb-4">{module.title}</h1>
            <p className="text-lg text-muted-foreground max-w-3xl">{module.description}</p>
          </div>

          {/* Audio Player UI - NotebookLM inspired */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden mb-12 shadow-xl">
            <div className="p-8 pb-6 flex flex-col md:flex-row items-center gap-8 border-b border-border">
              <div className="w-24 h-24 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                <Volume2 className="w-10 h-10 text-primary" />
                {isPlaying && (
                  <div className="absolute inset-0 border-2 border-primary/50 rounded-full animate-ping"></div>
                )}
              </div>
              
              <div className="flex-1 w-full">
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <Badge variant="secondary" className="mb-2 bg-accent/10 text-accent font-mono text-[10px]">Deep Dive Audio</Badge>
                    <h3 className="font-semibold text-lg text-foreground">Hosts discussing: {module.chapters[activeChapter]?.title || "Overview"}</h3>
                  </div>
                  <div className="text-mono text-sm text-muted-foreground">
                    12:45 / {module.duration}
                  </div>
                </div>

                {/* Waveform Visualization Placeholder */}
                <div className="h-12 flex items-center justify-between gap-[2px] opacity-70 cursor-pointer">
                  {Array.from({ length: 100 }).map((_, i) => {
                    const isActive = i < 30;
                    const height = Math.max(10, Math.random() * 100);
                    return (
                      <div 
                        key={i} 
                        className={`w-full rounded-full transition-all duration-200 ${isActive ? 'bg-primary' : 'bg-border'}`}
                        style={{ height: `${isActive && isPlaying ? height : height * 0.5}%` }}
                      ></div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="bg-muted/30 px-8 py-4 flex items-center justify-center gap-6">
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <SkipBack className="w-5 h-5" />
              </Button>
              <Button 
                size="icon" 
                className="w-14 h-14 rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                <SkipForward className="w-5 h-5" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="bg-card border border-border rounded-xl overflow-hidden">
                <div className="bg-muted/50 px-6 py-4 border-b border-border flex items-center justify-between">
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-muted-foreground" />
                    Transcript & Notes
                  </h3>
                </div>
                <div className="p-6 prose prose-invert max-w-none text-muted-foreground">
                  <p>In this module, we're looking at how {module.toolName} fits into Ardent Robotics' specific use cases. Based on the 200-person engineering structure...</p>
                  {/* Mock transcript content */}
                  <div className="pl-4 border-l-2 border-primary/50 my-6">
                    <p className="text-foreground italic">"The key shift here is moving from decentralized issue tracking to a unified graph. Let's look at the setup."</p>
                  </div>
                  <p>{module.transcript || "Full transcript is available while audio plays. Follow along or read at your own pace."}</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display font-bold text-lg mb-4 text-foreground">Chapters</h3>
              <div className="space-y-2">
                {module.chapters.map((chapter, i) => (
                  <div 
                    key={chapter.id}
                    onClick={() => setActiveChapter(i)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all ${
                      i === activeChapter 
                        ? 'bg-primary/10 border-primary/30' 
                        : 'bg-card border-border hover:border-primary/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5">
                          {chapter.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-primary" />
                          ) : i === activeChapter ? (
                            <div className="w-4 h-4 rounded-full border-2 border-primary bg-primary/20" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-muted" />
                          )}
                        </div>
                        <div>
                          <div className={`text-sm font-medium ${i === activeChapter ? 'text-primary' : 'text-foreground'}`}>
                            {chapter.title}
                          </div>
                          <div className="text-xs text-muted-foreground mt-1 font-mono">{chapter.duration}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <Button className="w-full mt-6" variant="outline">
                Take Module Quiz <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
