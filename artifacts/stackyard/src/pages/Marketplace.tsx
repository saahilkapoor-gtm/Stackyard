import { useState } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, Hexagon, Filter, Check, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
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
  
  // Real app would debounce search
  const { data: products, isLoading: isLoadingProducts } = useListProducts({
    search: search || undefined,
    category: selectedCategory || undefined,
    filter: filters.length > 0 ? filters.join(",") : undefined
  });

  const toggleFilter = (filter: string) => {
    setFilters(prev => 
      prev.includes(filter) ? prev.filter(f => f !== filter) : [...prev, filter]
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
      <div className="w-64 border-r border-border bg-card/30 flex flex-col hidden lg:flex">
        <ScrollArea className="flex-1">
          <div className="p-6 space-y-8">
            <div>
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Categories</h3>
              {isLoadingCategories ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
                </div>
              ) : (
                <div className="space-y-1">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`w-full text-left px-2 py-1.5 rounded text-sm transition-colors ${!selectedCategory ? 'bg-primary/20 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
                  >
                    All Categories
                  </button>
                  {categories?.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`w-full text-left px-2 py-1.5 rounded text-sm transition-colors flex justify-between items-center ${selectedCategory === cat.id ? 'bg-primary/20 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
                    >
                      <span>{cat.name}</span>
                      <span className="text-[10px] font-mono opacity-50">{cat.count}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Features</h3>
              <div className="space-y-2">
                {[
                  { id: 'trialAvailable', label: 'Free Trial' },
                  { id: 'aiNative', label: 'AI-Native' },
                  { id: 'soc2', label: 'SOC2 Certified' }
                ].map(f => (
                  <label key={f.id} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer">
                    <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${filters.includes(f.id) ? 'bg-primary border-primary text-primary-foreground' : 'border-border bg-background'}`}>
                      {filters.includes(f.id) && <Check className="w-3 h-3" />}
                    </div>
                    <input 
                      type="checkbox" 
                      className="hidden" 
                      checked={filters.includes(f.id)}
                      onChange={() => toggleFilter(f.id)}
                    />
                    {f.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="p-6 border-b border-border bg-background/80 backdrop-blur-xl sticky top-0 z-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground font-display">Software Marketplace</h1>
              <p className="text-sm text-muted-foreground mt-1">Discover tools verified for teams like yours.</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="Search tools..." 
                  className="pl-9 bg-card border-border"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="border-border">
                    Sort <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="bg-popover border-border">
                  <DropdownMenuCheckboxItem checked>Most Popular</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem>Highest Rated</DropdownMenuCheckboxItem>
                  <DropdownMenuCheckboxItem>Newest</DropdownMenuCheckboxItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <Badge variant="secondary" className="bg-accent/10 text-accent font-mono rounded-sm border-0">
              Stack Compatible
            </Badge>
            {filters.map(f => (
              <Badge key={f} variant="outline" className="rounded-sm border-border bg-card">
                {f} <button onClick={() => toggleFilter(f)} className="ml-1 hover:text-foreground"><Check className="w-3 h-3" /></button>
              </Badge>
            ))}
          </div>
        </div>

        <ScrollArea className="flex-1 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-20">
            {isLoadingProducts ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="bg-card border-border"><CardContent className="p-6 h-[200px] flex items-center justify-center"><Skeleton className="w-full h-full" /></CardContent></Card>
              ))
            ) : products?.length === 0 ? (
              <div className="col-span-full py-20 text-center">
                <p className="text-muted-foreground">No tools found matching your criteria.</p>
                <Button variant="link" onClick={() => {setSearch(""); setFilters([]); setSelectedCategory(null);}} className="text-primary mt-2">Clear all filters</Button>
              </div>
            ) : (
              products?.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(i * 0.05, 0.3) }}
                >
                  <Link href={`/product/${product.slug}`}>
                    <Card className="bg-card/50 hover:bg-card border-border hover:border-primary/40 transition-all cursor-pointer group h-full flex flex-col">
                      <CardContent className="p-6 flex-1 flex flex-col">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-background border border-border flex items-center justify-center overflow-hidden">
                              {product.logoUrl ? (
                                <img src={product.logoUrl} alt={product.name} className="w-full h-full object-cover p-1" />
                              ) : (
                                <Hexagon className="w-5 h-5 text-muted-foreground" />
                              )}
                            </div>
                            <div>
                              <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">{product.name}</h3>
                              <p className="text-xs text-muted-foreground uppercase tracking-wider">{product.category}</p>
                            </div>
                          </div>
                        </div>
                        
                        <p className="text-sm text-muted-foreground flex-1 mb-4">{product.tagline}</p>
                        
                        <div className="flex items-center justify-between pt-4 border-t border-border/50">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="bg-background border border-border text-[10px] font-mono px-1.5 py-0">
                              {product.pricingBand}
                            </Badge>
                            {product.aiNative && (
                              <Badge variant="secondary" className="bg-accent/10 text-accent border-0 text-[10px] font-mono px-1.5 py-0">
                                AI
                              </Badge>
                            )}
                          </div>
                          <div className="text-xs font-mono text-muted-foreground">
                            ★ {product.rating.toFixed(1)}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))
            )}
          </div>
        </ScrollArea>
      </div>
    </motion.div>
  );
}
