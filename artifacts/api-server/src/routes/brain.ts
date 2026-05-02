import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

// ─── NODES ──────────────────────────────────────────────────────────────────
// 200-person robotics company: ~75 eng, 18 design, 25 sales, 18 mktg,
// 20 ops, 15 customer success, 12 product, 9 finance, 8 people ops

const BRAIN_NODES = [
  // ── TOOLS ─────────────────────────────────────────────────────────────────

  // Communication
  { id: "t-slack",      label: "Slack",         type: "tool", logoUrl: "https://logo.clearbit.com/slack.com",        group: "ops",         metadata: { category: "Communication", owner: "Tyler Banks",   users: 198, spend: "$8k/mo"  } },
  { id: "t-zoom",       label: "Zoom",           type: "tool", logoUrl: "https://logo.clearbit.com/zoom.us",          group: "ops",         metadata: { category: "Communication", owner: "Tyler Banks",   users: 194, spend: "$3.2k/mo" } },

  // Engineering & DevOps
  { id: "t-linear",     label: "Linear",         type: "tool", logoUrl: "https://logo.clearbit.com/linear.app",       group: "engineering", metadata: { category: "DevOps",        owner: "Priya Singh",  users: 88,  spend: "$1.4k/mo" } },
  { id: "t-github",     label: "GitHub",         type: "tool", logoUrl: "https://logo.clearbit.com/github.com",       group: "engineering", metadata: { category: "DevOps",        owner: "Priya Singh",  users: 95,  spend: "$2.4k/mo" } },
  { id: "t-datadog",    label: "Datadog",        type: "tool", logoUrl: "https://logo.clearbit.com/datadoghq.com",    group: "engineering", metadata: { category: "Monitoring",    owner: "James Koh",    users: 72,  spend: "$4.1k/mo" } },
  { id: "t-sentry",     label: "Sentry",         type: "tool", logoUrl: "https://logo.clearbit.com/sentry.io",        group: "engineering", metadata: { category: "Monitoring",    owner: "James Koh",    users: 68,  spend: "$890/mo"  } },
  { id: "t-vercel",     label: "Vercel",         type: "tool", logoUrl: "https://logo.clearbit.com/vercel.com",       group: "engineering", metadata: { category: "Infrastructure", owner: "Priya Singh", users: 32,  spend: "$620/mo"  } },
  { id: "t-aws",        label: "AWS",            type: "tool", logoUrl: "https://logo.clearbit.com/aws.amazon.com",   group: "engineering", metadata: { category: "Infrastructure", owner: "James Koh",   users: 45,  spend: "$22k/mo"  } },
  { id: "t-1password",  label: "1Password",      type: "tool", logoUrl: "https://logo.clearbit.com/1password.com",    group: "security",    metadata: { category: "Security",      owner: "James Koh",    users: 200, spend: "$1.1k/mo" } },
  { id: "t-okta",       label: "Okta",           type: "tool", logoUrl: "https://logo.clearbit.com/okta.com",         group: "security",    metadata: { category: "Security",      owner: "James Koh",    users: 200, spend: "$3.6k/mo" } },

  // Design
  { id: "t-figma",      label: "Figma",          type: "tool", logoUrl: "https://logo.clearbit.com/figma.com",        group: "design",      metadata: { category: "Design",        owner: "Mara Voss",    users: 38,  spend: "$1.7k/mo" } },

  // Docs & Knowledge
  { id: "t-notion",     label: "Notion",         type: "tool", logoUrl: "https://logo.clearbit.com/notion.so",        group: "ops",         metadata: { category: "Productivity",  owner: "Tyler Banks",  users: 187, spend: "$2.8k/mo" } },
  { id: "t-loom",       label: "Loom",           type: "tool", logoUrl: "https://logo.clearbit.com/loom.com",         group: "ops",         metadata: { category: "Productivity",  owner: "Tyler Banks",  users: 142, spend: "$1.9k/mo" } },

  // CRM / Sales
  { id: "t-hubspot",    label: "HubSpot",        type: "tool", logoUrl: "https://logo.clearbit.com/hubspot.com",      group: "sales",       metadata: { category: "CRM",           owner: "Nina Okafor",  users: 43,  spend: "$4.2k/mo" } },
  { id: "t-apollo",     label: "Apollo.io",      type: "tool", logoUrl: "https://logo.clearbit.com/apollo.io",        group: "sales",       metadata: { category: "Sales",         owner: "Nina Okafor",  users: 22,  spend: "$980/mo"  } },
  { id: "t-gong",       label: "Gong",           type: "tool", logoUrl: "https://logo.clearbit.com/gong.io",          group: "sales",       metadata: { category: "Sales",         owner: "Nina Okafor",  users: 27,  spend: "$3.8k/mo" } },

  // HR & People Ops
  { id: "t-rippling",   label: "Rippling",       type: "tool", logoUrl: "https://logo.clearbit.com/rippling.com",     group: "hr",          metadata: { category: "HR",            owner: "Dana Cho",     users: 200, spend: "$5.2k/mo" } },
  { id: "t-greenhouse", label: "Greenhouse",     type: "tool", logoUrl: "https://logo.clearbit.com/greenhouse.io",    group: "hr",          metadata: { category: "HR",            owner: "Dana Cho",     users: 18,  spend: "$1.4k/mo" } },

  // Finance
  { id: "t-stripe",     label: "Stripe",         type: "tool", logoUrl: "https://logo.clearbit.com/stripe.com",       group: "finance",     metadata: { category: "Finance",       owner: "Leon Marsh",   users: 14,  spend: "$0 (% rev)" } },
  { id: "t-brex",       label: "Brex",           type: "tool", logoUrl: "https://logo.clearbit.com/brex.com",         group: "finance",     metadata: { category: "Finance",       owner: "Leon Marsh",   users: 22,  spend: "$0 (free)"  } },
  { id: "t-netsuite",   label: "NetSuite",       type: "tool", logoUrl: "https://logo.clearbit.com/netsuite.com",     group: "finance",     metadata: { category: "Finance",       owner: "Leon Marsh",   users: 9,   spend: "$3.1k/mo" } },

  // Analytics & Product
  { id: "t-mixpanel",   label: "Mixpanel",       type: "tool", logoUrl: "https://logo.clearbit.com/mixpanel.com",     group: "product",     metadata: { category: "Analytics",     owner: "Alex Rivera",  users: 52,  spend: "$833/mo"  } },
  { id: "t-dbt",        label: "dbt Cloud",      type: "tool", logoUrl: "https://logo.clearbit.com/getdbt.com",       group: "product",     metadata: { category: "Analytics",     owner: "Alex Rivera",  users: 11,  spend: "$400/mo"  } },

  // Marketing
  { id: "t-webflow",    label: "Webflow",        type: "tool", logoUrl: "https://logo.clearbit.com/webflow.com",      group: "marketing",   metadata: { category: "Marketing",     owner: "Sam Yuen",     users: 9,   spend: "$900/mo"  } },
  { id: "t-sendgrid",   label: "SendGrid",       type: "tool", logoUrl: "https://logo.clearbit.com/sendgrid.com",     group: "marketing",   metadata: { category: "Marketing",     owner: "Sam Yuen",     users: 7,   spend: "$400/mo"  } },

  // Customer Success
  { id: "t-intercom",   label: "Intercom",       type: "tool", logoUrl: "https://logo.clearbit.com/intercom.com",     group: "cs",          metadata: { category: "CRM",           owner: "Rachel Wu",    users: 24,  spend: "$4.1k/mo" } },

  // ── TEAMS ─────────────────────────────────────────────────────────────────
  { id: "team-sw-eng",    label: "Software Eng",      type: "team", group: "engineering", metadata: { headcount: 48, lead: "Priya Singh",   budget: "$6.2M" } },
  { id: "team-robotics",  label: "Robotics Eng",      type: "team", group: "engineering", metadata: { headcount: 27, lead: "James Koh",     budget: "$4.1M" } },
  { id: "team-design",    label: "Design",             type: "team", group: "design",      metadata: { headcount: 18, lead: "Mara Voss",     budget: "$1.8M" } },
  { id: "team-product",   label: "Product",            type: "team", group: "product",     metadata: { headcount: 12, lead: "Alex Rivera",   budget: "$1.4M" } },
  { id: "team-sales",     label: "Sales",              type: "team", group: "sales",       metadata: { headcount: 25, lead: "Nina Okafor",   budget: "$3.1M" } },
  { id: "team-marketing", label: "Marketing",          type: "team", group: "marketing",   metadata: { headcount: 18, lead: "Sam Yuen",      budget: "$2.2M" } },
  { id: "team-cs",        label: "Customer Success",   type: "team", group: "cs",          metadata: { headcount: 15, lead: "Rachel Wu",     budget: "$1.1M" } },
  { id: "team-ops",       label: "Operations",         type: "team", group: "ops",         metadata: { headcount: 14, lead: "Tyler Banks",   budget: "$1.0M" } },
  { id: "team-finance",   label: "Finance",            type: "team", group: "finance",     metadata: { headcount: 9,  lead: "Leon Marsh",    budget: "$0.8M" } },
  { id: "team-hr",        label: "People Ops",         type: "team", group: "hr",          metadata: { headcount: 8,  lead: "Dana Cho",      budget: "$0.7M" } },
  { id: "team-security",  label: "Security & IT",      type: "team", group: "security",    metadata: { headcount: 6,  lead: "James Koh",     budget: "$0.6M" } },

  // ── PEOPLE ────────────────────────────────────────────────────────────────
  { id: "p-sarah",   label: "Sarah Chen",    type: "person", group: "ops",         metadata: { role: "CEO & Co-Founder",    tools: ["notion", "slack", "linear"] } },
  { id: "p-priya",   label: "Priya Singh",   type: "person", group: "engineering", metadata: { role: "VP Engineering",      tools: ["linear", "github", "datadog", "aws"] } },
  { id: "p-james",   label: "James Koh",     type: "person", group: "engineering", metadata: { role: "Head of Platform",    tools: ["aws", "datadog", "sentry", "okta"] } },
  { id: "p-mara",    label: "Mara Voss",     type: "person", group: "design",      metadata: { role: "Head of Design",      tools: ["figma", "notion", "loom"] } },
  { id: "p-alex",    label: "Alex Rivera",   type: "person", group: "product",     metadata: { role: "VP Product",          tools: ["linear", "mixpanel", "notion"] } },
  { id: "p-nina",    label: "Nina Okafor",   type: "person", group: "sales",       metadata: { role: "VP Sales",            tools: ["hubspot", "gong", "apollo", "slack"] } },
  { id: "p-sam",     label: "Sam Yuen",      type: "person", group: "marketing",   metadata: { role: "Head of Marketing",   tools: ["webflow", "sendgrid", "hubspot"] } },
  { id: "p-rachel",  label: "Rachel Wu",     type: "person", group: "cs",          metadata: { role: "Head of CS",          tools: ["intercom", "hubspot", "notion"] } },
  { id: "p-leon",    label: "Leon Marsh",    type: "person", group: "finance",     metadata: { role: "CFO",                 tools: ["stripe", "brex", "netsuite"] } },
  { id: "p-dana",    label: "Dana Cho",      type: "person", group: "hr",          metadata: { role: "Head of People Ops",  tools: ["rippling", "greenhouse", "slack"] } },
  { id: "p-tyler",   label: "Tyler Banks",   type: "person", group: "ops",         metadata: { role: "COO",                 tools: ["notion", "slack", "linear"] } },

  // ── WORKFLOWS ─────────────────────────────────────────────────────────────
  { id: "w-deploy",       label: "CI/CD Pipeline",        type: "workflow", group: "engineering", metadata: { tools: ["github", "datadog", "aws"],              owner: "James Koh",   frequency: "100×/day"  } },
  { id: "w-incident",     label: "Incident Response",      type: "workflow", group: "engineering", metadata: { tools: ["datadog", "sentry", "slack", "linear"],   owner: "James Koh",   frequency: "as-needed" } },
  { id: "w-hiring",       label: "Hiring Pipeline",        type: "workflow", group: "hr",          metadata: { tools: ["greenhouse", "rippling", "slack", "notion"], owner: "Dana Cho", frequency: "continuous"} },
  { id: "w-onboarding",   label: "Employee Onboarding",    type: "workflow", group: "ops",         metadata: { tools: ["rippling", "okta", "slack", "notion"],     owner: "Dana Cho",   frequency: "weekly"    } },
  { id: "w-deal-desk",    label: "Deal Desk",              type: "workflow", group: "sales",       metadata: { tools: ["hubspot", "gong", "slack", "brex"],         owner: "Nina Okafor",frequency: "daily"     } },
  { id: "w-cust-onboard", label: "Customer Onboarding",    type: "workflow", group: "cs",          metadata: { tools: ["intercom", "hubspot", "notion", "loom"],   owner: "Rachel Wu",  frequency: "weekly"    } },
  { id: "w-sprint",       label: "Sprint Cycle",           type: "workflow", group: "engineering", metadata: { tools: ["linear", "github", "slack", "notion"],      owner: "Priya Singh",frequency: "biweekly"  } },
  { id: "w-billing",      label: "Billing Reconciliation", type: "workflow", group: "finance",     metadata: { tools: ["stripe", "netsuite", "brex"],               owner: "Leon Marsh", frequency: "monthly"   } },

  // ── DOCUMENTS ─────────────────────────────────────────────────────────────
  { id: "d-roadmap",    label: "Product Roadmap",        type: "document", group: "product",     metadata: { tool: "notion", owner: "Alex Rivera",  lastUpdated: "2026-04-29" } },
  { id: "d-runbook",    label: "Incident Runbook",       type: "document", group: "engineering", metadata: { tool: "notion", owner: "James Koh",    lastUpdated: "2026-04-30" } },
  { id: "d-arch",       label: "System Architecture",   type: "document", group: "engineering", metadata: { tool: "notion", owner: "Priya Singh",  lastUpdated: "2026-04-25" } },
  { id: "d-handbook",   label: "Employee Handbook",      type: "document", group: "hr",          metadata: { tool: "notion", owner: "Dana Cho",     lastUpdated: "2026-04-01" } },
  { id: "d-sales-deck", label: "Sales Deck 2026",        type: "document", group: "sales",       metadata: { tool: "notion", owner: "Nina Okafor",  lastUpdated: "2026-04-20" } },
  { id: "d-okr",        label: "Company OKRs Q2",        type: "document", group: "ops",         metadata: { tool: "notion", owner: "Tyler Banks",  lastUpdated: "2026-04-02" } },

  // ── PROJECTS ──────────────────────────────────────────────────────────────
  { id: "proj-argus",     label: "Project Argus",           type: "project", group: "engineering", metadata: { status: "active",   team: "Software Eng",  tool: "linear",   dueDate: "2026-07-01" } },
  { id: "proj-atlas",     label: "Atlas Robot Firmware",    type: "project", group: "engineering", metadata: { status: "active",   team: "Robotics Eng",  tool: "linear",   dueDate: "2026-09-01" } },
  { id: "proj-designsys", label: "Design System v2",        type: "project", group: "design",      metadata: { status: "active",   team: "Design",        tool: "figma",    dueDate: "2026-06-15" } },
  { id: "proj-growth",    label: "Q2 Growth Sprint",        type: "project", group: "sales",       metadata: { status: "active",   team: "Sales",         tool: "hubspot",  dueDate: "2026-06-30" } },
  { id: "proj-portal",    label: "Customer Portal",         type: "project", group: "product",     metadata: { status: "active",   team: "Product",       tool: "linear",   dueDate: "2026-08-01" } },
  { id: "proj-soc2",      label: "SOC 2 Type II",           type: "project", group: "security",    metadata: { status: "active",   team: "Security & IT", tool: "notion",   dueDate: "2026-10-01" } },
  { id: "proj-hiring",    label: "H1 Hiring Plan",          type: "project", group: "hr",          metadata: { status: "complete", team: "People Ops",    tool: "greenhouse", dueDate: "2026-03-31" } },
];

// ─── EDGES ──────────────────────────────────────────────────────────────────
const BRAIN_EDGES = [
  // Tool ↔ Tool integrations
  { id: "e-gh-linear",      source: "t-github",     target: "t-linear",     label: "syncs PRs",          active: true,  strength: 0.95 },
  { id: "e-gh-datadog",     source: "t-github",     target: "t-datadog",    label: "deploy events",      active: true,  strength: 0.90 },
  { id: "e-gh-sentry",      source: "t-github",     target: "t-sentry",     label: "error linking",      active: true,  strength: 0.85 },
  { id: "e-dd-slack",       source: "t-datadog",    target: "t-slack",      label: "alerts",             active: true,  strength: 0.90 },
  { id: "e-sentry-slack",   source: "t-sentry",     target: "t-slack",      label: "error alerts",       active: true,  strength: 0.80 },
  { id: "e-gh-aws",         source: "t-github",     target: "t-aws",        label: "deploys to",         active: true,  strength: 0.95 },
  { id: "e-dd-aws",         source: "t-datadog",    target: "t-aws",        label: "monitors",           active: true,  strength: 0.90 },
  { id: "e-okta-slack",     source: "t-okta",       target: "t-slack",      label: "SSO",                active: true,  strength: 0.75 },
  { id: "e-okta-gh",        source: "t-okta",       target: "t-github",     label: "SSO",                active: true,  strength: 0.75 },
  { id: "e-okta-notion",    source: "t-okta",       target: "t-notion",     label: "SSO",                active: true,  strength: 0.70 },
  { id: "e-stripe-hs",      source: "t-stripe",     target: "t-hubspot",    label: "revenue data",       active: true,  strength: 0.90 },
  { id: "e-stripe-mix",     source: "t-stripe",     target: "t-mixpanel",   label: "payment events",     active: true,  strength: 0.75 },
  { id: "e-stripe-ns",      source: "t-stripe",     target: "t-netsuite",   label: "billing sync",       active: true,  strength: 0.85 },
  { id: "e-hs-slack",       source: "t-hubspot",    target: "t-slack",      label: "deal alerts",        active: true,  strength: 0.85 },
  { id: "e-hs-intercom",    source: "t-hubspot",    target: "t-intercom",   label: "contact sync",       active: true,  strength: 0.80 },
  { id: "e-apollo-hs",      source: "t-apollo",     target: "t-hubspot",    label: "lead import",        active: true,  strength: 0.85 },
  { id: "e-gong-hs",        source: "t-gong",       target: "t-hubspot",    label: "call notes",         active: true,  strength: 0.90 },
  { id: "e-gong-slack",     source: "t-gong",       target: "t-slack",      label: "call summaries",     active: true,  strength: 0.70 },
  { id: "e-mix-slack",      source: "t-mixpanel",   target: "t-slack",      label: "product alerts",     active: true,  strength: 0.70 },
  { id: "e-dbt-mix",        source: "t-dbt",        target: "t-mixpanel",   label: "transforms data",    active: true,  strength: 0.80 },
  { id: "e-dbt-aws",        source: "t-dbt",        target: "t-aws",        label: "runs on",            active: true,  strength: 0.75 },
  { id: "e-rip-slack",      source: "t-rippling",   target: "t-slack",      label: "HR events",          active: true,  strength: 0.80 },
  { id: "e-rip-gh",         source: "t-rippling",   target: "t-github",     label: "access mgmt",        active: true,  strength: 0.65 },
  { id: "e-gh-rip",         source: "t-greenhouse", target: "t-rippling",   label: "hire sync",          active: true,  strength: 0.90 },
  { id: "e-gh-slack",       source: "t-greenhouse", target: "t-slack",      label: "interview alerts",   active: true,  strength: 0.75 },
  { id: "e-notion-slack",   source: "t-notion",     target: "t-slack",      label: "doc updates",        active: true,  strength: 0.75 },
  { id: "e-figma-notion",   source: "t-figma",      target: "t-notion",     label: "design specs",       active: true,  strength: 0.60 },
  { id: "e-loom-notion",    source: "t-loom",       target: "t-notion",     label: "embeds",             active: false, strength: 0.50 },
  { id: "e-vercel-gh",      source: "t-vercel",     target: "t-github",     label: "preview deploys",    active: true,  strength: 0.90 },
  { id: "e-vercel-dd",      source: "t-vercel",     target: "t-datadog",    label: "perf metrics",       active: false, strength: 0.55 },
  { id: "e-sg-hs",          source: "t-sendgrid",   target: "t-hubspot",    label: "email sequences",    active: true,  strength: 0.80 },
  { id: "e-brex-ns",        source: "t-brex",       target: "t-netsuite",   label: "expense sync",       active: true,  strength: 0.85 },
  { id: "e-1p-okta",        source: "t-1password",  target: "t-okta",       label: "secret management",  active: true,  strength: 0.70 },
  { id: "e-ic-slack",       source: "t-intercom",   target: "t-slack",      label: "support tickets",    active: true,  strength: 0.75 },
  { id: "e-zoom-slack",     source: "t-zoom",       target: "t-slack",      label: "meeting links",      active: true,  strength: 0.70 },

  // Team → Tool ("uses")
  { id: "e-sweng-linear",  source: "team-sw-eng",   target: "t-linear",     label: "uses", active: true, strength: 1.0 },
  { id: "e-sweng-gh",      source: "team-sw-eng",   target: "t-github",     label: "uses", active: true, strength: 1.0 },
  { id: "e-sweng-dd",      source: "team-sw-eng",   target: "t-datadog",    label: "uses", active: true, strength: 1.0 },
  { id: "e-sweng-sentry",  source: "team-sw-eng",   target: "t-sentry",     label: "uses", active: true, strength: 0.9 },
  { id: "e-robeng-linear", source: "team-robotics", target: "t-linear",     label: "uses", active: true, strength: 0.9 },
  { id: "e-robeng-gh",     source: "team-robotics", target: "t-github",     label: "uses", active: true, strength: 0.9 },
  { id: "e-design-figma",  source: "team-design",   target: "t-figma",      label: "uses", active: true, strength: 1.0 },
  { id: "e-design-loom",   source: "team-design",   target: "t-loom",       label: "uses", active: true, strength: 0.8 },
  { id: "e-product-mix",   source: "team-product",  target: "t-mixpanel",   label: "uses", active: true, strength: 1.0 },
  { id: "e-product-linear",source: "team-product",  target: "t-linear",     label: "uses", active: true, strength: 0.9 },
  { id: "e-product-dbt",   source: "team-product",  target: "t-dbt",        label: "uses", active: true, strength: 0.8 },
  { id: "e-sales-hs",      source: "team-sales",    target: "t-hubspot",    label: "uses", active: true, strength: 1.0 },
  { id: "e-sales-gong",    source: "team-sales",    target: "t-gong",       label: "uses", active: true, strength: 1.0 },
  { id: "e-sales-apollo",  source: "team-sales",    target: "t-apollo",     label: "uses", active: true, strength: 0.9 },
  { id: "e-mktg-webflow",  source: "team-marketing",target: "t-webflow",    label: "uses", active: true, strength: 1.0 },
  { id: "e-mktg-sendgrid", source: "team-marketing",target: "t-sendgrid",   label: "uses", active: true, strength: 0.9 },
  { id: "e-mktg-hs",       source: "team-marketing",target: "t-hubspot",    label: "uses", active: true, strength: 0.85 },
  { id: "e-cs-intercom",   source: "team-cs",       target: "t-intercom",   label: "uses", active: true, strength: 1.0 },
  { id: "e-cs-loom",       source: "team-cs",       target: "t-loom",       label: "uses", active: true, strength: 0.75 },
  { id: "e-fin-stripe",    source: "team-finance",  target: "t-stripe",     label: "uses", active: true, strength: 1.0 },
  { id: "e-fin-brex",      source: "team-finance",  target: "t-brex",       label: "uses", active: true, strength: 1.0 },
  { id: "e-fin-ns",        source: "team-finance",  target: "t-netsuite",   label: "uses", active: true, strength: 1.0 },
  { id: "e-hr-rip",        source: "team-hr",       target: "t-rippling",   label: "uses", active: true, strength: 1.0 },
  { id: "e-hr-gh",         source: "team-hr",       target: "t-greenhouse", label: "uses", active: true, strength: 1.0 },
  { id: "e-sec-okta",      source: "team-security", target: "t-okta",       label: "manages", active: true, strength: 1.0 },
  { id: "e-sec-1p",        source: "team-security", target: "t-1password",  label: "manages", active: true, strength: 1.0 },
  { id: "e-sec-aws",       source: "team-security", target: "t-aws",        label: "audits", active: true, strength: 0.8 },

  // CEO → direct reports
  { id: "e-sarah-tyler",   source: "p-sarah",   target: "p-tyler",       label: "→", active: true, strength: 0.8 },
  { id: "e-sarah-priya",   source: "p-sarah",   target: "p-priya",       label: "→", active: true, strength: 0.8 },
  { id: "e-sarah-alex",    source: "p-sarah",   target: "p-alex",        label: "→", active: true, strength: 0.8 },
  { id: "e-sarah-nina",    source: "p-sarah",   target: "p-nina",        label: "→", active: true, strength: 0.8 },
  { id: "e-sarah-mara",    source: "p-sarah",   target: "p-mara",        label: "→", active: true, strength: 0.8 },
  { id: "e-tyler-leon",    source: "p-tyler",   target: "p-leon",        label: "→", active: true, strength: 0.8 },
  { id: "e-tyler-dana",    source: "p-tyler",   target: "p-dana",        label: "→", active: true, strength: 0.8 },
  { id: "e-tyler-rachel",  source: "p-tyler",   target: "p-rachel",      label: "→", active: true, strength: 0.8 },
  { id: "e-priya-james",   source: "p-priya",   target: "p-james",       label: "→", active: true, strength: 0.8 },
  { id: "e-nina-sam",      source: "p-nina",    target: "p-sam",         label: "→", active: true, strength: 0.8 },

  // ── Universal tools (company-wide) ─────────────────────────────────────────
  // Slack — 198 users
  { id: "e-sweng-slack",   source: "team-sw-eng",   target: "t-slack", label: "uses", active: true, strength: 0.85 },
  { id: "e-robeng-slack",  source: "team-robotics",  target: "t-slack", label: "uses", active: true, strength: 0.85 },
  { id: "e-design-slack",  source: "team-design",    target: "t-slack", label: "uses", active: true, strength: 0.85 },
  { id: "e-product-slack", source: "team-product",   target: "t-slack", label: "uses", active: true, strength: 0.85 },
  { id: "e-sales-slack",   source: "team-sales",     target: "t-slack", label: "uses", active: true, strength: 0.85 },
  { id: "e-mktg-slack",    source: "team-marketing", target: "t-slack", label: "uses", active: true, strength: 0.80 },
  { id: "e-cs-slack",      source: "team-cs",        target: "t-slack", label: "uses", active: true, strength: 0.85 },
  { id: "e-fin-slack",     source: "team-finance",   target: "t-slack", label: "uses", active: true, strength: 0.80 },
  { id: "e-hr-slack",      source: "team-hr",        target: "t-slack", label: "uses", active: true, strength: 0.80 },
  { id: "e-sec-slack",     source: "team-security",  target: "t-slack", label: "uses", active: true, strength: 0.80 },

  // Notion — 187 users
  { id: "e-sweng-notion",   source: "team-sw-eng",   target: "t-notion", label: "uses", active: true, strength: 0.80 },
  { id: "e-robeng-notion",  source: "team-robotics",  target: "t-notion", label: "uses", active: true, strength: 0.75 },
  { id: "e-design-notion",  source: "team-design",    target: "t-notion", label: "uses", active: true, strength: 0.80 },
  { id: "e-product-notion", source: "team-product",   target: "t-notion", label: "uses", active: true, strength: 0.85 },
  { id: "e-sales-notion",   source: "team-sales",     target: "t-notion", label: "uses", active: true, strength: 0.80 },
  { id: "e-mktg-notion",    source: "team-marketing", target: "t-notion", label: "uses", active: true, strength: 0.75 },
  { id: "e-cs-notion",      source: "team-cs",        target: "t-notion", label: "uses", active: true, strength: 0.80 },
  { id: "e-fin-notion",     source: "team-finance",   target: "t-notion", label: "uses", active: true, strength: 0.75 },
  { id: "e-hr-notion",      source: "team-hr",        target: "t-notion", label: "uses", active: true, strength: 0.80 },
  { id: "e-sec-notion",     source: "team-security",  target: "t-notion", label: "uses", active: true, strength: 0.70 },

  // Zoom — 194 users
  { id: "e-sweng-zoom",   source: "team-sw-eng",   target: "t-zoom", label: "uses", active: true, strength: 0.80 },
  { id: "e-robeng-zoom",  source: "team-robotics",  target: "t-zoom", label: "uses", active: true, strength: 0.80 },
  { id: "e-design-zoom",  source: "team-design",    target: "t-zoom", label: "uses", active: true, strength: 0.80 },
  { id: "e-product-zoom", source: "team-product",   target: "t-zoom", label: "uses", active: true, strength: 0.80 },
  { id: "e-sales-zoom",   source: "team-sales",     target: "t-zoom", label: "uses", active: true, strength: 0.85 },
  { id: "e-mktg-zoom",    source: "team-marketing", target: "t-zoom", label: "uses", active: true, strength: 0.75 },
  { id: "e-cs-zoom",      source: "team-cs",        target: "t-zoom", label: "uses", active: true, strength: 0.80 },
  { id: "e-fin-zoom",     source: "team-finance",   target: "t-zoom", label: "uses", active: true, strength: 0.75 },
  { id: "e-hr-zoom",      source: "team-hr",        target: "t-zoom", label: "uses", active: true, strength: 0.75 },
  { id: "e-sec-zoom",     source: "team-security",  target: "t-zoom", label: "uses", active: true, strength: 0.70 },

  // Loom — async video, broad usage
  { id: "e-sweng-loom",   source: "team-sw-eng",   target: "t-loom", label: "uses", active: true, strength: 0.70 },
  { id: "e-product-loom", source: "team-product",   target: "t-loom", label: "uses", active: true, strength: 0.75 },
  { id: "e-sales-loom",   source: "team-sales",     target: "t-loom", label: "uses", active: true, strength: 0.70 },
  { id: "e-mktg-loom",    source: "team-marketing", target: "t-loom", label: "uses", active: true, strength: 0.70 },
  { id: "e-hr-loom",      source: "team-hr",        target: "t-loom", label: "uses", active: true, strength: 0.65 },

  // Okta / 1Password — SSO and security for everyone
  { id: "e-sweng-okta",   source: "team-sw-eng",   target: "t-okta",    label: "uses", active: true, strength: 0.75 },
  { id: "e-robeng-okta",  source: "team-robotics",  target: "t-okta",    label: "uses", active: true, strength: 0.70 },
  { id: "e-design-okta",  source: "team-design",    target: "t-okta",    label: "uses", active: true, strength: 0.70 },
  { id: "e-product-okta", source: "team-product",   target: "t-okta",    label: "uses", active: true, strength: 0.70 },
  { id: "e-sales-okta",   source: "team-sales",     target: "t-okta",    label: "uses", active: true, strength: 0.70 },
  { id: "e-hr-okta",      source: "team-hr",        target: "t-okta",    label: "uses", active: true, strength: 0.70 },

  // Team-specific additions that were missing
  { id: "e-sweng-aws",    source: "team-sw-eng",   target: "t-aws",     label: "uses", active: true, strength: 0.90 },
  { id: "e-robeng-dd",    source: "team-robotics",  target: "t-datadog", label: "uses", active: true, strength: 0.75 },
  { id: "e-cs-hubspot",   source: "team-cs",        target: "t-hubspot", label: "uses", active: true, strength: 0.80 },
  { id: "e-mktg-apollo",  source: "team-marketing", target: "t-apollo",  label: "uses", active: true, strength: 0.65 },

  // Person → Team ("leads")
  { id: "e-priya-sweng",   source: "p-priya",   target: "team-sw-eng",   label: "leads", active: true, strength: 1.0 },
  { id: "e-james-rob",     source: "p-james",   target: "team-robotics", label: "leads", active: true, strength: 1.0 },
  { id: "e-james-sec",     source: "p-james",   target: "team-security", label: "leads", active: true, strength: 1.0 },
  { id: "e-mara-design",   source: "p-mara",    target: "team-design",   label: "leads", active: true, strength: 1.0 },
  { id: "e-alex-product",  source: "p-alex",    target: "team-product",  label: "leads", active: true, strength: 1.0 },
  { id: "e-nina-sales",    source: "p-nina",    target: "team-sales",    label: "leads", active: true, strength: 1.0 },
  { id: "e-sam-mktg",      source: "p-sam",     target: "team-marketing",label: "leads", active: true, strength: 1.0 },
  { id: "e-rachel-cs",     source: "p-rachel",  target: "team-cs",       label: "leads", active: true, strength: 1.0 },
  { id: "e-leon-fin",      source: "p-leon",    target: "team-finance",  label: "leads", active: true, strength: 1.0 },
  { id: "e-dana-hr",       source: "p-dana",    target: "team-hr",       label: "leads", active: true, strength: 1.0 },
  { id: "e-tyler-ops",     source: "p-tyler",   target: "team-ops",      label: "leads", active: true, strength: 1.0 },

  // Workflow → Tool ("uses")
  { id: "e-wdeploy-gh",    source: "w-deploy",       target: "t-github",     label: "triggers",  active: true, strength: 1.0 },
  { id: "e-wdeploy-aws",   source: "w-deploy",       target: "t-aws",        label: "deploys to",active: true, strength: 1.0 },
  { id: "e-wdeploy-dd",    source: "w-deploy",       target: "t-datadog",    label: "monitors",  active: true, strength: 0.9 },
  { id: "e-winc-dd",       source: "w-incident",     target: "t-datadog",    label: "triggers",  active: true, strength: 1.0 },
  { id: "e-winc-sentry",   source: "w-incident",     target: "t-sentry",     label: "triggers",  active: true, strength: 0.9 },
  { id: "e-winc-slack",    source: "w-incident",     target: "t-slack",      label: "notifies",  active: true, strength: 0.9 },
  { id: "e-winc-linear",   source: "w-incident",     target: "t-linear",     label: "creates issue",active: true,strength: 0.85 },
  { id: "e-whire-gh",      source: "w-hiring",       target: "t-greenhouse", label: "uses",      active: true, strength: 1.0 },
  { id: "e-whire-slack",   source: "w-hiring",       target: "t-slack",      label: "notifies",  active: true, strength: 0.8 },
  { id: "e-wonb-rip",      source: "w-onboarding",   target: "t-rippling",   label: "provisions",active: true, strength: 1.0 },
  { id: "e-wonb-okta",     source: "w-onboarding",   target: "t-okta",       label: "provisions",active: true, strength: 0.95 },
  { id: "e-wonb-notion",   source: "w-onboarding",   target: "t-notion",     label: "assigns wiki",active:true, strength: 0.8 },
  { id: "e-wdeal-hs",      source: "w-deal-desk",    target: "t-hubspot",    label: "uses",      active: true, strength: 1.0 },
  { id: "e-wdeal-gong",    source: "w-deal-desk",    target: "t-gong",       label: "reviews",   active: true, strength: 0.9 },
  { id: "e-wcob-ic",       source: "w-cust-onboard", target: "t-intercom",   label: "uses",      active: true, strength: 1.0 },
  { id: "e-wcob-loom",     source: "w-cust-onboard", target: "t-loom",       label: "videos",    active: true, strength: 0.85 },
  { id: "e-wsprint-linear",source: "w-sprint",       target: "t-linear",     label: "manages",   active: true, strength: 1.0 },
  { id: "e-wsprint-gh",    source: "w-sprint",       target: "t-github",     label: "reviews PRs",active:true, strength: 0.9 },
  { id: "e-wbill-stripe",  source: "w-billing",      target: "t-stripe",     label: "pulls from",active: true, strength: 1.0 },
  { id: "e-wbill-ns",      source: "w-billing",      target: "t-netsuite",   label: "reconciles",active: true, strength: 0.95 },

  // Project → Team
  { id: "e-argus-sweng",   source: "proj-argus",     target: "team-sw-eng",   label: "owned by", active: true, strength: 0.9 },
  { id: "e-atlas-rob",     source: "proj-atlas",     target: "team-robotics", label: "owned by", active: true, strength: 0.9 },
  { id: "e-ds-design",     source: "proj-designsys", target: "team-design",   label: "owned by", active: true, strength: 0.9 },
  { id: "e-growth-sales",  source: "proj-growth",    target: "team-sales",    label: "owned by", active: true, strength: 0.9 },
  { id: "e-portal-prod",   source: "proj-portal",    target: "team-product",  label: "owned by", active: true, strength: 0.9 },
  { id: "e-soc2-sec",      source: "proj-soc2",      target: "team-security", label: "owned by", active: true, strength: 0.9 },

  // Document → Tool / Team
  { id: "e-roadmap-product",  source: "d-roadmap",    target: "team-product",  label: "owned by",  active: true, strength: 0.8 },
  { id: "e-runbook-sweng",    source: "d-runbook",    target: "team-sw-eng",   label: "maintained by", active: true, strength: 0.8 },
  { id: "e-arch-sweng",       source: "d-arch",       target: "team-sw-eng",   label: "maintained by", active: true, strength: 0.8 },
  { id: "e-handbook-hr",      source: "d-handbook",   target: "team-hr",       label: "owned by",  active: true, strength: 0.8 },
  { id: "e-salesdeck-sales",  source: "d-sales-deck", target: "team-sales",    label: "owned by",  active: true, strength: 0.8 },
  { id: "e-okr-ops",          source: "d-okr",        target: "team-ops",      label: "owned by",  active: true, strength: 0.8 },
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

  const meta = node.metadata as Record<string, unknown>;

  const detail = {
    ...node,
    owner: meta?.["owner"] || meta?.["lead"] || "Unassigned",
    users: connectedNodes.slice(0, 8),
    recentActivity: [
      "Updated 2 hours ago",
      `${connectedNodeIds.length} connected resources`,
      `Last accessed by ${meta?.["owner"] || meta?.["lead"] || "a team member"}`,
    ],
    relatedModules: ["Getting Started", "Advanced Configuration"],
    connectedNodes,
    launchUrl: `https://${node.label.toLowerCase().replace(/\s+/g, "")}.com`,
    description: `${node.label} is a core ${node.type} in the Ardent Robotics stack, connected to ${connectedNodeIds.length} other nodes across the organization.`,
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
      whyForYouBadge: "Gap: no incident management",
      tags: ["incident-management", "devops"],
    },
    {
      id: "s2",
      slug: "chorus",
      name: "Chorus.ai",
      tagline: "Gong + HubSpot but no revenue intelligence layer",
      category: "Sales",
      pricingBand: "$100/user/mo",
      integrationCount: 60,
      trialAvailable: true,
      aiNative: true,
      soc2: true,
      rating: 4.4,
      reviewCount: 1540,
      whyForYouBadge: "Gap: no revenue intelligence",
      tags: ["sales", "ai-native"],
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
      whyForYouBadge: "Gap: no internal tooling layer",
      tags: ["internal-tools", "devops"],
    },
  ]);
});

export default router;
