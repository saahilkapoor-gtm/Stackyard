import { useState, useEffect, useMemo } from "react";
import { useLocation } from "wouter";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Compass, LayoutGrid, Layers, Network, GraduationCap, Sparkles,
  Settings, Rocket, PlayCircle, Box, Users,
  Search, ArrowRight, GitBranch, User, Wrench, FileText, Folder,
} from "lucide-react";
import { useListProducts, useGetBrainGraph } from "@workspace/api-client-react";

const PAGES = [
  { label: "Home",           href: "/",           icon: Compass,       desc: "Discover & overview" },
  { label: "Marketplace",    href: "/marketplace", icon: LayoutGrid,    desc: "Browse all tools" },
  { label: "My Stack",       href: "/stack",       icon: Layers,        desc: "Your current software stack" },
  { label: "Company Brain",  href: "/brain",       icon: Network,       desc: "Knowledge graph & org chart" },
  { label: "Learning Hub",   href: "/learn",       icon: GraduationCap, desc: "Courses and modules" },
  { label: "Demos",          href: "/demos",       icon: PlayCircle,    desc: "Live product demonstrations" },
  { label: "Starter Stacks", href: "/bundles",     icon: Rocket,        desc: "Curated bundles for your team" },
  { label: "Ask Scout",      href: "/scout",       icon: Sparkles,      desc: "AI-powered stack advisor" },
  { label: "Settings",       href: "/settings",    icon: Settings,      desc: "Company profile & billing" },
];

const CATEGORY_COLORS: Record<string, string> = {
  CRM:          "#3b82f6",
  DevOps:       "#8b5cf6",
  Analytics:    "#f59e0b",
  HR:           "#10b981",
  Finance:      "#22c55e",
  Productivity: "#06b6d4",
  Design:       "#ec4899",
  Security:     "#f97316",
  Communication:"#7C5CFF",
};

const NODE_ICONS: Record<string, React.ElementType> = {
  tool:     Wrench,
  team:     Users,
  person:   User,
  workflow: GitBranch,
  document: FileText,
  project:  Folder,
};

const NODE_COLORS: Record<string, string> = {
  tool:     "#7C5CFF",
  team:     "#3b82f6",
  person:   "#10b981",
  workflow: "#f59e0b",
  document: "#ec4899",
  project:  "#06b6d4",
};

export function CommandMenu({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const [, setLocation] = useLocation();
  const [query, setQuery] = useState("");
  const { data: products } = useListProducts();
  const { data: graphData } = useGetBrainGraph();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [setOpen]);

  const run = (fn: () => void) => {
    setOpen(false);
    setQuery("");
    fn();
  };

  const filteredPages = useMemo(() => {
    if (!query) return PAGES;
    const q = query.toLowerCase();
    return PAGES.filter(
      (p) => p.label.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    const q = query.toLowerCase();
    return products
      .filter((p) =>
        !query ||
        p.name.toLowerCase().includes(q) ||
        (p.category ?? "").toLowerCase().includes(q) ||
        (p.oneLiner ?? "").toLowerCase().includes(q)
      )
      .slice(0, query ? 8 : 5);
  }, [products, query]);

  const filteredNodes = useMemo(() => {
    if (!graphData?.nodes || !query) return [];
    const q = query.toLowerCase();
    return graphData.nodes
      .filter(
        (n) =>
          (n.type === "tool" || n.type === "team" || n.type === "person") &&
          n.label.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [graphData, query]);

  return (
    <CommandDialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (!v) setQuery("");
      }}
    >
      <CommandInput
        placeholder="Search pages, products, brain nodes…"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>
          <div className="flex flex-col items-center gap-2 py-6 text-center">
            <Search className="w-8 h-8 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No results for "{query}"</p>
            <p className="text-xs text-muted-foreground/60">Try a product name, team, or page</p>
          </div>
        </CommandEmpty>

        {filteredPages.length > 0 && (
          <CommandGroup heading="Navigate">
            {filteredPages.map((page) => {
              const Icon = page.icon;
              return (
                <CommandItem
                  key={page.href}
                  value={`page-${page.label}`}
                  onSelect={() => run(() => setLocation(page.href))}
                  className="flex items-center gap-3 py-2"
                >
                  <div className="w-7 h-7 rounded-md bg-muted/60 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm font-medium">{page.label}</span>
                    <span className="text-xs text-muted-foreground truncate">{page.desc}</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-muted-foreground ml-auto shrink-0" />
                </CommandItem>
              );
            })}
          </CommandGroup>
        )}

        {filteredProducts.length > 0 && (
          <>
            {filteredPages.length > 0 && <CommandSeparator />}
            <CommandGroup heading="Marketplace">
              {filteredProducts.map((product) => {
                const catColor = CATEGORY_COLORS[product.category ?? ""] ?? "#7C5CFF";
                return (
                  <CommandItem
                    key={product.id}
                    value={`product-${product.name}`}
                    onSelect={() => run(() => setLocation(`/product/${product.slug}`))}
                    className="flex items-center gap-3 py-2"
                  >
                    <div
                      className="w-7 h-7 rounded-md flex items-center justify-center shrink-0 text-white font-bold text-xs"
                      style={{ backgroundColor: product.logoColor ?? catColor }}
                    >
                      {product.name.charAt(0)}
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-sm font-medium">{product.name}</span>
                      <span className="text-xs text-muted-foreground truncate">{product.oneLiner}</span>
                    </div>
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded font-medium shrink-0"
                      style={{ color: catColor, backgroundColor: `${catColor}20` }}
                    >
                      {product.category}
                    </span>
                  </CommandItem>
                );
              })}
              {!query && products && products.length > 5 && (
                <CommandItem
                  value="see-all-products"
                  onSelect={() => run(() => setLocation("/marketplace"))}
                  className="text-xs text-muted-foreground justify-center py-2"
                >
                  See all {products.length} products in Marketplace →
                </CommandItem>
              )}
            </CommandGroup>
          </>
        )}

        {filteredNodes.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Company Brain">
              {filteredNodes.map((node) => {
                const Icon = NODE_ICONS[node.type] ?? Box;
                const color = NODE_COLORS[node.type] ?? "#7C5CFF";
                const typeLabel = node.type.charAt(0).toUpperCase() + node.type.slice(1);
                return (
                  <CommandItem
                    key={node.id}
                    value={`brain-${node.label}`}
                    onSelect={() => run(() => setLocation("/brain"))}
                    className="flex items-center gap-3 py-2"
                  >
                    <div
                      className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${color}20` }}
                    >
                      <Icon className="w-3.5 h-3.5" style={{ color }} />
                    </div>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-sm font-medium">{node.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {node.group ? `${typeLabel} · ${node.group}` : typeLabel}
                      </span>
                    </div>
                    <Network className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </>
        )}

        {!query && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Quick actions">
              <CommandItem
                value="action-scout"
                onSelect={() => run(() => setLocation("/scout"))}
                className="flex items-center gap-3 py-2"
              >
                <div className="w-7 h-7 rounded-md bg-[#5EEAD4]/10 flex items-center justify-center shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-[#5EEAD4]" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Ask Scout something</span>
                  <span className="text-xs text-muted-foreground">AI-powered stack advisor</span>
                </div>
              </CommandItem>
              <CommandItem
                value="action-brain"
                onSelect={() => run(() => setLocation("/brain"))}
                className="flex items-center gap-3 py-2"
              >
                <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <Network className="w-3.5 h-3.5 text-primary" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Explore the Tool Graph</span>
                  <span className="text-xs text-muted-foreground">Your company's connected knowledge</span>
                </div>
              </CommandItem>
              <CommandItem
                value="action-demos"
                onSelect={() => run(() => setLocation("/demos"))}
                className="flex items-center gap-3 py-2"
              >
                <div className="w-7 h-7 rounded-md bg-emerald-500/10 flex items-center justify-center shrink-0">
                  <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">Browse live demos</span>
                  <span className="text-xs text-muted-foreground">Try products without talking to sales</span>
                </div>
              </CommandItem>
              <CommandItem
                value="action-bundles"
                onSelect={() => run(() => setLocation("/bundles"))}
                className="flex items-center gap-3 py-2"
              >
                <div className="w-7 h-7 rounded-md bg-amber-500/10 flex items-center justify-center shrink-0">
                  <Rocket className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">View Starter Stacks</span>
                  <span className="text-xs text-muted-foreground">Curated bundles for your company type</span>
                </div>
              </CommandItem>
            </CommandGroup>
          </>
        )}
      </CommandList>
    </CommandDialog>
  );
}
