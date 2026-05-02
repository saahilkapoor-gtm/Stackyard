import { useState } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, Box, Check, ChevronDown, Star, Zap, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
      {/* Filters Sidebar */}
      <div className="w-56 border-r border-border/60 bg-card/20 flex-col hidden lg:flex shrink-0">
        <ScrollArea className="flex-1">
          <div className="p-5 space-y-7">
            <div>
              <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3">Categories</h3>
              {isLoadingCategories ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-7 w-full rounded-lg" />)}
                </div>
              ) : (
                <div className="space-y-0.5">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                      !selectedCategory
                        ? "bg-primary/15 text-primary font-medium shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.2)]"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    All Categories
                  </button>
                  {categories?.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all flex justify-between items-center ${
                        selectedCategory === cat.id
                          ? "bg-primary/15 text-primary font-medium shadow-[inset_0_0_0_1px_hsl(var(--primary)/0.2)]"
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
              <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3">Features</h3>
              <div className="space-y-1">
                {[
                  { id: "trialAvailable", label: "Free Trial", icon: Zap },
                  { id: "aiNative", label: "AI-Native", icon: Zap },
                  { id: "soc2", label: "SOC2 Certified", icon: Shield },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => toggleFilter(f.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                      filters.includes(f.id)
                        ? "bg-primary/15 text-primary"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      filters.includes(f.id) ? "bg-primary border-primary" : "border-border bg-background/50"
                    }`}>
                      {filters.includes(f.id) && <Check className="w-2.5 h-2.5 text-white" />}
                    </div>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky header */}
        <div className="px-6 py-4 border-b border-border/60 bg-background/60 backdrop-blur-xl sticky top-0 z-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <div>
              <h1 className="text-xl font-bold text-foreground font-display">Software Marketplace</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Discover tools verified for teams like yours.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-full sm:w-56">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <Input
                  placeholder="Search tools..."
                  className="pl-9 h-8 bg-card/60 border-border/60 text-sm"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="border-border/60 bg-card/60 h-8 text-sm shrink-0">
                    Sort <ChevronDown className="w-3.5 h-3.5 ml-1.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-popover border-border/60">
                  <DropdownMenuCheckboxItem checked>Most Popular</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem>Highest Rated</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem>Newest</DropdownMenuCheckboxItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 mt-3">
            <Badge className="bg-accent/10 text-accent border border-accent/20 font-mono text-[9px] uppercase tracking-widest px-2 py-0.5">
              Stack Compatible
            </Badge>
            {filters.map((f) => (
              <Badge
                key={f}
                variant="outline"
                className="border-primary/20 bg-primary/10 text-primary text-[10px] cursor-pointer"
                onClick={() => toggleFilter(f)}
              >
                {f} <span className="ml-1 opacity-60">×</span>
              </Badge>
            ))}
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-24">
            {isLoadingProducts
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-card/40 border border-border/60 rounded-xl p-5 h-[180px]">
                    <Skeleton className="w-10 h-10 rounded-lg mb-4" />
                    <Skeleton className="h-4 w-2/3 mb-2" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                ))
              : products?.length === 0
              ? (
                <div className="col-span-full py-24 text-center">
                  <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mx-auto mb-4">
                    <Search className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground mb-3">No tools found matching your criteria.</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => { setSearch(""); setFilters([]); setSelectedCategory(null); }}
                    className="text-primary hover:bg-primary/10"
                  >
                    Clear all filters
                  </Button>
                </div>
              )
              : products?.map((product, i) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.04, 0.25) }}
                  >
                    <Link href={`/product/${product.slug}`}>
                      <div className="group relative bg-card/50 hover:bg-card/80 border border-border/60 hover:border-primary/40 rounded-xl cursor-pointer transition-all duration-200 hover:shadow-[0_4px_32px_rgba(124,92,255,0.12)] overflow-hidden h-full flex flex-col">
                        <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.04] to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                        <div className="p-5 flex-1 flex flex-col relative">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-background/80 border border-border/80 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                                {product.logoUrl ? (
                                  <img src={product.logoUrl} alt={product.name} className="w-6 h-6 object-contain" />
                                ) : (
                                  <Box className="w-5 h-5 text-muted-foreground" />
                                )}
                              </div>
                              <div>
                                <h3 className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">{product.name}</h3>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-mono">{product.category}</p>
                              </div>
                            </div>
                            {product.aiNative && (
                              <Badge className="bg-accent/10 text-accent border border-accent/20 text-[9px] font-mono shrink-0">
                                AI
                              </Badge>
                            )}
                          </div>

                          <p className="text-xs text-muted-foreground flex-1 leading-relaxed mb-4">{product.tagline}</p>

                          <div className="flex items-center justify-between pt-3 border-t border-border/40">
                            <span className="text-[10px] font-mono text-muted-foreground bg-muted/50 px-2 py-1 rounded-md">
                              {product.pricingBand}
                            </span>
                            <div className="flex items-center gap-1 text-xs text-amber-400">
                              <Star className="w-3 h-3 fill-amber-400" />
                              <span className="font-mono font-medium">{product.rating.toFixed(1)}</span>
                            </div>
                          </div>
                        </div>
                        {product.soc2 && (
                          <div className="px-5 py-1.5 border-t border-border/30 bg-green-500/5 flex items-center gap-1.5">
                            <Shield className="w-3 h-3 text-green-500" />
                            <span className="text-[9px] font-mono text-green-500 uppercase tracking-widest">SOC2 Certified</span>
                          </div>
                        )}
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
