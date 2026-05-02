import { Router } from "express";
import type { Request, Response } from "express";

const router = Router();

interface McpConnection {
  id: string;
  name: string;
  description: string;
  category: string;
  connected: boolean;
  logoUrl: string;
  docsCount: number;
  lastSynced: string | null;
}

// In-memory store — pre-seeded with the tools already in Ardent Robotics' stack
const CONNECTIONS: McpConnection[] = [
  {
    id: "notion",
    name: "Notion",
    description: "Search docs, wikis, runbooks, and project pages across Ardent Robotics",
    category: "Knowledge",
    connected: true,
    logoUrl: "https://logo.clearbit.com/notion.so",
    docsCount: 1843,
    lastSynced: "2 min ago",
  },
  {
    id: "slack",
    name: "Slack",
    description: "Search messages, threads, and channel history",
    category: "Communication",
    connected: true,
    logoUrl: "https://logo.clearbit.com/slack.com",
    docsCount: 284200,
    lastSynced: "live",
  },
  {
    id: "linear",
    name: "Linear",
    description: "Search issues, projects, cycles, and engineering work",
    category: "Engineering",
    connected: true,
    logoUrl: "https://logo.clearbit.com/linear.app",
    docsCount: 6420,
    lastSynced: "5 min ago",
  },
  {
    id: "github",
    name: "GitHub",
    description: "Search repos, PRs, issues, and code in Ardent Robotics org",
    category: "Engineering",
    connected: true,
    logoUrl: "https://logo.clearbit.com/github.com",
    docsCount: 38700,
    lastSynced: "1 min ago",
  },
  {
    id: "google-drive",
    name: "Google Drive",
    description: "Search Docs, Sheets, and Slides shared across the company",
    category: "Knowledge",
    connected: false,
    logoUrl: "https://logo.clearbit.com/drive.google.com",
    docsCount: 0,
    lastSynced: null,
  },
  {
    id: "hubspot",
    name: "HubSpot",
    description: "Search contacts, companies, deals, and call recordings",
    category: "CRM",
    connected: true,
    logoUrl: "https://logo.clearbit.com/hubspot.com",
    docsCount: 12400,
    lastSynced: "8 min ago",
  },
  {
    id: "gong",
    name: "Gong",
    description: "Search sales call recordings and AI-generated summaries",
    category: "Sales",
    connected: false,
    logoUrl: "https://logo.clearbit.com/gong.io",
    docsCount: 0,
    lastSynced: null,
  },
  {
    id: "confluence",
    name: "Confluence",
    description: "Search engineering wikis and architecture decision records",
    category: "Knowledge",
    connected: false,
    logoUrl: "https://logo.clearbit.com/confluence.atlassian.com",
    docsCount: 0,
    lastSynced: null,
  },
  {
    id: "intercom",
    name: "Intercom",
    description: "Search support tickets and customer conversations",
    category: "Support",
    connected: true,
    logoUrl: "https://logo.clearbit.com/intercom.com",
    docsCount: 9300,
    lastSynced: "3 min ago",
  },
  {
    id: "loom",
    name: "Loom",
    description: "Search video transcripts, walkthroughs, and async updates",
    category: "Knowledge",
    connected: false,
    logoUrl: "https://logo.clearbit.com/loom.com",
    docsCount: 0,
    lastSynced: null,
  },
  {
    id: "figma",
    name: "Figma",
    description: "Find design files, components, and spec pages",
    category: "Design",
    connected: false,
    logoUrl: "https://logo.clearbit.com/figma.com",
    docsCount: 0,
    lastSynced: null,
  },
  {
    id: "greenhouse",
    name: "Greenhouse",
    description: "Search job postings, candidates, and hiring notes",
    category: "HR",
    connected: false,
    logoUrl: "https://logo.clearbit.com/greenhouse.io",
    docsCount: 0,
    lastSynced: null,
  },
];

// Source labels used in chat responses — only connected sources
function getConnectedSourceNames(): string[] {
  return CONNECTIONS.filter((c) => c.connected).map((c) => c.name);
}

router.get("/mcp/connections", (_req: Request, res: Response) => {
  res.json(CONNECTIONS);
});

router.post("/mcp/connect", (req: Request, res: Response) => {
  const { sourceId, connected } = req.body as { sourceId: string; connected: boolean };
  const conn = CONNECTIONS.find((c) => c.id === sourceId);
  if (!conn) {
    res.status(404).json({ error: "Connection not found" });
    return;
  }
  conn.connected = connected;
  if (connected) {
    // Simulate doc counts and sync times for newly connected sources
    const defaults: Record<string, number> = {
      "google-drive": 4200,
      gong: 3100,
      confluence: 890,
      loom: 420,
      figma: 1100,
      greenhouse: 2300,
    };
    conn.docsCount = defaults[sourceId] ?? 500;
    conn.lastSynced = "just now";
  } else {
    conn.docsCount = 0;
    conn.lastSynced = null;
  }
  res.json(conn);
});

export { getConnectedSourceNames };
export default router;
