import { Router } from "express";
import type { Request, Response } from "express";
import { getConnectedSourceNames } from "./mcp";

const router = Router();

const PRODUCT_INSIGHTS: Record<string, object> = {
  "hubspot-crm": {
    productSlug: "hubspot-crm",
    whatItDoesForYou: "Replaces your spreadsheet-based pipeline and automates the 3 hours/week your AEs spend on CRM data entry — giving you real-time revenue forecasts with no manual input.",
    whatItIntegratesWith: "Connects natively with your existing Stripe setup for revenue attribution, your Slack for deal alerts, and your Zoom for auto-logging call recordings.",
    whatItReplaces: "Would replace your current Google Sheets pipeline tracker and consolidate the Calendly + Outreach setup your SDR team uses for outbound.",
    fitScore: 94,
    ardentReasons: [
      "Ardent has 31 sales seats on a manual spreadsheet pipeline — HubSpot automates follow-ups and surfaces stale deals automatically",
      "Native Stripe integration means every payment event auto-updates the deal record — no more copy-paste between tools",
      "Zoom calls log to the deal timeline automatically, so the whole team sees what was discussed without notes",
      "Your Q2 goal is 20% more pipeline velocity — HubSpot's AI lead scoring routes warm leads to the right rep instantly",
    ],
    ae: {
      name: "Marcus Webb",
      title: "Account Executive — Mid-Market",
      speciality: "B2B SaaS & Robotics",
      slots: [
        { id: "s1", label: "Tomorrow · 10:00 AM PST · 30 min" },
        { id: "s2", label: "Tomorrow · 2:30 PM PST · 30 min" },
        { id: "s3", label: "Thu · 9:00 AM PST · 60 min" },
        { id: "s4", label: "Thu · 3:00 PM PST · 30 min" },
        { id: "s5", label: "Fri · 11:00 AM PST · 60 min" },
      ],
      estimatedDealValue: "$18,000–$54,000/yr",
      dealContext: "Based on 40 seats at Ardent Robotics (Pro plan)",
    },
  },
  linear: {
    productSlug: "linear",
    whatItDoesForYou: "Gives your 62-person engineering team a single source of truth for all technical work — with sub-second load times and the keyboard shortcuts your senior engineers actually want to use.",
    whatItIntegratesWith: "Bi-directional sync with GitHub already in your stack — branches auto-create from issues, PRs auto-close issues. Works with your Slack for cycle notifications.",
    whatItReplaces: "Would replace Jira if you're still using it, or consolidate any mix of GitHub Issues and Google Docs roadmaps your teams currently use.",
    fitScore: 98,
    ardentReasons: [
      "Ardent's eng team already uses GitHub — Linear syncs branches to issues automatically, closing tickets when PRs merge",
      "Your 50-engineer team is above the free tier threshold — the Standard plan unlocks roadmaps and cycles for quarterly planning",
      "One of your company goals is 20% more engineering velocity — Linear's cycle tracking shows WIP, blockers, and throughput in real time",
      "Figma and Notion integrations come out of the box, so design and eng handoffs stay in one thread",
    ],
    ae: {
      name: "Priya Nair",
      title: "Account Executive — Engineering Tools",
      speciality: "Dev-tool sales for scaling eng teams",
      slots: [
        { id: "s1", label: "Tomorrow · 9:30 AM PST · 30 min" },
        { id: "s2", label: "Tomorrow · 1:00 PM PST · 30 min" },
        { id: "s3", label: "Wed · 10:00 AM PST · 60 min" },
        { id: "s4", label: "Fri · 2:00 PM PST · 30 min" },
      ],
      estimatedDealValue: "$9,600–$19,200/yr",
      dealContext: "Based on 50 engineering seats (Standard–Plus plan)",
    },
  },
  figma: {
    productSlug: "figma",
    whatItDoesForYou: "Eliminates the design-to-handoff gap — your engineers can inspect specs directly without asking Mara's team for measurements, cutting design review cycles by ~40%.",
    whatItIntegratesWith: "Connects to your Notion for design documentation, Slack for comment notifications, and Linear for design task tracking.",
    whatItReplaces: "Would consolidate Sketch + Abstract or any other design tool your team is currently using for component libraries.",
    fitScore: 91,
    ardentReasons: [
      "Ardent's design team is already on Figma — upgrading to Organization unlocks branching, shared libraries, and private projects across teams",
      "Dev Mode gives your engineers precise CSS specs without back-and-forth Slack questions to the design team",
      "FigJam whiteboards replace expensive Miro seats for your cross-functional workshops and sprint planning",
      "The Notion + Linear integrations keep design specs linked to the tickets and docs that reference them",
    ],
    ae: {
      name: "Casey Okonkwo",
      title: "Account Executive — Design & Creativity",
      speciality: "Design tooling for product-led companies",
      slots: [
        { id: "s1", label: "Tomorrow · 10:30 AM PST · 30 min" },
        { id: "s2", label: "Wed · 2:00 PM PST · 60 min" },
        { id: "s3", label: "Thu · 11:00 AM PST · 30 min" },
        { id: "s4", label: "Fri · 3:30 PM PST · 30 min" },
      ],
      estimatedDealValue: "$16,200–$32,400/yr",
      dealContext: "Based on 30 editor seats (Organization plan)",
    },
  },
  notion: {
    productSlug: "notion",
    whatItDoesForYou: "Turns scattered docs, Confluence wikis, and Google Drive folders into a single searchable company brain.",
    whatItIntegratesWith: "Integrates with Slack, GitHub, and Linear for linked project docs.",
    whatItReplaces: "Confluence + Google Drive + scattered meeting notes",
    fitScore: 88,
    ardentReasons: [
      "Ardent already has 187 users on Notion — consolidating to the Business plan unlocks audit logs, SAML SSO, and advanced permissions",
      "Your onboarding goal (14 days → 7 days) maps directly to Notion's onboarding checklists and linked databases for tracking new-hire progress",
      "The Slack integration surfaces Notion docs in channel — cutting the 'where's that doc?' Slack messages that slow your team",
      "AI in Notion can draft runbooks, summarise meeting notes, and extract action items — shipping faster than manual note-takers",
    ],
    ae: {
      name: "Jordan Kim",
      title: "Account Executive — Productivity & Ops",
      speciality: "Knowledge management for 100–500 person teams",
      slots: [
        { id: "s1", label: "Tomorrow · 11:00 AM PST · 30 min" },
        { id: "s2", label: "Wed · 9:00 AM PST · 60 min" },
        { id: "s3", label: "Thu · 2:00 PM PST · 30 min" },
        { id: "s4", label: "Fri · 10:00 AM PST · 30 min" },
      ],
      estimatedDealValue: "$36,000–$60,000/yr",
      dealContext: "Based on 200 seats (Business plan with SSO)",
    },
  },
  datadog: {
    productSlug: "datadog",
    whatItDoesForYou: "Full-stack observability from a single pane — infra, APM, logs, and on-call all in one place.",
    whatItIntegratesWith: "Works with your AWS, Kubernetes, and PagerDuty setup out of the box.",
    whatItReplaces: "Separate logging, metrics, and on-call tools",
    fitScore: 89,
    ardentReasons: [
      "Ardent runs on AWS + Kubernetes — Datadog's AWS integration deploys in under 10 minutes with auto-discovery",
      "Your engineering goal of 20% more velocity requires visibility into deploy impact — Datadog's APM shows latency changes per deploy",
      "The AI anomaly detection reduces false-positive pages, so your on-call engineers get fewer 3am alerts for non-critical events",
      "Consolidating metrics, logs, and traces in one tool removes the tab-switching overhead your engineers face during incidents today",
    ],
    ae: {
      name: "Taylor Brooks",
      title: "Account Executive — Cloud Infrastructure",
      speciality: "Observability for robotics and IoT platforms",
      slots: [
        { id: "s1", label: "Tomorrow · 8:30 AM PST · 30 min" },
        { id: "s2", label: "Wed · 11:00 AM PST · 60 min" },
        { id: "s3", label: "Thu · 4:00 PM PST · 30 min" },
        { id: "s4", label: "Fri · 9:00 AM PST · 30 min" },
      ],
      estimatedDealValue: "$21,600–$33,120/yr",
      dealContext: "Based on 40 hosts at $15–$23/host/mo",
    },
  },
};

const SCOUT_RESPONSES: Record<string, { reply: string; productSlugs?: string[]; sourcesUsed?: string[] }> = {
  default: {
    reply: "Based on what I know about Ardent Robotics, I'd look at your analytics stack first. You have Mixpanel for product events, but no transformation layer — your data team is writing raw SQL against Mixpanel exports. dbt Cloud would fix that and only costs $0 to start.",
    productSlugs: ["dbt-cloud", "mixpanel"],
    sourcesUsed: ["Notion", "Linear", "Slack"],
  },
  crm: {
    reply: "For a 28-person sales team at your stage, HubSpot Pro is the right call. You're too big for a free CRM, too small to justify Salesforce overhead. Your Stripe data can flow directly into deal attribution — no custom scripts needed.",
    productSlugs: ["hubspot-crm"],
    sourcesUsed: ["HubSpot", "Notion", "Slack"],
  },
  support: {
    reply: "Intercom is the strongest fit for your support team of 15. You already have Stripe for billing context and Slack for escalations — Intercom connects both. The AI-powered triage alone typically cuts first-response time by 60% for teams your size.",
    productSlugs: ["intercom"],
    sourcesUsed: ["Intercom", "Notion", "Slack"],
  },
  monitoring: {
    reply: "You have Datadog for observability but no incident response workflow. When an alert fires at 2am, your on-call engineers are texting each other. PagerDuty adds the structured escalation layer you're missing — it also integrates directly with your Linear setup for auto-creating incident issues.",
    productSlugs: ["pagerduty", "datadog"],
    sourcesUsed: ["Linear", "GitHub", "Slack"],
  },
  people: {
    reply: "I searched your Notion HR pages and Rippling records. You're at 200 people across 11 teams. The People Ops team (Dana Cho) runs hiring through Greenhouse — there are 14 open roles right now. The Employee Onboarding workflow runs weekly through Rippling → Okta → Slack → Notion.",
    sourcesUsed: ["Notion", "Slack"],
  },
  engineering: {
    reply: "Pulled this from your Linear and GitHub — Software Eng (48 people, lead Priya Singh) has 3 active projects: Project Argus, Atlas Robot Firmware, and the Q2 Growth Sprint. CI/CD runs 100×/day. Current burn: GitHub $2.4k/mo, Datadog $4.1k/mo, AWS $22k/mo.",
    sourcesUsed: ["Linear", "GitHub", "Notion"],
  },
};

const PRODUCTS_BY_SLUG: Record<string, object> = {
  "hubspot-crm": { id: "p1", slug: "hubspot-crm", name: "HubSpot CRM", tagline: "Grow better with a CRM built for scaling teams", category: "CRM", pricingBand: "$45–$1,200/mo", integrationCount: 1040, trialAvailable: true, aiNative: true, soc2: true, rating: 4.5, reviewCount: 12847 },
  linear: { id: "p2", slug: "linear", name: "Linear", tagline: "The issue tracker built for high-performance teams", category: "DevOps", pricingBand: "$8–$16/user/mo", integrationCount: 89, trialAvailable: true, aiNative: true, soc2: true, rating: 4.8, reviewCount: 8920 },
  intercom: { id: "p9", slug: "intercom", name: "Intercom", tagline: "Customer messaging platform for sales, marketing, and support", category: "CRM", pricingBand: "$74–$374/mo", integrationCount: 350, trialAvailable: true, aiNative: true, soc2: true, rating: 4.3, reviewCount: 9231 },
  pagerduty: { id: "p11", slug: "pagerduty", name: "PagerDuty", tagline: "Digital operations management for high-velocity teams", category: "DevOps", pricingBand: "$21–$41/user/mo", integrationCount: 700, trialAvailable: true, aiNative: false, soc2: true, rating: 4.2, reviewCount: 3892 },
  datadog: { id: "p4", slug: "datadog", name: "Datadog", tagline: "Monitoring and analytics for developers, IT teams and business", category: "DevOps", pricingBand: "$15–$23/host/mo", integrationCount: 750, trialAvailable: true, aiNative: false, soc2: true, rating: 4.4, reviewCount: 5403 },
  "dbt-cloud": { id: "p8", slug: "dbt-cloud", name: "dbt Cloud", tagline: "The data transformation tool that empowers analysts", category: "Analytics", pricingBand: "Free–$100/dev/mo", integrationCount: 40, trialAvailable: true, aiNative: false, soc2: true, rating: 4.5, reviewCount: 1890 },
  mixpanel: { id: "p6", slug: "mixpanel", name: "Mixpanel", tagline: "Product analytics that helps you convert, engage, and retain", category: "Analytics", pricingBand: "Free–$833/mo", integrationCount: 60, trialAvailable: true, aiNative: false, soc2: true, rating: 4.3, reviewCount: 4102 },
};

router.post("/scout/chat", (req: Request, res: Response) => {
  const { message = "" } = req.body as { message?: string; context?: string };
  const lc = message.toLowerCase();

  let responseKey = "default";
  if (lc.includes("crm") || lc.includes("sales") || lc.includes("pipeline") || lc.includes("deal")) responseKey = "crm";
  else if (lc.includes("support") || lc.includes("customer") || lc.includes("ticket")) responseKey = "support";
  else if (lc.includes("monitor") || lc.includes("alert") || lc.includes("incident") || lc.includes("pager")) responseKey = "monitoring";
  else if (lc.includes("people") || lc.includes("hiring") || lc.includes("hr") || lc.includes("onboard") || lc.includes("headcount")) responseKey = "people";
  else if (lc.includes("engineer") || lc.includes("code") || lc.includes("github") || lc.includes("linear") || lc.includes("deploy")) responseKey = "engineering";

  const response = SCOUT_RESPONSES[responseKey];
  const suggestedProducts = (response.productSlugs || [])
    .map((slug) => PRODUCTS_BY_SLUG[slug])
    .filter(Boolean);

  // Intersect the response's sourcesUsed with actually-connected sources
  const connected = new Set(getConnectedSourceNames());
  const sources = (response.sourcesUsed || []).filter((s) => connected.has(s));

  res.json({ reply: response.reply, suggestedProducts, sources });
});

router.get("/scout/product-insight/:slug", (req: Request, res: Response) => {
  const slug = req.params["slug"] as string;
  const insight = PRODUCT_INSIGHTS[slug] || {
    productSlug: slug,
    whatItDoesForYou: "Based on your team structure and existing integrations, this tool would streamline workflows for your operations and engineering teams at Ardent Robotics.",
    whatItIntegratesWith: "Connects with Slack and Notion already in your stack — setup would take under 2 hours.",
    whatItReplaces: "Would consolidate several manual processes your ops team currently handles in spreadsheets.",
    fitScore: 78,
    ardentReasons: [
      "Fits the tools Ardent already uses day-to-day",
      "Pricing scales predictably as you grow from 200 to 500 employees",
      "SOC 2 certified — meets Ardent's security review requirements",
      "Connects natively to Slack and Notion already in your stack",
    ],
    ae: {
      name: "Alex Rivera",
      title: "Account Executive",
      speciality: "SaaS solutions for scaling teams",
      slots: [
        { id: "s1", label: "Tomorrow · 10:00 AM PST · 30 min" },
        { id: "s2", label: "Wed · 2:00 PM PST · 30 min" },
        { id: "s3", label: "Thu · 11:00 AM PST · 60 min" },
        { id: "s4", label: "Fri · 9:30 AM PST · 30 min" },
      ],
      estimatedDealValue: "Contact for pricing",
      dealContext: "Custom quote for Ardent Robotics (200 employees)",
    },
  };
  return res.json(insight);
});

export default router;
