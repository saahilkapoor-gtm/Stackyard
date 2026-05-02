import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

const BRAIN_NODES = [
  { id: "t-linear", label: "Linear", type: "tool", logoUrl: "https://logo.clearbit.com/linear.app", group: "engineering", metadata: { category: "DevOps", owner: "Priya Singh", users: 34 } },
  { id: "t-github", label: "GitHub", type: "tool", logoUrl: "https://logo.clearbit.com/github.com", group: "engineering", metadata: { category: "DevOps", owner: "Priya Singh", users: 41 } },
  { id: "t-datadog", label: "Datadog", type: "tool", logoUrl: "https://logo.clearbit.com/datadoghq.com", group: "engineering", metadata: { category: "Monitoring", owner: "James Koh", users: 28 } },
  { id: "t-figma", label: "Figma", type: "tool", logoUrl: "https://logo.clearbit.com/figma.com", group: "design", metadata: { category: "Design", owner: "Mara Voss", users: 22 } },
  { id: "t-notion", label: "Notion", type: "tool", logoUrl: "https://logo.clearbit.com/notion.so", group: "ops", metadata: { category: "Productivity", owner: "Tyler Banks", users: 187 } },
  { id: "t-slack", label: "Slack", type: "tool", logoUrl: "https://logo.clearbit.com/slack.com", group: "ops", metadata: { category: "Communication", owner: "Tyler Banks", users: 198 } },
  { id: "t-hubspot", label: "HubSpot", type: "tool", logoUrl: "https://logo.clearbit.com/hubspot.com", group: "sales", metadata: { category: "CRM", owner: "Nina Okafor", users: 31 } },
  { id: "t-stripe", label: "Stripe", type: "tool", logoUrl: "https://logo.clearbit.com/stripe.com", group: "finance", metadata: { category: "Finance", owner: "Leon Marsh", users: 12 } },
  { id: "t-rippling", label: "Rippling", type: "tool", logoUrl: "https://logo.clearbit.com/rippling.com", group: "hr", metadata: { category: "HR", owner: "Dana Cho", users: 198 } },
  { id: "t-mixpanel", label: "Mixpanel", type: "tool", logoUrl: "https://logo.clearbit.com/mixpanel.com", group: "product", metadata: { category: "Analytics", owner: "Alex Rivera", users: 45 } },

  { id: "team-eng", label: "Engineering", type: "team", group: "engineering", metadata: { headcount: 62, lead: "Priya Singh" } },
  { id: "team-design", label: "Design", type: "team", group: "design", metadata: { headcount: 14, lead: "Mara Voss" } },
  { id: "team-sales", label: "Sales", type: "team", group: "sales", metadata: { headcount: 28, lead: "Nina Okafor" } },
  { id: "team-ops", label: "Operations", type: "team", group: "ops", metadata: { headcount: 18, lead: "Tyler Banks" } },
  { id: "team-finance", label: "Finance", type: "team", group: "finance", metadata: { headcount: 9, lead: "Leon Marsh" } },
  { id: "team-hr", label: "People Ops", type: "team", group: "hr", metadata: { headcount: 7, lead: "Dana Cho" } },
  { id: "team-product", label: "Product", type: "team", group: "product", metadata: { headcount: 11, lead: "Alex Rivera" } },

  { id: "p-priya", label: "Priya Singh", type: "person", group: "engineering", metadata: { role: "VP Engineering", tools: ["linear", "github", "datadog"] } },
  { id: "p-mara", label: "Mara Voss", type: "person", group: "design", metadata: { role: "Head of Design", tools: ["figma", "notion"] } },
  { id: "p-nina", label: "Nina Okafor", type: "person", group: "sales", metadata: { role: "Head of Sales", tools: ["hubspot", "slack"] } },
  { id: "p-leon", label: "Leon Marsh", type: "person", group: "finance", metadata: { role: "CFO", tools: ["stripe", "rippling"] } },

  { id: "w-onboarding", label: "Customer Onboarding", type: "workflow", group: "ops", metadata: { tools: ["hubspot", "slack", "notion"], owner: "Tyler Banks" } },
  { id: "w-deploy", label: "Deploy Pipeline", type: "workflow", group: "engineering", metadata: { tools: ["github", "linear", "datadog"], owner: "Priya Singh" } },
  { id: "w-hiring", label: "Hiring Workflow", type: "workflow", group: "hr", metadata: { tools: ["rippling", "slack", "notion"], owner: "Dana Cho" } },

  { id: "d-roadmap", label: "Product Roadmap", type: "document", group: "product", metadata: { tool: "notion", owner: "Alex Rivera" } },
  { id: "d-runbook", label: "Incident Runbook", type: "document", group: "engineering", metadata: { tool: "notion", owner: "Priya Singh" } },

  { id: "proj-argus", label: "Project Argus", type: "project", group: "engineering", metadata: { status: "active", team: "Engineering", tool: "linear" } },
  { id: "proj-growthq1", label: "Q1 Growth Sprint", type: "project", group: "sales", metadata: { status: "active", team: "Sales", tool: "hubspot" } },
];

const BRAIN_EDGES = [
  { id: "e1", source: "t-linear", target: "t-github", label: "syncs issues", active: true, strength: 0.9 },
  { id: "e2", source: "t-github", target: "t-datadog", label: "deploy events", active: true, strength: 0.8 },
  { id: "e3", source: "t-hubspot", target: "t-slack", label: "deal alerts", active: true, strength: 0.85 },
  { id: "e4", source: "t-stripe", target: "t-hubspot", label: "revenue data", active: true, strength: 0.9 },
  { id: "e5", source: "t-rippling", target: "t-slack", label: "HR events", active: false, strength: 0.6 },
  { id: "e6", source: "t-mixpanel", target: "t-slack", label: "product alerts", active: true, strength: 0.7 },
  { id: "e7", source: "t-figma", target: "t-notion", label: "design specs", active: false, strength: 0.5 },
  { id: "e8", source: "t-notion", target: "t-slack", label: "doc updates", active: true, strength: 0.75 },
  { id: "e9", source: "team-eng", target: "t-linear", label: "uses", active: true, strength: 1.0 },
  { id: "e10", source: "team-eng", target: "t-github", label: "uses", active: true, strength: 1.0 },
  { id: "e11", source: "team-design", target: "t-figma", label: "uses", active: true, strength: 1.0 },
  { id: "e12", source: "team-sales", target: "t-hubspot", label: "uses", active: true, strength: 1.0 },
  { id: "e13", source: "team-ops", target: "t-notion", label: "uses", active: true, strength: 1.0 },
  { id: "e14", source: "team-finance", target: "t-stripe", label: "uses", active: true, strength: 1.0 },
  { id: "e15", source: "team-hr", target: "t-rippling", label: "uses", active: true, strength: 1.0 },
  { id: "e16", source: "p-priya", target: "team-eng", label: "leads", active: true, strength: 1.0 },
  { id: "e17", source: "p-mara", target: "team-design", label: "leads", active: true, strength: 1.0 },
  { id: "e18", source: "p-nina", target: "team-sales", label: "leads", active: true, strength: 1.0 },
  { id: "e19", source: "w-onboarding", target: "t-hubspot", label: "uses", active: true, strength: 0.8 },
  { id: "e20", source: "w-onboarding", target: "t-slack", label: "uses", active: true, strength: 0.8 },
  { id: "e21", source: "w-deploy", target: "t-github", label: "uses", active: true, strength: 0.9 },
  { id: "e22", source: "w-deploy", target: "t-datadog", label: "monitors", active: true, strength: 0.85 },
  { id: "e23", source: "proj-argus", target: "team-eng", label: "owned by", active: true, strength: 0.9 },
  { id: "e24", source: "proj-growthq1", target: "team-sales", label: "owned by", active: true, strength: 0.9 },
  { id: "e25", source: "d-roadmap", target: "team-product", label: "owned by", active: true, strength: 0.8 },
  { id: "e26", source: "t-stripe", target: "t-mixpanel", label: "revenue events", active: true, strength: 0.7 },
];

router.get("/brain/graph", (_req: Request, res: Response) => {
  res.json({ nodes: BRAIN_NODES, edges: BRAIN_EDGES });
});

router.get("/brain/nodes/:id", (req: Request, res: Response) => {
  const id = req.params["id"] as string;
  const node = BRAIN_NODES.find((n) => n.id === id);
  if (!node) return res.status(404).json({ error: "Node not found" });

  const connectedEdges = BRAIN_EDGES.filter((e) => e.source === id || e.target === id);
  const connectedNodeIds = connectedEdges.map((e) => (e.source === id ? e.target : e.source));
  const connectedNodes = BRAIN_NODES.filter((n) => connectedNodeIds.includes(n.id)).map((n) => n.label);

  const detail = {
    ...node,
    owner: (node.metadata as Record<string, unknown>)?.["owner"] || (node.metadata as Record<string, unknown>)?.["lead"] || "Unassigned",
    users: connectedNodes.slice(0, 5),
    recentActivity: [
      "Updated 2 hours ago",
      "3 new integrations this week",
      "Last accessed by Priya Singh",
    ],
    relatedModules: ["Getting Started", "Advanced Configuration"],
    connectedNodes,
    launchUrl: `https://${node.label.toLowerCase().replace(/\s/g, "")}.com`,
    description: `${node.label} is a core ${node.type} in the Ardent Robotics stack, used across ${connectedNodeIds.length} connected resources.`,
  };

  return res.json(detail);
});

router.get("/brain/suggestions", (_req: Request, res: Response) => {
  res.json([
    {
      id: "s1",
      slug: "pagerduty",
      name: "PagerDuty",
      tagline: "You have Datadog but no on-call rotation tool",
      category: "DevOps",
      pricingBand: "$21/user/mo",
      integrationCount: 700,
      trialAvailable: true,
      aiNative: false,
      soc2: true,
      rating: 4.2,
      reviewCount: 3892,
      whyForYouBadge: "Gap detected: no incident management",
      tags: ["incident-management", "devops"],
    },
    {
      id: "s2",
      slug: "dbt-cloud",
      name: "dbt Cloud",
      tagline: "Your Mixpanel data has no transformation layer",
      category: "Analytics",
      pricingBand: "Free–$100/dev/mo",
      integrationCount: 40,
      trialAvailable: true,
      aiNative: false,
      soc2: true,
      rating: 4.5,
      reviewCount: 1890,
      whyForYouBadge: "Gap detected: no data transformation",
      tags: ["data", "analytics"],
    },
    {
      id: "s3",
      slug: "retool",
      name: "Retool",
      tagline: "Your ops team is building admin UIs in Notion",
      category: "DevOps",
      pricingBand: "Free–$65/user/mo",
      integrationCount: 130,
      trialAvailable: true,
      aiNative: false,
      soc2: true,
      rating: 4.6,
      reviewCount: 2847,
      whyForYouBadge: "Gap detected: no internal tooling layer",
      tags: ["internal-tools", "devops"],
    },
  ]);
});

export default router;
