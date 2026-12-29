import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

const CURRENT_STACK = [
  {
    id: "st1", name: "Linear", slug: "linear", category: "DevOps",
    owner: "Priya Singh", ownerEmail: "priya@ardentrobotics.com",
    monthlyCost: 2176, renewalDate: "2026-08-01",
    usersCount: 34, seatsTotal: 50, usageLevel: "high",
    logoUrl: "https://www.google.com/s2/favicons?domain=linear.app&sz=128",
    signUpUrl: "https://linear.app/ardentrobotics/join",
    ssoEnabled: true, myAccess: true,
    description: "Issue tracking and project management for the engineering team.",
    setupInstructions: "Click 'Join with SSO', sign in with your Ardent Google account. You'll land in the Engineering workspace automatically.",
    whoUses: "Engineering",
  },
  {
    id: "st2", name: "GitHub", slug: "github", category: "DevOps",
    owner: "Priya Singh", ownerEmail: "priya@ardentrobotics.com",
    monthlyCost: 1640, renewalDate: "2026-07-15",
    usersCount: 41, seatsTotal: 60, usageLevel: "high",
    logoUrl: "https://www.google.com/s2/favicons?domain=github.com&sz=128",
    signUpUrl: "https://github.com/orgs/ardent-robotics/sso",
    ssoEnabled: true, myAccess: true,
    description: "Source code hosting, pull requests, and CI/CD pipelines.",
    setupInstructions: "You already have access! Visit github.com/ardent-robotics and accept the org invite in your email.",
    whoUses: "Engineering",
  },
  {
    id: "st3", name: "Datadog", slug: "datadog", category: "Monitoring",
    owner: "James Koh", ownerEmail: "james@ardentrobotics.com",
    monthlyCost: 3200, renewalDate: "2026-09-01",
    usersCount: 28, seatsTotal: 40, usageLevel: "high",
    logoUrl: "https://www.google.com/s2/favicons?domain=datadoghq.com&sz=128",
    signUpUrl: "https://app.datadoghq.com/organization-settings/users",
    ssoEnabled: false, myAccess: true,
    description: "Infrastructure monitoring, APM, and log management.",
    setupInstructions: "Email James Koh (james@ardentrobotics.com) to be added. Or request via this form and he'll add you within 24h.",
    whoUses: "Engineering",
  },
  {
    id: "st4", name: "Figma", slug: "figma", category: "Design",
    owner: "Mara Voss", ownerEmail: "mara@ardentrobotics.com",
    monthlyCost: 990, renewalDate: "2026-06-01",
    usersCount: 22, seatsTotal: 30, usageLevel: "high",
    logoUrl: "https://www.google.com/s2/favicons?domain=figma.com&sz=128",
    signUpUrl: "https://figma.com/team_invite/ardent",
    ssoEnabled: true, myAccess: false,
    description: "Collaborative design tool for UI, prototyping, and design systems.",
    setupInstructions: "Use the team invite link to join the Ardent Robotics workspace in Figma. Sign in with your Google account.",
    whoUses: "Design",
  },
  {
    id: "st5", name: "Notion", slug: "notion", category: "Productivity",
    owner: "Tyler Banks", ownerEmail: "tyler@ardentrobotics.com",
    monthlyCost: 1496, renewalDate: "2027-01-01",
    usersCount: 187, seatsTotal: 200, usageLevel: "high",
    logoUrl: "https://www.google.com/s2/favicons?domain=notion.so&sz=128",
    signUpUrl: "https://notion.so/ardent-robotics/join",
    ssoEnabled: true, myAccess: true,
    description: "Company wiki, runbooks, meeting notes, and project docs.",
    setupInstructions: "Go to notion.so and sign in with your Ardent Google account. You'll automatically join the workspace.",
    whoUses: "All Teams",
  },
  {
    id: "st6", name: "Slack", slug: "slack", category: "Communication",
    owner: "Tyler Banks", ownerEmail: "tyler@ardentrobotics.com",
    monthlyCost: 3168, renewalDate: "2026-11-15",
    usersCount: 198, seatsTotal: 200, usageLevel: "high",
    logoUrl: "https://www.google.com/s2/favicons?domain=slack.com&sz=128",
    signUpUrl: "https://ardent-robotics.slack.com",
    ssoEnabled: true, myAccess: true,
    description: "Team messaging, channels, and integrations hub.",
    setupInstructions: "Visit ardent-robotics.slack.com and sign in with your Ardent Google account — you're automatically added.",
    whoUses: "All Teams",
  },
  {
    id: "st7", name: "HubSpot CRM", slug: "hubspot", category: "CRM",
    owner: "Nina Okafor", ownerEmail: "nina@ardentrobotics.com",
    monthlyCost: 4500, renewalDate: "2026-06-30",
    usersCount: 31, seatsTotal: 40, usageLevel: "medium",
    logoUrl: "https://www.google.com/s2/favicons?domain=hubspot.com&sz=128",
    signUpUrl: "https://app.hubspot.com/login",
    ssoEnabled: false, myAccess: false,
    description: "CRM for managing deals, contacts, and sales pipeline.",
    setupInstructions: "Contact Nina Okafor to get a seat. Sales team and cross-functional partners can request access.",
    whoUses: "Sales",
  },
  {
    id: "st8", name: "Stripe", slug: "stripe", category: "Finance",
    owner: "Leon Marsh", ownerEmail: "leon@ardentrobotics.com",
    monthlyCost: 0, renewalDate: "N/A",
    usersCount: 12, seatsTotal: 15, usageLevel: "high",
    logoUrl: "https://www.google.com/s2/favicons?domain=stripe.com&sz=128",
    signUpUrl: "https://dashboard.stripe.com",
    ssoEnabled: false, myAccess: false,
    description: "Payment processing and subscription billing infrastructure.",
    setupInstructions: "Access is limited to Finance and Engineering leads. Contact Leon Marsh if you need access for a specific project.",
    whoUses: "Finance",
  },
  {
    id: "st9", name: "Rippling", slug: "rippling", category: "HR",
    owner: "Dana Cho", ownerEmail: "dana@ardentrobotics.com",
    monthlyCost: 1584, renewalDate: "2026-12-01",
    usersCount: 198, seatsTotal: 200, usageLevel: "medium",
    logoUrl: "https://www.google.com/s2/favicons?domain=rippling.com&sz=128",
    signUpUrl: "https://app.rippling.com",
    ssoEnabled: true, myAccess: true,
    description: "HR platform for payroll, benefits, time off, and onboarding.",
    setupInstructions: "You should have received a Rippling invite on your first day. Check your email or contact Dana Cho.",
    whoUses: "All Employees",
  },
  {
    id: "st10", name: "Mixpanel", slug: "mixpanel", category: "Analytics",
    owner: "Alex Rivera", ownerEmail: "alex@ardentrobotics.com",
    monthlyCost: 833, renewalDate: "2026-08-20",
    usersCount: 45, seatsTotal: 60, usageLevel: "medium",
    logoUrl: "https://www.google.com/s2/favicons?domain=mixpanel.com&sz=128",
    signUpUrl: "https://mixpanel.com/register",
    ssoEnabled: false, myAccess: false,
    description: "Product analytics — user flows, retention, and event tracking.",
    setupInstructions: "Email Alex Rivera with your use case. Product, Engineering, and Marketing typically get access.",
    whoUses: "Product & Engineering",
  },
  {
    id: "st11", name: "Zoom", slug: "zoom", category: "Communication",
    owner: "Tyler Banks", ownerEmail: "tyler@ardentrobotics.com",
    monthlyCost: 1490, renewalDate: "2026-05-31",
    usersCount: 200, seatsTotal: 200, usageLevel: "medium",
    logoUrl: "https://www.google.com/s2/favicons?domain=zoom.us&sz=128",
    signUpUrl: "https://zoom.us/signup",
    ssoEnabled: true, myAccess: true,
    description: "Video meetings, webinars, and external calls.",
    setupInstructions: "Sign in at zoom.us with your Ardent Google account. All employees have a license automatically.",
    whoUses: "All Employees",
  },
  {
    id: "st12", name: "1Password", slug: "1password", category: "Security",
    owner: "Priya Singh", ownerEmail: "priya@ardentrobotics.com",
    monthlyCost: 800, renewalDate: "2026-10-01",
    usersCount: 200, seatsTotal: 200, usageLevel: "low",
    logoUrl: "https://www.google.com/s2/favicons?domain=1password.com&sz=128",
    signUpUrl: "https://ardentrobotics.1password.com",
    ssoEnabled: true, myAccess: true,
    description: "Password manager and secure credential sharing.",
    setupInstructions: "Check your email for an invitation from 1Password. Contact IT if you haven't received it.",
    whoUses: "All Employees",
  },
];

// In-memory store for access requests
const ACCESS_REQUESTS: { toolId: string; toolName: string; userId: string; status: string; timestamp: string }[] = [];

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
    currentStack: CURRENT_STACK,
  });
});

router.get("/settings/stack", (_req: Request, res: Response) => {
  res.json(CURRENT_STACK);
});

router.post("/settings/stack/:toolId/request-access", (req: Request, res: Response) => {
  const toolId = req.params["toolId"] as string;
  const tool = CURRENT_STACK.find((t) => t.id === toolId);
  if (!tool) return res.status(404).json({ error: "Tool not found" });

  const existing = ACCESS_REQUESTS.find((r) => r.toolId === toolId && r.userId === "current-user");
  if (existing) return res.json({ success: true, alreadyRequested: true, status: existing.status });

  ACCESS_REQUESTS.push({
    toolId,
    toolName: tool.name,
    userId: "current-user",
    status: "pending",
    timestamp: new Date().toISOString(),
  });

  return res.json({ success: true, alreadyRequested: false, status: "pending" });
});

export default router;
