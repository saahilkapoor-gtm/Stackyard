import { useState } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, Box, Check, Star, Zap, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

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
            <div>
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2 px-2">Categories</p>
              {isLoadingCategories ? (
                <div className="space-y-1">
                  {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full rounded-lg" />)}
                </div>
              ) : (
                <div className="space-y-0.5">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      !selectedCategory
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    All
                  </button>
                  {categories?.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex justify-between items-center ${
                        selectedCategory === cat.id
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className="text-[10px] font-mono opacity-40">{cat.count}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider mb-2 px-2">Filter</p>
              <div className="space-y-0.5">
                {[
                  { id: "trialAvailable", label: "Free Trial", icon: Zap },
                  { id: "aiNative", label: "AI-Native", icon: Zap },
                  { id: "soc2", label: "SOC2 Certified", icon: Shield },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => toggleFilter(f.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                      filters.includes(f.id)
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      filters.includes(f.id) ? "bg-primary border-primary" : "border-border/80"
                    }`}>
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
              <h1 className="text-base font-semibold text-foreground">Marketplace</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                {products?.length ?? "—"} tools{selectedCategory ? ` in ${categories?.find(c => c.id === selectedCategory)?.name}` : ""}
              </p>
            </div>
            <div className="relative w-56">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                placeholder="Search..."
                className="pl-9 h-8 bg-muted/40 border-border/60 text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Active filters */}
          {filters.length > 0 && (
            <div className="flex items-center gap-1.5 mt-3">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => toggleFilter(f)}
                  className="flex items-center gap-1 text-[11px] text-primary bg-primary/8 border border-primary/20 rounded-full px-2.5 py-0.5 hover:bg-primary/15 transition-colors"
                >
                  {f} <span className="opacity-60">×</span>
                </button>
              ))}
              <button
                onClick={() => setFilters([])}
                className="text-[11px] text-muted-foreground hover:text-foreground transition-colors ml-1"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        <ScrollArea className="flex-1">
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 pb-24">
            {isLoadingProducts
              ? Array.from({ length: 9 }).map((_, i) => (
                  <div key={i} className="bg-card border border-border rounded-xl p-5 h-[160px]">
                    <div className="flex items-center gap-3 mb-4">
                      <Skeleton className="w-8 h-8 rounded-lg" />
                      <div><Skeleton className="h-4 w-24 mb-1" /><Skeleton className="h-3 w-14" /></div>
                    </div>
                    <Skeleton className="h-3 w-full mb-1.5" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                ))
              : products?.length === 0
              ? (
                <div className="col-span-full py-24 text-center">
                  <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                    <Search className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">No tools found.</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setSearch(""); setFilters([]); setSelectedCategory(null); }}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    Clear filters
                  </Button>
                </div>
              )
              : products?.map((product, i) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.2) }}
                  >
                    <Link href={`/product/${product.slug}`}>
                      <div className="group bg-card hover:bg-card/80 border border-border rounded-xl cursor-pointer transition-colors h-full flex flex-col">
                        <div className="p-5 flex-1 flex flex-col gap-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                                {product.logoUrl
                                  ? <img src={product.logoUrl} alt={product.name} className="w-5 h-5 object-contain" />
                                  : <Box className="w-4 h-4 text-muted-foreground" />
                                }
                              </div>
                              <div>
                                <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors leading-tight">{product.name}</h3>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-wide font-mono mt-0.5">{product.category}</p>
                              </div>
                            </div>
                            {product.aiNative && (
                              <span className="text-[10px] text-muted-foreground bg-muted/60 border border-border/60 px-1.5 py-0.5 rounded font-mono shrink-0">
                                AI
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-muted-foreground leading-relaxed flex-1 line-clamp-2">{product.tagline}</p>

                          <div className="flex items-center justify-between pt-3 border-t border-border/60">
                            <span className="text-[11px] font-mono text-muted-foreground">{product.pricingBand}</span>
                            <div className="flex items-center gap-1">
                              {product.soc2 && (
                                <Shield className="w-3 h-3 text-muted-foreground/60" />
                              )}
                              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                              <span className="text-[11px] font-mono text-muted-foreground">{product.rating.toFixed(1)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
          </div>
        </ScrollArea>
      </div>
    </motion.div>
  );
}
