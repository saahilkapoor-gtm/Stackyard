import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateCustomModule, getListCustomModulesQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, GripVertical, Sparkles, BookOpen, Clock } from "lucide-react";

interface Chapter {
  id: string;
  title: string;
  duration: string;
  notes: string;
}

interface BuildModuleDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const DIFFICULTY_OPTIONS = [
  { value: "beginner", label: "Beginner", color: "text-emerald-400 border-emerald-500/30 bg-emerald-500/10" },
  { value: "intermediate", label: "Intermediate", color: "text-amber-400 border-amber-500/30 bg-amber-500/10" },
  { value: "advanced", label: "Advanced", color: "text-red-400 border-red-500/30 bg-red-500/10" },
] as const;

function generateId() {
  return `ch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function BuildModuleDrawer({ open, onOpenChange }: BuildModuleDrawerProps) {
  const queryClient = useQueryClient();
  const { mutateAsync: createModule, isPending } = useCreateCustomModule();

  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [difficulty, setDifficulty] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [chapters, setChapters] = useState<Chapter[]>([
    { id: generateId(), title: "", duration: "5 min", notes: "" },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setTitle("");
    setTopic("");
    setDescription("");
    setDifficulty("beginner");
    setChapters([{ id: generateId(), title: "", duration: "5 min", notes: "" }]);
    setErrors({});
  };

  const addChapter = () => {
    setChapters((prev) => [...prev, { id: generateId(), title: "", duration: "5 min", notes: "" }]);
  };

  const removeChapter = (id: string) => {
    if (chapters.length <= 1) return;
    setChapters((prev) => prev.filter((c) => c.id !== id));
  };

  const updateChapter = (id: string, field: keyof Chapter, value: string) => {
    setChapters((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) newErrors.title = "Title is required";
    if (!topic.trim()) newErrors.topic = "Topic is required";
    if (!description.trim()) newErrors.description = "Description is required";
    if (chapters.some((c) => !c.title.trim())) newErrors.chapters = "All chapters need a title";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    await createModule({
      data: {
        title: title.trim(),
        topic: topic.trim(),
        description: description.trim(),
        difficulty,
        chapters: chapters.map((c) => ({
          id: c.id,
          title: c.title.trim(),
          duration: c.duration.trim() || "5 min",
          notes: c.notes.trim() || undefined,
        })),
      },
    });
    await queryClient.invalidateQueries({ queryKey: getListCustomModulesQueryKey() });
    resetForm();
    onOpenChange(false);
  };

  const handleClose = () => {
    resetForm();
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl bg-background border-l border-border overflow-y-auto flex flex-col"
      >
        <SheetHeader className="pb-4 border-b border-border/60">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <div>
              <SheetTitle className="text-foreground font-display text-lg">Build a Module</SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                Create a custom learning module for your team
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="flex-1 py-6 space-y-6 overflow-y-auto pr-1">
          {/* Basic info */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                Module Title
              </label>
              <Input
                placeholder="e.g. Onboarding with HubSpot CRM"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={`bg-card/60 border-border/60 focus:border-primary/50 ${errors.title ? "border-red-500/60" : ""}`}
              />
              {errors.title && <p className="text-xs text-red-400 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                Tool / Topic
              </label>
              <Input
                placeholder="e.g. HubSpot, Notion, GitHub, Custom Process"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className={`bg-card/60 border-border/60 focus:border-primary/50 ${errors.topic ? "border-red-500/60" : ""}`}
              />
              {errors.topic && <p className="text-xs text-red-400 mt-1">{errors.topic}</p>}
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                Description
              </label>
              <Textarea
                placeholder="What will teammates learn? Keep it to 1–2 sentences."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className={`bg-card/60 border-border/60 focus:border-primary/50 resize-none ${errors.description ? "border-red-500/60" : ""}`}
              />
              {errors.description && <p className="text-xs text-red-400 mt-1">{errors.description}</p>}
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2 block">
                Difficulty
              </label>
              <div className="flex gap-2">
                {DIFFICULTY_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setDifficulty(opt.value)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono uppercase tracking-wider transition-all ${
                      difficulty === opt.value
                        ? opt.color
                        : "border-border/40 bg-card/40 text-muted-foreground hover:border-border"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Chapters */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Chapters <span className="text-muted-foreground/50 normal-case font-normal tracking-normal ml-1">({chapters.length})</span>
              </label>
              {errors.chapters && <p className="text-xs text-red-400">{errors.chapters}</p>}
            </div>

            <div className="space-y-3">
              <AnimatePresence initial={false}>
                {chapters.map((chapter, i) => (
                  <motion.div
                    key={chapter.id}
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <div className="bg-card/40 border border-border/50 rounded-xl p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <GripVertical className="w-3.5 h-3.5 text-muted-foreground/40 shrink-0" />
                        <span className="text-[10px] font-mono text-muted-foreground/60 uppercase tracking-wider">
                          Chapter {i + 1}
                        </span>
                        <div className="flex-1" />
                        <button
                          onClick={() => removeChapter(chapter.id)}
                          disabled={chapters.length <= 1}
                          className="text-muted-foreground/40 hover:text-red-400 disabled:opacity-20 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <Input
                          placeholder="Chapter title"
                          value={chapter.title}
                          onChange={(e) => updateChapter(chapter.id, "title", e.target.value)}
                          className="col-span-2 h-8 bg-background/60 border-border/40 text-sm focus:border-primary/40"
                        />
                        <div className="relative">
                          <Clock className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground/50" />
                          <Input
                            placeholder="5 min"
                            value={chapter.duration}
                            onChange={(e) => updateChapter(chapter.id, "duration", e.target.value)}
                            className="h-8 pl-6 bg-background/60 border-border/40 text-sm font-mono focus:border-primary/40"
                          />
                        </div>
                      </div>

                      <Input
                        placeholder="Notes or key takeaway (optional)"
                        value={chapter.notes}
                        onChange={(e) => updateChapter(chapter.id, "notes", e.target.value)}
                        className="h-8 bg-background/60 border-border/40 text-xs text-muted-foreground focus:border-primary/40"
                      />
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            <button
              onClick={addChapter}
              className="mt-3 w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-border/50 text-xs text-muted-foreground hover:border-primary/40 hover:text-primary transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Chapter
            </button>
          </div>

          {/* Preview */}
          {title && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/15 rounded-xl p-4"
            >
              <p className="text-[10px] font-mono text-muted-foreground/60 uppercase tracking-wider mb-2">Preview</p>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/15 border border-primary/20 flex items-center justify-center shrink-0">
                  <BookOpen className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-foreground line-clamp-1">{title}</h4>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{description || "No description yet"}</p>
                  <div className="flex items-center gap-2 mt-2">
                    {topic && (
                      <Badge variant="outline" className="text-[9px] px-2 border-border/60">
                        {topic}
                      </Badge>
                    )}
                    <Badge
                      variant="outline"
                      className={`text-[9px] px-2 font-mono uppercase tracking-wider ${
                        DIFFICULTY_OPTIONS.find((o) => o.value === difficulty)?.color
                      }`}
                    >
                      {difficulty}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      {chapters.filter((c) => c.title).length} chapters
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        <div className="pt-4 border-t border-border/60 flex gap-2">
          <Button variant="outline" className="flex-1" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={handleSubmit}
            disabled={isPending}
          >
            {isPending ? "Creating..." : "Create Module"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
