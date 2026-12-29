import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

const PRODUCTS = [
  {
    id: "p1",
    slug: "hubspot-crm",
    name: "HubSpot CRM",
    tagline: "Grow better with a CRM built for scaling teams",
    category: "CRM",
    logoUrl: "https://www.google.com/s2/favicons?domain=hubspot.com&sz=128",
    pricingBand: "$45–$1,200/mo",
    integrationCount: 1040,
    trialAvailable: true,
    aiNative: true,
    soc2: true,
    rating: 4.5,
    reviewCount: 12847,
    whyForYouBadge: "Fits your Stripe + Slack stack",
    tags: ["crm", "sales", "marketing", "ai-native"],
  },
  {
    id: "p2",
    slug: "linear",
    name: "Linear",
    tagline: "The issue tracker built for high-performance teams",
    category: "DevOps",
    logoUrl: "https://www.google.com/s2/favicons?domain=linear.app&sz=128",
    pricingBand: "$8–$16/user/mo",
    integrationCount: 89,
    trialAvailable: true,
    aiNative: true,
    soc2: true,
    rating: 4.8,
    reviewCount: 8920,
    whyForYouBadge: "Your eng team already uses GitHub",
    tags: ["project-management", "devops", "ai-native"],
  },
  {
    id: "p3",
    slug: "notion",
    name: "Notion",
    tagline: "The connected workspace where better work happens",
    category: "Productivity",
    logoUrl: "https://www.google.com/s2/favicons?domain=notion.so&sz=128",
    pricingBand: "$8–$15/user/mo",
    integrationCount: 247,
    trialAvailable: true,
    aiNative: true,
    soc2: true,
    rating: 4.6,
    reviewCount: 23100,
    whyForYouBadge: "Replaces your Confluence + Google Docs combo",
    tags: ["docs", "wiki", "productivity", "ai-native"],
  },
  {
    id: "p4",
    slug: "datadog",
    name: "Datadog",
    tagline: "Monitoring and analytics for developers, IT teams and business",
    category: "DevOps",
    logoUrl: "https://www.google.com/s2/favicons?domain=datadoghq.com&sz=128",
    pricingBand: "$15–$23/host/mo",
    integrationCount: 750,
    trialAvailable: true,
    aiNative: false,
    soc2: true,
    rating: 4.4,
    reviewCount: 5403,
    whyForYouBadge: "Works with your AWS + Kubernetes setup",
    tags: ["monitoring", "devops", "analytics"],
  },
  {
    id: "p5",
    slug: "rippling",
    name: "Rippling",
    tagline: "Manage HR, IT, and Finance from one platform",
    category: "HR",
    logoUrl: "https://www.google.com/s2/favicons?domain=rippling.com&sz=128",
    pricingBand: "$8/user/mo",
    integrationCount: 500,
    trialAvailable: false,
    aiNative: false,
    soc2: true,
    rating: 4.7,
    reviewCount: 3211,
    whyForYouBadge: "Replaces your Gusto + Okta setup",
    tags: ["hr", "payroll", "it", "finance"],
  },
  {
    id: "p6",
    slug: "mixpanel",
    name: "Mixpanel",
    tagline: "Product analytics that helps you convert, engage, and retain",
    category: "Analytics",
    logoUrl: "https://www.google.com/s2/favicons?domain=mixpanel.com&sz=128",
    pricingBand: "Free–$833/mo",
    integrationCount: 60,
    trialAvailable: true,
    aiNative: false,
    soc2: true,
    rating: 4.3,
    reviewCount: 4102,
    whyForYouBadge: "Complements your Segment pipeline",
    tags: ["analytics", "product", "data"],
  },
  {
    id: "p7",
    slug: "figma",
    name: "Figma",
    tagline: "The collaborative design tool for professional teams",
    category: "Design",
    logoUrl: "https://www.google.com/s2/favicons?domain=figma.com&sz=128",
    pricingBand: "Free–$45/editor/mo",
    integrationCount: 240,
    trialAvailable: true,
    aiNative: true,
    soc2: true,
    rating: 4.9,
    reviewCount: 31402,
    whyForYouBadge: "Your design team is already on it",
    tags: ["design", "prototyping", "collaboration", "ai-native"],
  },
  {
    id: "p8",
    slug: "dbt-cloud",
    name: "dbt Cloud",
    tagline: "The data transformation tool that empowers analysts",
    category: "Analytics",
    logoUrl: "https://www.google.com/s2/favicons?domain=getdbt.com&sz=128",
    pricingBand: "Free–$100/dev/mo",
    integrationCount: 40,
    trialAvailable: true,
    aiNative: false,
    soc2: true,
    rating: 4.5,
    reviewCount: 1890,
    whyForYouBadge: "Pairs with your Snowflake warehouse",
    tags: ["data", "analytics", "sql"],
  },
  {
    id: "p9",
    slug: "intercom",
    name: "Intercom",
    tagline: "Customer messaging platform for sales, marketing, and support",
    category: "CRM",
    logoUrl: "https://www.google.com/s2/favicons?domain=intercom.com&sz=128",
    pricingBand: "$74–$374/mo",
    integrationCount: 350,
    trialAvailable: true,
    aiNative: true,
    soc2: true,
    rating: 4.3,
    reviewCount: 9231,
    whyForYouBadge: "Replaces Zendesk for your 15-person support team",
    tags: ["support", "crm", "ai-native", "chat"],
  },
  {
    id: "p10",
    slug: "retool",
    name: "Retool",
    tagline: "Build internal tools remarkably fast",
    category: "DevOps",
    logoUrl: "https://www.google.com/s2/favicons?domain=retool.com&sz=128",
    pricingBand: "Free–$65/user/mo",
    integrationCount: 130,
    trialAvailable: true,
    aiNative: false,
    soc2: true,
    rating: 4.6,
    reviewCount: 2847,
    whyForYouBadge: "Connects to your Postgres + REST APIs",
    tags: ["internal-tools", "devops", "no-code"],
  },
  {
    id: "p11",
    slug: "pagerduty",
    name: "PagerDuty",
    tagline: "Digital operations management for high-velocity teams",
    category: "DevOps",
    logoUrl: "https://www.google.com/s2/favicons?domain=pagerduty.com&sz=128",
    pricingBand: "$21–$41/user/mo",
    integrationCount: 700,
    trialAvailable: true,
    aiNative: false,
    soc2: true,
    rating: 4.2,
    reviewCount: 3892,
    whyForYouBadge: "Works with your Datadog + Slack stack",
    tags: ["incident-management", "devops", "monitoring"],
  },
  {
    id: "p12",
    slug: "stripe",
    name: "Stripe",
    tagline: "Financial infrastructure for the internet",
    category: "Finance",
    logoUrl: "https://www.google.com/s2/favicons?domain=stripe.com&sz=128",
    pricingBand: "2.9% + 30¢/transaction",
    integrationCount: 450,
    trialAvailable: true,
    aiNative: false,
    soc2: true,
    rating: 4.8,
    reviewCount: 18402,
    whyForYouBadge: "Already in your stack",
    tags: ["payments", "finance", "api"],
  },
];

const PRODUCT_DETAILS: Record<string, object> = {
  "hubspot-crm": {
    description:
      "HubSpot CRM is a free, powerful CRM that integrates seamlessly with the HubSpot ecosystem. It gives your sales team complete visibility into their pipeline, automates repetitive tasks, and provides AI-powered insights to close deals faster.",
    features: [
      "AI-powered deal scoring and forecasting",
      "Two-way sync with Gmail, Outlook, and calendar",
      "Automated lead rotation and task assignment",
      "Real-time notifications when prospects open emails",
      "Built-in meeting scheduler and call recording",
    ],
    integrations: ["Stripe", "Slack", "Zoom", "Salesforce", "LinkedIn", "Zapier"],
    usedByCompanies: ["Northwind Health", "Cascade Ventures", "Prism Analytics"],
    pricing: [
      { name: "Free", price: "$0", period: "forever", features: ["Unlimited contacts", "Basic pipeline", "Email integration"], highlighted: false },
      { name: "Starter", price: "$45", period: "/mo", features: ["Everything in Free", "Email sequences", "Conversation intelligence"], highlighted: false },
      { name: "Professional", price: "$450", period: "/mo", features: ["Everything in Starter", "Predictive lead scoring", "Custom reporting"], highlighted: true },
      { name: "Enterprise", price: "$1,200", period: "/mo", features: ["Everything in Professional", "Custom objects", "Advanced permissions"], highlighted: false },
    ],
    demoUrl: "https://app.hubspot.com",
    vendorName: "HubSpot Inc.",
    vendorWebsite: "https://hubspot.com",
  },
  linear: {
    description:
      "Linear is the issue tracker that teams actually love using. Built for speed — keyboard shortcuts for everything, sub-second response times, and a design that respects your focus.",
    features: [
      "Git branch automation from issues",
      "Project milestones and roadmap views",
      "Cycle planning and velocity tracking",
      "AI-powered issue triage and labeling",
      "Bi-directional GitHub and GitLab sync",
    ],
    integrations: ["GitHub", "GitLab", "Slack", "Figma", "Notion", "Vercel"],
    usedByCompanies: ["Ardent Robotics", "Vertex Labs", "Signal Health"],
    pricing: [
      { name: "Free", price: "$0", period: "forever", features: ["Up to 250 issues", "5 members", "1 active cycle"], highlighted: false },
      { name: "Standard", price: "$8", period: "/user/mo", features: ["Unlimited issues", "Unlimited members", "Roadmaps"], highlighted: true },
      { name: "Plus", price: "$16", period: "/user/mo", features: ["Everything in Standard", "Admin roles", "Priority support"], highlighted: false },
    ],
    demoUrl: "https://linear.app",
    vendorName: "Linear App Inc.",
    vendorWebsite: "https://linear.app",
  },
};

router.get("/products", (req: Request, res: Response) => {
  const category = typeof req.query["category"] === "string" ? req.query["category"] : undefined;
  const search = typeof req.query["search"] === "string" ? req.query["search"] : undefined;
  const filter = typeof req.query["filter"] === "string" ? req.query["filter"] : undefined;
  let results = [...PRODUCTS];

  if (category && category !== "all") {
    results = results.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase();
    results = results.filter(
      (p) => p.name.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q) || p.tags.some((t) => t.includes(q))
    );
  }
  if (filter === "trial") results = results.filter((p) => p.trialAvailable);
  if (filter === "ai-native") results = results.filter((p) => p.aiNative);
  if (filter === "soc2") results = results.filter((p) => p.soc2);

  res.json(results);
});

router.get("/products/featured", (_req: Request, res: Response) => {
  res.json(PRODUCTS.filter((p) => ["hubspot-crm", "linear", "figma", "rippling", "mixpanel"].includes(p.slug)));
});

router.get("/products/categories", (_req: Request, res: Response) => {
  const categories = [
    { id: "crm", name: "CRM", icon: "Users", count: PRODUCTS.filter((p) => p.category === "CRM").length, description: "Customer relationship and sales tools" },
    { id: "devops", name: "DevOps", icon: "Code2", count: PRODUCTS.filter((p) => p.category === "DevOps").length, description: "Engineering, monitoring, and deployment" },
    { id: "analytics", name: "Analytics", icon: "BarChart3", count: PRODUCTS.filter((p) => p.category === "Analytics").length, description: "Data, insights, and reporting" },
    { id: "hr", name: "HR", icon: "Building2", count: PRODUCTS.filter((p) => p.category === "HR").length, description: "People operations and payroll" },
    { id: "finance", name: "Finance", icon: "DollarSign", count: PRODUCTS.filter((p) => p.category === "Finance").length, description: "Payments, billing, and accounting" },
    { id: "productivity", name: "Productivity", icon: "Layers", count: PRODUCTS.filter((p) => p.category === "Productivity").length, description: "Docs, wikis, and collaboration" },
    { id: "design", name: "Design", icon: "Palette", count: PRODUCTS.filter((p) => p.category === "Design").length, description: "Design, prototyping, and assets" },
  ];
  res.json(categories);
});

const PRODUCT_INSIGHTS: Record<string, object> = {
  "hubspot-crm": {
    whatItDoesForYou: "Gives your Sales team a single pane to manage every deal from first touch to close — with AI scoring that flags which leads to call today.",
    whatItIntegratesWith: "Connects natively to your Slack, Stripe, and Zoom stack.",
    whatItReplaces: "Spreadsheet pipelines and manual follow-up reminders",
    fitScore: 92,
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
    whatItDoesForYou: "Replaces Jira-style ceremony with a keyboard-first tracker your engineers will actually open every morning.",
    whatItIntegratesWith: "Syncs branches and PRs from your existing GitHub workflow.",
    whatItReplaces: "Jira or ad-hoc Notion boards",
    fitScore: 96,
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
  notion: {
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
    whatItDoesForYou: "Full-stack observability from a single pane — infra, APM, logs, and on-call all in one place.",
    whatItIntegratesWith: "Works with your AWS, Kubernetes, and PagerDuty setup.",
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
  figma: {
    whatItDoesForYou: "Brings your design and engineering teams into the same file — no more 'which version is the final one?'",
    whatItIntegratesWith: "Dev Mode exports production-ready tokens and specs directly to your engineers.",
    whatItReplaces: "Sketch + InVision or legacy Figma free plan",
    fitScore: 94,
    ardentReasons: [
      "Ardent's design team is already using Figma — upgrading to Organization unlocks branching, design libraries, and private projects",
      "Dev Mode gives your engineers precise CSS/Swift/Kotlin specs without back-and-forth Slack questions to the design team",
      "FigJam whiteboards replace expensive Miro seats for your cross-functional workshops and sprint planning sessions",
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
};

const DEFAULT_INSIGHT = (slug: string, name: string, category: string) => ({
  whatItDoesForYou: `${name} is a best-in-class ${category} tool that fits Ardent's current growth stage.`,
  whatItIntegratesWith: "Integrates with your existing Slack and Notion stack.",
  whatItReplaces: "Manual processes or point solutions",
  fitScore: 78,
  ardentReasons: [
    `${name} is widely adopted by robotics and deep-tech teams at Ardent's stage`,
    "Connects to the tools your team already uses day-to-day",
    "Pricing scales predictably as you grow from 200 to 500 employees",
    "SOC 2 certified — meets Ardent's security review requirements",
  ],
  ae: {
    name: "Alex Rivera",
    title: "Account Executive",
    speciality: `${category} solutions for scaling teams`,
    slots: [
      { id: "s1", label: "Tomorrow · 10:00 AM PST · 30 min" },
      { id: "s2", label: "Wed · 2:00 PM PST · 30 min" },
      { id: "s3", label: "Thu · 11:00 AM PST · 60 min" },
      { id: "s4", label: "Fri · 9:30 AM PST · 30 min" },
    ],
    estimatedDealValue: "Contact for pricing",
    dealContext: "Custom quote for Ardent Robotics (200 employees)",
  },
});

router.get("/products/:slug/insight", (req: Request, res: Response) => {
  const slug = req.params["slug"] as string;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) return res.status(404).json({ error: "Product not found" });
  const insight = PRODUCT_INSIGHTS[slug] || DEFAULT_INSIGHT(slug, product.name, product.category);
  return res.json({ productSlug: slug, ...insight });
});

router.get("/products/:slug", (req: Request, res: Response) => {
  const slug = req.params["slug"] as string;
  const product = PRODUCTS.find((p) => p.slug === slug);
  if (!product) return res.status(404).json({ error: "Product not found" });

  const detail = PRODUCT_DETAILS[slug] || {
    description: `${product.name} is a best-in-class ${product.category} tool trusted by thousands of companies worldwide.`,
    features: ["Powerful integrations", "Enterprise-grade security", "24/7 support", "Advanced analytics"],
    integrations: ["Slack", "Zapier", "Salesforce"],
    usedByCompanies: ["Northwind Health", "Cascade Ventures"],
    pricing: [
      { name: "Starter", price: product.pricingBand.split("–")[0], period: "/mo", features: ["Core features", "Email support"], highlighted: false },
      { name: "Pro", price: product.pricingBand.split("–")[1] || product.pricingBand, period: "/mo", features: ["All features", "Priority support", "Custom integrations"], highlighted: true },
    ],
    demoUrl: `https://${slug.replace(/-/g, "")}.com`,
    vendorName: product.name,
    vendorWebsite: `https://${slug.split("-")[0]}.com`,
  };

  return res.json({ ...product, ...detail });
});

export default router;
