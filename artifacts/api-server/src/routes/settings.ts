import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

router.get("/settings/company", (_req: Request, res: Response) => {
  res.json({
    name: "Ardent Robotics",
    industry: "Robotics & Automation",
    size: "200 employees",
    teamStructure: ["Engineering", "Design", "Sales", "Operations", "Finance", "People Ops", "Product"],
    recentGoals: [
      "Reduce customer onboarding time from 14 days to 7 days",
      "Increase engineering velocity by 20% in Q2",
      "Consolidate 3 redundant analytics tools",
    ],
    totalSpend: "$47,200/mo",
    nextRenewal: "2026-06-01",
    currentStack: [
      { id: "st1", name: "Linear", category: "DevOps", owner: "Priya Singh", monthlyCost: 2176, renewalDate: "2026-08-01", usersCount: 34, usageLevel: "high", logoUrl: "https://logo.clearbit.com/linear.app" },
      { id: "st2", name: "GitHub", category: "DevOps", owner: "Priya Singh", monthlyCost: 1640, renewalDate: "2026-07-15", usersCount: 41, usageLevel: "high", logoUrl: "https://logo.clearbit.com/github.com" },
      { id: "st3", name: "Datadog", category: "Monitoring", owner: "James Koh", monthlyCost: 3200, renewalDate: "2026-09-01", usersCount: 28, usageLevel: "high", logoUrl: "https://logo.clearbit.com/datadoghq.com" },
      { id: "st4", name: "Figma", category: "Design", owner: "Mara Voss", monthlyCost: 990, renewalDate: "2026-06-01", usersCount: 22, usageLevel: "high", logoUrl: "https://logo.clearbit.com/figma.com" },
      { id: "st5", name: "Notion", category: "Productivity", owner: "Tyler Banks", monthlyCost: 1496, renewalDate: "2027-01-01", usersCount: 187, usageLevel: "high", logoUrl: "https://logo.clearbit.com/notion.so" },
      { id: "st6", name: "Slack", category: "Communication", owner: "Tyler Banks", monthlyCost: 3168, renewalDate: "2026-11-15", usersCount: 198, usageLevel: "high", logoUrl: "https://logo.clearbit.com/slack.com" },
      { id: "st7", name: "HubSpot CRM", category: "CRM", owner: "Nina Okafor", monthlyCost: 4500, renewalDate: "2026-06-30", usersCount: 31, usageLevel: "medium", logoUrl: "https://logo.clearbit.com/hubspot.com" },
      { id: "st8", name: "Stripe", category: "Finance", owner: "Leon Marsh", monthlyCost: 0, renewalDate: "N/A", usersCount: 12, usageLevel: "high", logoUrl: "https://logo.clearbit.com/stripe.com" },
      { id: "st9", name: "Rippling", category: "HR", owner: "Dana Cho", monthlyCost: 1584, renewalDate: "2026-12-01", usersCount: 198, usageLevel: "medium", logoUrl: "https://logo.clearbit.com/rippling.com" },
      { id: "st10", name: "Mixpanel", category: "Analytics", owner: "Alex Rivera", monthlyCost: 833, renewalDate: "2026-08-20", usersCount: 45, usageLevel: "medium", logoUrl: "https://logo.clearbit.com/mixpanel.com" },
      { id: "st11", name: "Zoom", category: "Communication", owner: "Tyler Banks", monthlyCost: 1490, renewalDate: "2026-05-31", usersCount: 200, usageLevel: "medium", logoUrl: "https://logo.clearbit.com/zoom.us" },
      { id: "st12", name: "1Password", category: "Security", owner: "Priya Singh", monthlyCost: 800, renewalDate: "2026-10-01", usersCount: 200, usageLevel: "low", logoUrl: "https://logo.clearbit.com/1password.com" },
    ],
  });
});

export default router;
