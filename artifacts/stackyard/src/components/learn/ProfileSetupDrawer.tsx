import { useState, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  useSaveLearningProfile,
  getGetLearningProfileQueryKey,
  getGetLearningRecommendationsQueryKey,
} from "@workspace/api-client-react";
import type { UserProfile, SaveLearningProfileRequest } from "@workspace/api-client-react";
import {
  X, Upload, CheckCircle2, ChevronRight, User, Building2, Target, BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const TEAMS = [
  "Engineering", "Robotics Engineering", "Design", "Product",
  "Sales", "Marketing", "Customer Success", "Operations", "Finance", "People Ops",
];

const EXPERIENCE_LEVELS = [
  { value: "beginner" as const, label: "New here", desc: "Just joined or onboarding" },
  { value: "intermediate" as const, label: "Getting comfortable", desc: "Been here 3–12 months" },
  { value: "advanced" as const, label: "Power user", desc: "Know the stack well" },
];

const TOOLS = [
  { slug: "linear", name: "Linear" },
  { slug: "github", name: "GitHub" },
  { slug: "datadog", name: "Datadog" },
  { slug: "figma", name: "Figma" },
  { slug: "notion", name: "Notion" },
  { slug: "slack", name: "Slack" },
  { slug: "hubspot", name: "HubSpot" },
  { slug: "stripe", name: "Stripe" },
  { slug: "rippling", name: "Rippling" },
  { slug: "mixpanel", name: "Mixpanel" },
  { slug: "aws", name: "AWS" },
  { slug: "gong", name: "Gong" },
];

interface ProfileSetupDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingProfile?: UserProfile | null;
}

export default function ProfileSetupDrawer({ open, onOpenChange, existingProfile }: ProfileSetupDrawerProps) {
  const queryClient = useQueryClient();
  const { mutateAsync: saveProfile, isPending } = useSaveLearningProfile();

  const [name, setName] = useState(existingProfile?.name || "");
  const [role, setRole] = useState(existingProfile?.role || "");
  const [team, setTeam] = useState(existingProfile?.team || "");
  const [experienceLevel, setExperienceLevel] = useState<"beginner" | "intermediate" | "advanced">(
    existingProfile?.experienceLevel || "beginner"
  );
  const [learningGoals, setLearningGoals] = useState(existingProfile?.learningGoals || "");
  const [toolsToLearn, setToolsToLearn] = useState<string[]>(existingProfile?.toolsToLearn || []);
  const [uploadedContext, setUploadedContext] = useState(existingProfile?.uploadedContext || "");
  const [dragOver, setDragOver] = useState(false);
  const [saved, setSaved] = useState(false);

  const toggleTool = (slug: string) => {
    setToolsToLearn((prev) =>
      prev.includes(slug) ? prev.filter((t) => t !== slug) : [...prev, slug]
    );
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setUploadedContext((prev) => prev ? `${prev}\n\n---\n${text}` : text);
    };
    reader.readAsText(file);
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      setUploadedContext((prev) => prev ? `${prev}\n\n---\n${text}` : text);
    };
    reader.readAsText(file);
  };

  const handleSave = async () => {
    if (!role || !team || !experienceLevel) return;
    const payload: SaveLearningProfileRequest = {
      name: name || undefined,
      role,
      team,
      experienceLevel,
      learningGoals: learningGoals || undefined,
      toolsToLearn,
      uploadedContext: uploadedContext || undefined,
    };
    await saveProfile({ data: payload });
    await queryClient.invalidateQueries({ queryKey: getGetLearningProfileQueryKey() });
    await queryClient.invalidateQueries({ queryKey: getGetLearningRecommendationsQueryKey() });
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      onOpenChange(false);
    }, 1200);
  };

  const isValid = role.trim() && team;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => onOpenChange(false)}
          />
          <motion.div
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed inset-y-0 right-0 w-[420px] bg-card border-l border-border shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between p-5 border-b border-border">
              <div>
                <h2 className="font-semibold text-foreground">
                  {existingProfile ? "Edit your profile" : "Set up your learning profile"}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  We'll use this to recommend the right courses for you.
                </p>
              </div>
              <button onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground transition-colors p-1">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto">
              <div className="p-5 space-y-6">

                {/* Name + Role */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">About you</p>
                  </div>
                  <div className="space-y-2.5">
                    <div>
                      <label className="text-xs text-muted-foreground mb-1.5 block">Your name</label>
                      <Input
                        placeholder="e.g. Jordan Kim"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="bg-background border-border h-9 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground mb-1.5 block">Your role / title <span className="text-red-400">*</span></label>
                      <Input
                        placeholder="e.g. Software Engineer, Product Manager..."
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="bg-background border-border h-9 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Team */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Team <span className="text-red-400">*</span></p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TEAMS.map((t) => (
                      <button
                        key={t}
                        onClick={() => setTeam(t)}
                        className={cn(
                          "px-3 py-1.5 text-xs rounded-lg border font-medium transition-colors",
                          team === t
                            ? "bg-primary text-white border-primary"
                            : "border-border text-muted-foreground hover:text-foreground hover:border-border/80"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Experience */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Experience level</p>
                  </div>
                  <div className="space-y-1.5">
                    {EXPERIENCE_LEVELS.map((lvl) => (
                      <button
                        key={lvl.value}
                        onClick={() => setExperienceLevel(lvl.value)}
                        className={cn(
                          "w-full flex items-center justify-between px-4 py-3 rounded-lg border transition-colors text-left",
                          experienceLevel === lvl.value
                            ? "bg-primary/8 border-primary/30 text-foreground"
                            : "border-border text-muted-foreground hover:border-border/80 hover:text-foreground"
                        )}
                      >
                        <div>
                          <p className={cn("text-sm font-medium", experienceLevel === lvl.value && "text-foreground")}>{lvl.label}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{lvl.desc}</p>
                        </div>
                        {experienceLevel === lvl.value && (
                          <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tools to learn */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Target className="w-3.5 h-3.5 text-muted-foreground" />
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Tools you want to learn</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {TOOLS.map((t) => (
                      <button
                        key={t.slug}
                        onClick={() => toggleTool(t.slug)}
                        className={cn(
                          "flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border font-medium transition-colors",
                          toolsToLearn.includes(t.slug)
                            ? "bg-primary/8 border-primary/30 text-primary"
                            : "border-border text-muted-foreground hover:text-foreground hover:border-border/80"
                        )}
                      >
                        {toolsToLearn.includes(t.slug) && <CheckCircle2 className="w-2.5 h-2.5" />}
                        {t.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Learning goals */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 block">
                    What do you want to learn? <span className="normal-case font-normal">(optional)</span>
                  </label>
                  <textarea
                    placeholder="e.g. I want to get up to speed on Linear and GitHub workflows, understand how the CI/CD pipeline works, and learn how to use Datadog for debugging..."
                    value={learningGoals}
                    onChange={(e) => setLearningGoals(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground/60 resize-none focus:outline-none focus:ring-1 focus:ring-primary/40 transition-colors"
                  />
                </div>

                {/* Upload context */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3 block">
                    Upload context <span className="normal-case font-normal">(optional)</span>
                  </label>
                  <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                    Paste your job description, onboarding doc, or any context — we'll use it to personalize your courses.
                  </p>

                  {/* Drop zone */}
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    className={cn(
                      "border border-dashed rounded-lg p-4 text-center transition-colors",
                      dragOver ? "border-primary/60 bg-primary/5" : "border-border hover:border-border/80"
                    )}
                  >
                    <Upload className="w-4 h-4 text-muted-foreground mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground mb-1">Drop a .txt or .md file here</p>
                    <label className="cursor-pointer text-xs text-primary hover:text-primary/80 transition-colors">
                      or click to browse
                      <input type="file" accept=".txt,.md,.csv" className="hidden" onChange={handleFileInput} />
                    </label>
                  </div>

                  {uploadedContext && (
                    <div className="mt-3 p-3 bg-background border border-border rounded-lg relative">
                      <p className="text-xs text-muted-foreground line-clamp-3 pr-6">{uploadedContext}</p>
                      <button
                        onClick={() => setUploadedContext("")}
                        className="absolute top-2 right-2 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <textarea
                    placeholder="Or paste text directly..."
                    value={uploadedContext}
                    onChange={(e) => setUploadedContext(e.target.value)}
                    rows={3}
                    className="w-full mt-2 px-3 py-2.5 bg-background border border-border rounded-lg text-xs text-foreground placeholder:text-muted-foreground/60 resize-none focus:outline-none focus:ring-1 focus:ring-primary/40 transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-border">
              {saved ? (
                <div className="flex items-center justify-center gap-2 h-9 text-emerald-400 font-medium text-sm">
                  <CheckCircle2 className="w-4 h-4" />
                  Profile saved — updating recommendations…
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => onOpenChange(false)}
                    className="flex-1 h-9 text-muted-foreground hover:text-foreground"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSave}
                    disabled={!isValid || isPending}
                    className="flex-1 bg-primary hover:bg-primary/90 text-white h-9 gap-1.5"
                  >
                    {isPending ? "Saving…" : existingProfile ? "Update profile" : "Get recommendations"}
                    {!isPending && <ChevronRight className="w-3.5 h-3.5" />}
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
