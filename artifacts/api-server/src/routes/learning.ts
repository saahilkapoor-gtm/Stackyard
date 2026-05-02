import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

const MODULES = [
  { id: "m1", toolSlug: "linear", toolName: "Linear", moduleSlug: "getting-started", title: "Getting Started with Linear", description: "Learn how Ardent Robotics uses Linear for sprint planning, issue triage, and roadmap communication.", duration: "18 min", progress: 100, completed: true, chaptersCount: 4, difficulty: "beginner" },
  { id: "m2", toolSlug: "linear", toolName: "Linear", moduleSlug: "advanced-workflows", title: "Advanced Linear Workflows", description: "Automation rules, project milestones, and integrating with GitHub for seamless engineering cycles.", duration: "32 min", progress: 45, completed: false, chaptersCount: 6, difficulty: "intermediate" },
  { id: "m3", toolSlug: "github", toolName: "GitHub", moduleSlug: "pr-workflow", title: "Pull Request Best Practices", description: "Ardent's internal PR process — from branch naming to review assignments and merge strategy.", duration: "24 min", progress: 80, completed: false, chaptersCount: 5, difficulty: "intermediate" },
  { id: "m4", toolSlug: "figma", toolName: "Figma", moduleSlug: "design-system", title: "Using the Ardent Design System", description: "How to navigate, fork, and contribute to the Ardent component library in Figma.", duration: "41 min", progress: 0, completed: false, chaptersCount: 7, difficulty: "beginner" },
  { id: "m5", toolSlug: "notion", toolName: "Notion", moduleSlug: "ops-wiki", title: "Navigating the Ops Wiki", description: "Find anything — runbooks, playbooks, and company policies — in under 30 seconds.", duration: "14 min", progress: 100, completed: true, chaptersCount: 3, difficulty: "beginner" },
  { id: "m6", toolSlug: "hubspot", toolName: "HubSpot", moduleSlug: "pipeline-management", title: "HubSpot Pipeline Management", description: "How the sales team structures deals, automates follow-ups, and forecasts revenue in HubSpot.", duration: "28 min", progress: 20, completed: false, chaptersCount: 5, difficulty: "intermediate" },
  { id: "m7", toolSlug: "datadog", toolName: "Datadog", moduleSlug: "monitoring-101", title: "Datadog Monitoring 101", description: "Setting up dashboards, configuring alerts, and reading APM traces at Ardent scale.", duration: "35 min", progress: 60, completed: false, chaptersCount: 6, difficulty: "intermediate" },
  { id: "m8", toolSlug: "stripe", toolName: "Stripe", moduleSlug: "billing-overview", title: "Stripe Billing Architecture", description: "How Ardent's subscription model maps to Stripe — plans, webhooks, and the payment lifecycle.", duration: "22 min", progress: 0, completed: false, chaptersCount: 4, difficulty: "advanced" },
];

const MODULE_DETAILS: Record<string, object> = {
  "linear/getting-started": {
    chapters: [
      { id: "c1", title: "What is Linear and why we use it", duration: "4 min", timestamp: 0, completed: true },
      { id: "c2", title: "Creating and triaging issues", duration: "6 min", timestamp: 240, completed: true },
      { id: "c3", title: "Sprint cycles and planning", duration: "5 min", timestamp: 600, completed: true },
      { id: "c4", title: "Integrating with GitHub", duration: "3 min", timestamp: 900, completed: true },
    ],
    transcript: "Welcome to Linear at Ardent Robotics. In this module, you'll learn how our engineering team uses Linear as the single source of truth for all technical work. Linear was chosen over Jira for its speed, keyboard-first design, and native GitHub integration...",
    quizQuestions: [
      { id: "q1", question: "What is the default sprint length at Ardent Robotics?", options: ["1 week", "2 weeks", "3 weeks", "1 month"], correctIndex: 1 },
      { id: "q2", question: "Which label should you use for customer-reported bugs?", options: ["bug", "customer-bug", "external", "priority-1"], correctIndex: 1 },
      { id: "q3", question: "How do you link a Linear issue to a GitHub PR?", options: ["Manually in Linear", "Add issue ID in PR title", "Use the GitHub app", "Both B and C work"], correctIndex: 3 },
    ],
  },
  "linear/advanced-workflows": {
    chapters: [
      { id: "c1", title: "Automation rules and templates", duration: "7 min", timestamp: 0, completed: true },
      { id: "c2", title: "Project milestones and dependencies", duration: "6 min", timestamp: 420, completed: true },
      { id: "c3", title: "Custom views and filters", duration: "5 min", timestamp: 780, completed: false },
      { id: "c4", title: "Velocity tracking and metrics", duration: "6 min", timestamp: 1080, completed: false },
      { id: "c5", title: "API access and webhooks", duration: "4 min", timestamp: 1440, completed: false },
      { id: "c6", title: "Advanced GitHub integration", duration: "4 min", timestamp: 1680, completed: false },
    ],
    transcript: "Welcome back. In this advanced module, we dive into the automation layer that makes Linear genuinely powerful at scale...",
    quizQuestions: [
      { id: "q1", question: "Which trigger starts the deployment automation in Linear?", options: ["Issue created", "PR merged", "Status changed to Done", "Branch created"], correctIndex: 1 },
    ],
  },
};

// In-memory store for user-created custom modules
interface CustomModuleChapter {
  id: string;
  title: string;
  duration: string;
  notes?: string;
}

interface CustomModule {
  id: string;
  title: string;
  topic: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  chapters: CustomModuleChapter[];
  createdAt: string;
  createdBy: string;
  isCustom: true;
}

interface UserProfile {
  name?: string;
  role: string;
  team: string;
  experienceLevel: "beginner" | "intermediate" | "advanced";
  learningGoals?: string;
  toolsToLearn?: string[];
  uploadedContext?: string;
  createdAt: string;
  updatedAt: string;
}

// In-memory user profile (null = not set up yet)
let userProfile: UserProfile | null = null;

// Team → preferred tool slugs mapping for recommendations
const TEAM_TOOLS: Record<string, string[]> = {
  Engineering: ["linear", "github", "datadog", "stripe"],
  DevOps: ["datadog", "github", "linear"],
  Design: ["figma", "notion", "linear"],
  Sales: ["hubspot", "notion", "stripe"],
  Finance: ["stripe", "notion", "hubspot"],
  Operations: ["notion", "linear", "hubspot"],
  HR: ["notion", "rippling"],
  Product: ["linear", "notion", "figma", "datadog"],
  Marketing: ["hubspot", "notion", "figma"],
};

function buildRecommendations(profile: UserProfile) {
  const teamTools = TEAM_TOOLS[profile.team] || [];
  const explicitTools = profile.toolsToLearn || [];
  const allPreferred = [...new Set([...explicitTools, ...teamTools])];

  // Score each module
  const scored = MODULES.map((mod) => {
    let score = 0;
    let reason = "";

    // Explicit tool preference is highest signal
    if (explicitTools.includes(mod.toolSlug)) {
      score += 100;
      reason = `You selected ${mod.toolName} as a tool to learn`;
    }

    // Team alignment
    const teamIdx = teamTools.indexOf(mod.toolSlug);
    if (teamIdx !== -1) {
      score += 50 - teamIdx * 5;
      if (!reason) reason = `Commonly used by ${profile.team} teams`;
    }

    // Experience level match
    if (mod.difficulty === profile.experienceLevel) {
      score += 20;
      if (!reason) reason = `Matches your ${profile.experienceLevel} level`;
    } else if (
      (profile.experienceLevel === "intermediate" && mod.difficulty === "beginner") ||
      (profile.experienceLevel === "advanced" && mod.difficulty !== "advanced")
    ) {
      score += 5;
    }

    // Boost in-progress modules
    if (mod.progress > 0 && !mod.completed) {
      score += 30;
      if (!reason) reason = "Pick up where you left off";
    }

    // Don't recommend completed modules (deprioritize)
    if (mod.completed) score -= 80;

    // Keywords in goals
    if (profile.learningGoals) {
      const goals = profile.learningGoals.toLowerCase();
      if (goals.includes(mod.toolName.toLowerCase()) || goals.includes(mod.toolSlug)) {
        score += 40;
        reason = `Matches your learning goal`;
      }
    }

    // Uploaded context keyword match
    if (profile.uploadedContext) {
      const ctx = profile.uploadedContext.toLowerCase();
      if (ctx.includes(mod.toolName.toLowerCase()) || ctx.includes(mod.toolSlug)) {
        score += 25;
        if (!reason) reason = "Relevant to your uploaded context";
      }
    }

    return { ...mod, score, reason: reason || `Recommended for ${profile.team} at Ardent` };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((m, i) => ({ ...m, priority: i + 1 }));
}

// Seed with one example custom module
const CUSTOM_MODULES: CustomModule[] = [
  {
    id: "custom-1",
    title: "Robotics QA Checklist in Notion",
    topic: "Notion",
    description: "Our team's custom guide to structuring QA workflows for hardware validation inside Notion — checklists, templates, and review flows.",
    difficulty: "beginner",
    chapters: [
      { id: "cc1", title: "Setting up the QA database", duration: "5 min", notes: "Use the Ardent QA template from the team library." },
      { id: "cc2", title: "Hardware validation checklist", duration: "8 min", notes: "All physical checks before releasing firmware." },
      { id: "cc3", title: "Review and sign-off flow", duration: "4 min", notes: "Assign reviewers using @mentions in Notion." },
    ],
    createdAt: "2026-04-15T10:00:00Z",
    createdBy: "Priya Singh",
    isCustom: true,
  },
];

let customModuleIdCounter = 2;

// Profile endpoints
router.get("/learning/profile", (_req: Request, res: Response) => {
  res.json(userProfile);
});

router.post("/learning/profile", (req: Request, res: Response) => {
  const { name, role, team, experienceLevel, learningGoals, toolsToLearn, uploadedContext } = req.body as {
    name?: string;
    role: string;
    team: string;
    experienceLevel: "beginner" | "intermediate" | "advanced";
    learningGoals?: string;
    toolsToLearn?: string[];
    uploadedContext?: string;
  };

  if (!role || !team || !experienceLevel) {
    return res.status(400).json({ error: "role, team, and experienceLevel are required" });
  }

  const now = new Date().toISOString();
  userProfile = {
    name,
    role,
    team,
    experienceLevel,
    learningGoals,
    toolsToLearn: toolsToLearn || [],
    uploadedContext,
    createdAt: userProfile?.createdAt || now,
    updatedAt: now,
  };

  return res.json(userProfile);
});

// Recommendations endpoint
router.get("/learning/recommendations", (_req: Request, res: Response) => {
  if (!userProfile) {
    return res.json([]);
  }
  return res.json(buildRecommendations(userProfile));
});

router.get("/learning/modules", (req: Request, res: Response) => {
  const toolSlug = typeof req.query["toolSlug"] === "string" ? req.query["toolSlug"] : undefined;
  let results = [...MODULES];
  if (toolSlug) results = results.filter((m) => m.toolSlug === toolSlug);
  res.json(results);
});

router.get("/learning/modules/custom", (_req: Request, res: Response) => {
  res.json(CUSTOM_MODULES);
});

router.post("/learning/modules/custom", (req: Request, res: Response) => {
  const { title, topic, description, difficulty, chapters } = req.body as {
    title: string;
    topic: string;
    description: string;
    difficulty: "beginner" | "intermediate" | "advanced";
    chapters: CustomModuleChapter[];
  };

  if (!title || !topic || !description || !difficulty || !chapters) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const newModule: CustomModule = {
    id: `custom-${customModuleIdCounter++}`,
    title,
    topic,
    description,
    difficulty,
    chapters: chapters.map((c, i) => ({
      ...c,
      id: c.id || `cc${Date.now()}-${i}`,
    })),
    createdAt: new Date().toISOString(),
    createdBy: "You",
    isCustom: true,
  };

  CUSTOM_MODULES.push(newModule);
  return res.status(201).json(newModule);
});

router.delete("/learning/modules/custom/:id", (req: Request, res: Response) => {
  const id = req.params["id"] as string;
  const idx = CUSTOM_MODULES.findIndex((m) => m.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  CUSTOM_MODULES.splice(idx, 1);
  return res.json({ success: true });
});

router.get("/learning/modules/:toolSlug/:moduleSlug", (req: Request, res: Response) => {
  const { toolSlug, moduleSlug } = req.params;
  const module = MODULES.find((m) => m.toolSlug === toolSlug && m.moduleSlug === moduleSlug);
  if (!module) return res.status(404).json({ error: "Module not found" });

  const detail = MODULE_DETAILS[`${toolSlug}/${moduleSlug}`] || {
    chapters: [
      { id: "c1", title: "Introduction", duration: "5 min", timestamp: 0, completed: false },
      { id: "c2", title: "Core concepts", duration: "8 min", timestamp: 300, completed: false },
      { id: "c3", title: "Hands-on practice", duration: "10 min", timestamp: 780, completed: false },
    ],
    transcript: `Welcome to ${module.title}. This module covers everything you need to know to use this tool effectively as part of the Ardent Robotics team.`,
    quizQuestions: [
      { id: "q1", question: "What is the primary use case for this tool at Ardent?", options: ["Team collaboration", "Customer communication", "Internal automation", "All of the above"], correctIndex: 3 },
    ],
  };

  return res.json({ ...module, ...detail });
});

router.get("/learning/progress", (_req: Request, res: Response) => {
  res.json({
    totalModules: MODULES.length,
    completedModules: MODULES.filter((m) => m.completed).length,
    inProgressModules: MODULES.filter((m) => m.progress > 0 && !m.completed).length,
    totalHours: 3.6,
    completedHours: 1.1,
    badges: ["Linear Certified", "Notion Pro"],
    recentActivity: [
      { id: "a1", description: "Completed Linear: Getting Started", timestamp: "2026-04-30T14:23:00Z", toolName: "Linear" },
      { id: "a2", description: "Completed Notion: Ops Wiki", timestamp: "2026-04-28T09:11:00Z", toolName: "Notion" },
      { id: "a3", description: "Started Datadog: Monitoring 101", timestamp: "2026-05-01T11:00:00Z", toolName: "Datadog" },
    ],
  });
});

export default router;
