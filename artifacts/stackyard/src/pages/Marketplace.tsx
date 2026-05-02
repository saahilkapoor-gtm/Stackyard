import { useState, useRef } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import type { Product } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Search, Box, Check, Star, Zap, Shield,
  Users, Code2, BarChart3, Building2, DollarSign,
  Layers, Palette, ChevronRight, ArrowRight
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const CATEGORY_META: Record<string, { icon: React.ElementType; color: string; bg: string; description: string }> = {
  CRM:          { icon: Users,       color: "text-blue-400",   bg: "bg-blue-400/10",   description: "Customer relationships, pipelines, and sales workflows" },
  DevOps:       { icon: Code2,       color: "text-violet-400", bg: "bg-violet-400/10", description: "Engineering, CI/CD, monitoring, and incident response" },
  Analytics:    { icon: BarChart3,   color: "text-amber-400",  bg: "bg-amber-400/10",  description: "Data pipelines, product analytics, and reporting" },
  HR:           { icon: Building2,   color: "text-emerald-400",bg: "bg-emerald-400/10",description: "People operations, payroll, and benefits" },
  Finance:      { icon: DollarSign,  color: "text-green-400",  bg: "bg-green-400/10",  description: "Payments, billing, and financial infrastructure" },
  Productivity: { icon: Layers,      color: "text-cyan-400",   bg: "bg-cyan-400/10",   description: "Docs, wikis, and async collaboration" },
  Design:       { icon: Palette,     color: "text-pink-400",   bg: "bg-pink-400/10",   description: "Design, prototyping, and creative assets" },
};

function ProductCard({ product, compact }: { product: Product; compact?: boolean }) {
  return (
    <Link href={`/product/${product.slug}`}>
      <div className={cn(
        "group bg-card hover:bg-card/80 border border-border rounded-xl cursor-pointer transition-all hover:border-border/80 hover:shadow-sm h-full flex flex-col",
        compact && "min-w-[220px]"
      )}>
        <div className="p-4 flex-1 flex flex-col gap-2.5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                {product.logoUrl
                  ? <img src={product.logoUrl} alt={product.name} className="w-5 h-5 object-contain" />
                  : <Box className="w-4 h-4 text-muted-foreground" />
                }
              </div>
              <div>
                <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors leading-tight">
                  {product.name}
                </h3>
                {!compact && (
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-mono mt-0.5">
                    {product.category}
                  </p>
                )}
              </div>
            </div>
            {product.aiNative && (
              <span className="text-[9px] text-muted-foreground bg-muted/60 border border-border/60 px-1.5 py-0.5 rounded font-mono shrink-0">
                AI
              </span>
            )}
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed flex-1 line-clamp-2">
            {product.tagline}
          </p>

          <div className="flex items-center justify-between pt-2.5 border-t border-border/60">
            <span className="text-[11px] font-mono text-muted-foreground">{product.pricingBand}</span>
            <div className="flex items-center gap-1">
              {product.soc2 && <Shield className="w-3 h-3 text-muted-foreground/50" />}
              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
              <span className="text-[11px] font-mono text-muted-foreground">{product.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

function CategorySection({
  name, products, onSelect,
}: {
  name: string;
  products: Product[];
  onSelect: (id: string) => void;
}) {
  const meta = CATEGORY_META[name];
  const Icon = meta?.icon ?? Box;
  const scrollRef = useRef<HTMLDivElement>(null);

  if (products.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-10"
    >
      {/* Section header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center", meta?.bg ?? "bg-muted/40")}>
            <Icon className={cn("w-4 h-4", meta?.color ?? "text-muted-foreground")} />
          </div>
          <div>
            <h2 className="font-bold text-foreground text-sm">{name}</h2>
            <p className="text-[10px] text-muted-foreground mt-px">{meta?.description}</p>
          </div>
        </div>
        <button
          onClick={() => onSelect(name.toLowerCase())}
          className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
        >
          See all {products.length}
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Horizontal scroll row */}
      <div
        ref={scrollRef}
        className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-hide"
        style={{ scrollbarWidth: "none" }}
      >
        {products.map((product) => (
          <div key={product.id} className="shrink-0 w-56">
            <ProductCard product={product} compact />
          </div>
        ))}

        {/* "See more" tile */}
        <button
          onClick={() => onSelect(name.toLowerCase())}
          className="shrink-0 w-40 flex flex-col items-center justify-center gap-2 border border-dashed border-border/50 rounded-xl text-muted-foreground hover:text-foreground hover:border-border transition-all group"
        >
          <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
          <span className="text-xs font-medium">All {name}</span>
        </button>
      </div>
    </motion.section>
  );
}

export default function Marketplace() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filters, setFilters] = useState<string[]>([]);

  const { data: categories, isLoading: isLoadingCategories } = useListCategories();
  const { data: products, isLoading: isLoadingProducts } = useListProducts({
    search: search || undefined,
    category: selectedCategory || undefined,
    filter: filters.length > 0 ? filters.join(",") : undefined,
  });

  const toggleFilter = (filter: string) => {
    setFilters((prev) =>
      prev.includes(filter) ? prev.filter((f) => f !== filter) : [...prev, filter]
    );
  };

  const isFiltered = !!selectedCategory || !!search || filters.length > 0;

  // Group products by category for the sectioned view
  const grouped = (products ?? []).reduce<Record<string, Product[]>>((acc, p) => {
    if (!acc[p.category]) acc[p.category] = [];
    acc[p.category].push(p);
    return acc;
  }, {});

  // Preserve a consistent category order
  const categoryOrder = ["CRM", "DevOps", "Analytics", "Productivity", "HR", "Finance", "Design"];
  const sortedGroups = categoryOrder
    .filter((c) => grouped[c] && grouped[c].length > 0)
    .concat(Object.keys(grouped).filter((c) => !categoryOrder.includes(c)));

  const handleCategorySelect = (catId: string) => {
    const matched = categories?.find(
      (c) => c.id.toLowerCase() === catId.toLowerCase() || c.name.toLowerCase() === catId.toLowerCase()
    );
    setSelectedCategory(matched?.id ?? catId);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex h-full"
    >
      {/* Left sidebar */}
      <div className="w-52 border-r border-border bg-card/20 flex-col hidden lg:flex shrink-0">
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-6">

            {/* Browse by section */}
            <div>
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2 px-2">Browse by</p>
              {isLoadingCategories ? (
                <div className="space-y-1">
                  {Array.from({ length: 7 }).map((_, i) => <Skeleton key={i} className="h-8 w-full rounded-lg" />)}
                </div>
              ) : (
                <div className="space-y-0.5">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={cn(
                      "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2",
                      !selectedCategory
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <Box className="w-3.5 h-3.5 shrink-0" />
                    All tools
                  </button>
                  {categories?.map((cat) => {
                    const meta = CATEGORY_META[cat.name];
                    const Icon = meta?.icon ?? Box;
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2",
                          active
                            ? "bg-primary/10 text-primary font-medium"
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                        )}
                      >
                        <Icon className={cn("w-3.5 h-3.5 shrink-0", active ? "text-primary" : (meta?.color ?? "text-muted-foreground"))} />
                        <span className="flex-1">{cat.name}</span>
                        <span className="text-[10px] font-mono opacity-40">{cat.count}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Filters */}
            <div>
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2 px-2">Filter</p>
              <div className="space-y-0.5">
                {[
                  { id: "trialAvailable", label: "Free Trial",    icon: Zap    },
                  { id: "aiNative",       label: "AI-Native",     icon: Zap    },
                  { id: "soc2",           label: "SOC2 Certified",icon: Shield },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => toggleFilter(f.id)}
                    className={cn(
                      "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors",
                      filters.includes(f.id)
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <div className={cn(
                      "w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors",
                      filters.includes(f.id) ? "bg-primary border-primary" : "border-border/80"
                    )}>
                      {filters.includes(f.id) && <Check className="w-2 h-2 text-white" />}
                    </div>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky header */}
        <div className="px-6 py-4 border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-10">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-base font-semibold text-foreground">
                {selectedCategory
                  ? (categories?.find(c => c.id === selectedCategory)?.name ?? "Category")
                  : "Marketplace"}
              </h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isFiltered
                  ? `${products?.length ?? "—"} tool${(products?.length ?? 0) !== 1 ? "s" : ""} found`
                  : `${products?.length ?? "—"} tools across ${sortedGroups.length} categories`}
              </p>
            </div>
            <div className="relative w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Search tools..."
                className="pl-9 h-8 bg-muted/40 border-border/60 text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Active filters row */}
          {(filters.length > 0 || selectedCategory) && (
            <div className="flex items-center gap-1.5 mt-3 flex-wrap">
              {selectedCategory && (
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="flex items-center gap-1 text-[11px] text-primary bg-primary/8 border border-primary/20 rounded-full px-2.5 py-0.5 hover:bg-primary/15 transition-colors"
                >
                  {categories?.find(c => c.id === selectedCategory)?.name}
                  <span className="opacity-60">×</span>
                </button>
              )}
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => toggleFilter(f)}
                  className="flex items-center gap-1 text-[11px] text-primary bg-primary/8 border border-primary/20 rounded-full px-2.5 py-0.5 hover:bg-primary/15 transition-colors"
                >
                  {f === "trialAvailable" ? "Free Trial" : f === "aiNative" ? "AI-Native" : "SOC2"}
                  <span className="opacity-60">×</span>
                </button>
              ))}
              <button
                onClick={() => { setFilters([]); setSelectedCategory(null); setSearch(""); }}
                className="text-[11px] text-muted-foreground hover:text-foreground transition-colors ml-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        <ScrollArea className="flex-1">
          <div className="px-6 pt-6 pb-24">
            {isLoadingProducts ? (
              /* Loading skeleton */
              <div className="space-y-10">
                {[1, 2, 3].map((s) => (
                  <div key={s}>
                    <div className="flex items-center gap-3 mb-4">
                      <Skeleton className="w-8 h-8 rounded-xl" />
                      <div><Skeleton className="h-4 w-28 mb-1" /><Skeleton className="h-3 w-44" /></div>
                    </div>
                    <div className="flex gap-3">
                      {[1,2,3,4].map((i) => <Skeleton key={i} className="w-56 h-36 rounded-xl shrink-0" />)}
                    </div>
                  </div>
                ))}
              </div>
            ) : (products?.length ?? 0) === 0 ? (
              <div className="py-24 text-center">
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <Search className="w-4 h-4 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground mb-3">No tools found.</p>
                <Button
                  variant="ghost" size="sm"
                  onClick={() => { setSearch(""); setFilters([]); setSelectedCategory(null); }}
                  className="text-sm text-muted-foreground hover:text-foreground"
                >
                  Clear filters
                </Button>
              </div>
            ) : isFiltered ? (
              /* Filtered: flat grid */
              <>
                {selectedCategory && !search && (
                  <div className="mb-6 pb-5 border-b border-border/40">
                    {(() => {
                      const cat = categories?.find(c => c.id === selectedCategory);
                      const meta = CATEGORY_META[cat?.name ?? ""];
                      const Icon = meta?.icon ?? Box;
                      return cat ? (
                        <div className="flex items-center gap-3">
                          <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center", meta?.bg ?? "bg-muted/40")}>
                            <Icon className={cn("w-5 h-5", meta?.color ?? "text-muted-foreground")} />
                          </div>
                          <div>
                            <h2 className="font-bold text-foreground">{cat.name}</h2>
                            <p className="text-xs text-muted-foreground">{meta?.description}</p>
                          </div>
                        </div>
                      ) : null;
                    })()}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                  {products?.map((product, i) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(i * 0.03, 0.2) }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </div>
              </>
            ) : (
              /* Browse all: category sections */
              <>
                {/* Category overview pills */}
                <div className="flex flex-wrap gap-2 mb-8">
                  {sortedGroups.map((name) => {
                    const meta = CATEGORY_META[name];
                    const Icon = meta?.icon ?? Box;
                    return (
                      <button
                        key={name}
                        onClick={() => handleCategorySelect(name)}
                        className={cn(
                          "flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all",
                          "border-border/50 text-muted-foreground hover:text-foreground hover:border-border bg-card/40"
                        )}
                      >
                        <Icon className={cn("w-3 h-3", meta?.color)} />
                        {name}
                        <span className="text-[10px] opacity-50">{grouped[name].length}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Sections */}
                {sortedGroups.map((name) => (
                  <CategorySection
                    key={name}
                    name={name}
                    products={grouped[name]}
                    onSelect={handleCategorySelect}
                  />
                ))}
              </>
            )}
          </div>
        </ScrollArea>
      </div>
    </motion.div>
  );
}
