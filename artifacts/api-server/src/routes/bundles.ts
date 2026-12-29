import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

const BUNDLES = [
  {
    id: "saas-starter",
    name: "SaaS Starter",
    tagline: "Ship your first product fast",
    description: "The essential stack for a SaaS company from zero to first 100 customers. Covers eng workflow, payments, analytics, and customer comms — nothing you'll have to rip out later.",
    stage: "Pre-Seed",
    category: "SaaS",
    popular: true,
    color: "#7C5CFF",
    setupDays: 2,
    originalTotal: 820,
    monthlyTotal: 649,
    discount: 21,
    tools: [
      { name: "GitHub", category: "Engineering", logoUrl: "https://www.google.com/s2/favicons?domain=github.com&sz=128",   monthlyPrice: "$19/mo",  purpose: "Version control and code review for your team" },
      { name: "Linear",  category: "Engineering", logoUrl: "https://www.google.com/s2/favicons?domain=linear.app&sz=128",  monthlyPrice: "$16/mo",  purpose: "Issue tracking and sprint planning" },
      { name: "Vercel",  category: "Infrastructure", logoUrl: "https://www.google.com/s2/favicons?domain=vercel.com&sz=128", monthlyPrice: "$20/mo",  purpose: "Zero-config deployments with preview URLs" },
      { name: "Notion",  category: "Productivity", logoUrl: "https://www.google.com/s2/favicons?domain=notion.so&sz=128",  monthlyPrice: "$16/mo",  purpose: "Docs, roadmap, and company wiki" },
      { name: "Slack",   category: "Communication", logoUrl: "https://www.google.com/s2/favicons?domain=slack.com&sz=128",  monthlyPrice: "$87/mo",  purpose: "Team communication and async updates" },
      { name: "Stripe",  category: "Finance",      logoUrl: "https://www.google.com/s2/favicons?domain=stripe.com&sz=128", monthlyPrice: "$0 + fees", purpose: "Payments, subscriptions, and billing" },
      { name: "Mixpanel",category: "Analytics",    logoUrl: "https://www.google.com/s2/favicons?domain=mixpanel.com&sz=128", monthlyPrice: "$28/mo",purpose: "Product analytics and funnel tracking" },
      { name: "Intercom",category: "Support",      logoUrl: "https://www.google.com/s2/favicons?domain=intercom.com&sz=128", monthlyPrice: "$74/mo",purpose: "Customer messaging, onboarding, and support" },
    ],
  },
  {
    id: "sales-led",
    name: "Sales-Led Growth",
    tagline: "Built to close deals at scale",
    description: "Everything a B2B sales team needs from first outbound email to signed contract. Fully connected — calls auto-log to your CRM, deals auto-update from payments.",
    stage: "Seed",
    category: "Sales-Led",
    popular: false,
    color: "#F59E0B",
    setupDays: 3,
    originalTotal: 960,
    monthlyTotal: 749,
    discount: 22,
    tools: [
      { name: "HubSpot",  category: "CRM",         logoUrl: "https://www.google.com/s2/favicons?domain=hubspot.com&sz=128",  monthlyPrice: "$90/mo",  purpose: "CRM, pipeline, and revenue forecasting" },
      { name: "Apollo.io",category: "Sales",        logoUrl: "https://www.google.com/s2/favicons?domain=apollo.io&sz=128",    monthlyPrice: "$49/mo",  purpose: "Prospecting, sequencing, and data enrichment" },
      { name: "Gong",     category: "Sales",        logoUrl: "https://www.google.com/s2/favicons?domain=gong.io&sz=128",      monthlyPrice: "$140/mo", purpose: "Call recording, analysis, and coaching" },
      { name: "Slack",    category: "Communication",logoUrl: "https://www.google.com/s2/favicons?domain=slack.com&sz=128",    monthlyPrice: "$87/mo",  purpose: "Deal alerts, async collaboration" },
      { name: "Zoom",     category: "Communication",logoUrl: "https://www.google.com/s2/favicons?domain=zoom.us&sz=128",      monthlyPrice: "$15/mo",  purpose: "Prospect calls and demos" },
      { name: "Notion",   category: "Productivity", logoUrl: "https://www.google.com/s2/favicons?domain=notion.so&sz=128",   monthlyPrice: "$16/mo",  purpose: "Sales playbooks and deal docs" },
      { name: "Stripe",   category: "Finance",      logoUrl: "https://www.google.com/s2/favicons?domain=stripe.com&sz=128",  monthlyPrice: "$0 + fees",purpose: "Contract billing and subscriptions" },
      { name: "Loom",     category: "Productivity", logoUrl: "https://www.google.com/s2/favicons?domain=loom.com&sz=128",    monthlyPrice: "$12/mo",  purpose: "Async video for sales outreach and demos" },
    ],
  },
  {
    id: "ai-ml",
    name: "AI/ML Startup",
    tagline: "Infrastructure for model-first teams",
    description: "For teams building on top of models — covers training infra, observability, API management, and the collaboration layer your ML and eng teams need to ship together.",
    stage: "Seed",
    category: "AI/ML",
    popular: false,
    color: "#06B6D4",
    setupDays: 4,
    originalTotal: 1180,
    monthlyTotal: 899,
    discount: 24,
    tools: [
      { name: "AWS",     category: "Infrastructure", logoUrl: "https://www.google.com/s2/favicons?domain=aws.amazon.com&sz=128", monthlyPrice: "$200/mo", purpose: "Compute, storage, and model serving" },
      { name: "GitHub",  category: "Engineering",    logoUrl: "https://www.google.com/s2/favicons?domain=github.com&sz=128",     monthlyPrice: "$19/mo",  purpose: "Code, CI/CD, and model versioning" },
      { name: "Linear",  category: "Engineering",    logoUrl: "https://www.google.com/s2/favicons?domain=linear.app&sz=128",     monthlyPrice: "$16/mo",  purpose: "Sprints, research tasks, and backlog" },
      { name: "Datadog", category: "Monitoring",     logoUrl: "https://www.google.com/s2/favicons?domain=datadoghq.com&sz=128",  monthlyPrice: "$69/mo",  purpose: "API latency, error rates, and cost monitoring" },
      { name: "Sentry",  category: "Monitoring",     logoUrl: "https://www.google.com/s2/favicons?domain=sentry.io&sz=128",      monthlyPrice: "$29/mo",  purpose: "Error tracking across model pipelines" },
      { name: "Notion",  category: "Productivity",   logoUrl: "https://www.google.com/s2/favicons?domain=notion.so&sz=128",      monthlyPrice: "$16/mo",  purpose: "Research notes, evals docs, and roadmap" },
      { name: "Slack",   category: "Communication",  logoUrl: "https://www.google.com/s2/favicons?domain=slack.com&sz=128",      monthlyPrice: "$87/mo",  purpose: "Model alerts, team comms, and standups" },
      { name: "Stripe",  category: "Finance",        logoUrl: "https://www.google.com/s2/favicons?domain=stripe.com&sz=128",     monthlyPrice: "$0 + fees","purpose": "API usage billing and subscriptions" },
    ],
  },
  {
    id: "dev-tools",
    name: "Developer Tools Co.",
    tagline: "Ship dev-first products with confidence",
    description: "Purpose-built for companies whose customers are developers. Every tool chosen for technical rigour, keyboard-first UX, and integration quality.",
    stage: "Pre-Seed",
    category: "Dev Tools",
    popular: false,
    color: "#10B981",
    setupDays: 2,
    originalTotal: 660,
    monthlyTotal: 499,
    discount: 24,
    tools: [
      { name: "GitHub",  category: "Engineering",  logoUrl: "https://www.google.com/s2/favicons?domain=github.com&sz=128",    monthlyPrice: "$19/mo", purpose: "Code, CI, and open-source presence" },
      { name: "Linear",  category: "Engineering",  logoUrl: "https://www.google.com/s2/favicons?domain=linear.app&sz=128",    monthlyPrice: "$16/mo", purpose: "Issue tracking engineers actually enjoy" },
      { name: "Vercel",  category: "Infrastructure",logoUrl: "https://www.google.com/s2/favicons?domain=vercel.com&sz=128",   monthlyPrice: "$20/mo", purpose: "Docs site and dashboard deployments" },
      { name: "Datadog", category: "Monitoring",   logoUrl: "https://www.google.com/s2/favicons?domain=datadoghq.com&sz=128", monthlyPrice: "$69/mo", purpose: "API reliability and performance SLAs" },
      { name: "Sentry",  category: "Monitoring",   logoUrl: "https://www.google.com/s2/favicons?domain=sentry.io&sz=128",     monthlyPrice: "$29/mo", purpose: "Error tracking across SDKs and services" },
      { name: "Notion",  category: "Productivity", logoUrl: "https://www.google.com/s2/favicons?domain=notion.so&sz=128",     monthlyPrice: "$16/mo", purpose: "Technical docs and changelog drafts" },
      { name: "Slack",   category: "Communication",logoUrl: "https://www.google.com/s2/favicons?domain=slack.com&sz=128",     monthlyPrice: "$87/mo", purpose: "Team comms and community support channel" },
    ],
  },
  {
    id: "ops-essentials",
    name: "Ops Essentials",
    tagline: "Run a 0–50 person team cleanly",
    description: "The operational backbone every early company needs before they realize they need it. Identity, HR, comms, and knowledge — all connected.",
    stage: "Pre-Seed",
    category: "Operations",
    popular: false,
    color: "#8B5CF6",
    setupDays: 2,
    originalTotal: 490,
    monthlyTotal: 369,
    discount: 25,
    tools: [
      { name: "Slack",      category: "Communication", logoUrl: "https://www.google.com/s2/favicons?domain=slack.com&sz=128",       monthlyPrice: "$87/mo", purpose: "Company-wide communication hub" },
      { name: "Notion",     category: "Productivity",  logoUrl: "https://www.google.com/s2/favicons?domain=notion.so&sz=128",       monthlyPrice: "$16/mo", purpose: "Employee handbook, wikis, and OKRs" },
      { name: "Zoom",       category: "Communication", logoUrl: "https://www.google.com/s2/favicons?domain=zoom.us&sz=128",         monthlyPrice: "$15/mo", purpose: "All-hands, 1:1s, and interviews" },
      { name: "Rippling",   category: "HR",            logoUrl: "https://www.google.com/s2/favicons?domain=rippling.com&sz=128",    monthlyPrice: "$35/mo", purpose: "Payroll, benefits, and device management" },
      { name: "1Password",  category: "Security",      logoUrl: "https://www.google.com/s2/favicons?domain=1password.com&sz=128",   monthlyPrice: "$19/mo", purpose: "Shared secrets and credential management" },
      { name: "Loom",       category: "Productivity",  logoUrl: "https://www.google.com/s2/favicons?domain=loom.com&sz=128",        monthlyPrice: "$12/mo", purpose: "Async video updates and onboarding walkthroughs" },
    ],
  },
  {
    id: "series-a-scale",
    name: "Series A Scale",
    tagline: "The full stack for 50–200 people",
    description: "Everything you need when you've found product-market fit and need the infrastructure to scale the team, revenue, and operations without breaking things.",
    stage: "Series A",
    category: "SaaS",
    popular: false,
    color: "#EC4899",
    setupDays: 7,
    originalTotal: 2200,
    monthlyTotal: 1699,
    discount: 23,
    tools: [
      { name: "GitHub",     category: "Engineering",   logoUrl: "https://www.google.com/s2/favicons?domain=github.com&sz=128",       monthlyPrice: "$210/mo", purpose: "Source control for 50+ engineers" },
      { name: "Linear",     category: "Engineering",   logoUrl: "https://www.google.com/s2/favicons?domain=linear.app&sz=128",       monthlyPrice: "$80/mo",  purpose: "Cross-team project planning and OKR tracking" },
      { name: "Datadog",    category: "Monitoring",    logoUrl: "https://www.google.com/s2/favicons?domain=datadoghq.com&sz=128",    monthlyPrice: "$160/mo", purpose: "Full observability across services" },
      { name: "Okta",       category: "Security",      logoUrl: "https://www.google.com/s2/favicons?domain=okta.com&sz=128",         monthlyPrice: "$120/mo", purpose: "SSO and identity for every app" },
      { name: "HubSpot",    category: "CRM",           logoUrl: "https://www.google.com/s2/favicons?domain=hubspot.com&sz=128",      monthlyPrice: "$450/mo", purpose: "Enterprise CRM with full revenue reporting" },
      { name: "Notion",     category: "Productivity",  logoUrl: "https://www.google.com/s2/favicons?domain=notion.so&sz=128",        monthlyPrice: "$80/mo",  purpose: "Company knowledge base and all-hands docs" },
      { name: "Rippling",   category: "HR",            logoUrl: "https://www.google.com/s2/favicons?domain=rippling.com&sz=128",     monthlyPrice: "$200/mo", purpose: "HR, payroll, and IT for a scaling team" },
      { name: "Stripe",     category: "Finance",       logoUrl: "https://www.google.com/s2/favicons?domain=stripe.com&sz=128",       monthlyPrice: "$0 + fees","purpose": "Billing and revenue recognition at scale" },
      { name: "Intercom",   category: "Support",       logoUrl: "https://www.google.com/s2/favicons?domain=intercom.com&sz=128",     monthlyPrice: "$149/mo", purpose: "Customer support and in-app messaging" },
      { name: "Mixpanel",   category: "Analytics",     logoUrl: "https://www.google.com/s2/favicons?domain=mixpanel.com&sz=128",     monthlyPrice: "$83/mo",  purpose: "Product analytics across your user base" },
    ],
  },
];

router.get("/bundles", (_req: Request, res: Response) => {
  res.json(BUNDLES);
});

router.get("/bundles/:id", (req: Request, res: Response) => {
  const id = req.params["id"] as string;
  const bundle = BUNDLES.find((b) => b.id === id);
  if (!bundle) {
    res.status(404).json({ error: "Bundle not found" });
    return;
  }
  res.json(bundle);
});

export default router;
