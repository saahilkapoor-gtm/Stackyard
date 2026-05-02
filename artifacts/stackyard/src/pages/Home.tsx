import { useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Network, Sparkles, Layers, Zap, Shield, TrendingUp, Box, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const CATEGORY_ICONS: Record<string, typeof Layers> = {
  CRM: TrendingUp,
  DevOps: Zap,
  Analytics: TrendingUp,
  HR: Shield,
  Finance: TrendingUp,
  Productivity: Layers,
  Design: Box,
  default: Layers,
};

export default function Home() {
  const { data: featured, isLoading: isLoadingFeatured } = useGetFeaturedProducts();
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pb-24"
    >
      {/* Hero */}
      <div className="px-10 lg:px-14 pt-16 pb-14 border-b border-border/50">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl"
        >
          <div className="flex items-center gap-2 mb-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-muted/60 border border-border/60 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Ardent Robotics · 200 employees
            </span>
          </div>

          <h1 className="text-4xl lg:text-5xl font-bold text-foreground tracking-tight leading-[1.1] mb-4">
            Your entire stack,<br />
            <span className="text-primary">in one place.</span>
          </h1>

          <p className="text-base text-muted-foreground leading-relaxed mb-8 max-w-lg">
            Every tool Ardent Robotics uses — discoverable, connected, and explained. Know what you have, what it costs, and how to use it.
          </p>

          <div className="flex items-center gap-3">
            <Link href="/marketplace">
              <Button size="default" className="bg-primary hover:bg-primary/90 text-white font-medium px-5 h-9">
                Browse marketplace
              </Button>
            </Link>
            <Link href="/stack">
              <Button size="default" variant="outline" className="border-border/60 text-foreground hover:bg-muted/60 font-medium px-5 h-9">
                View my stack
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="flex items-center gap-10 mt-12"
        >
          {[
            { value: "12", label: "Tools licensed" },
            { value: "$47.2k", label: "Monthly spend" },
            { value: "98%", label: "Team adoption" },
            { value: "6", label: "Pending renewals" },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-xl font-semibold text-foreground font-mono">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Featured picks */}
      <div className="px-10 lg:px-14 mt-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Recommended for your team
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">Based on your stack and recent growth</p>
          </div>
          <Link href="/marketplace">
            <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {isLoadingFeatured
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-card border border-border rounded-xl p-5 h-[160px]">
                  <Skeleton className="w-8 h-8 rounded-lg mb-4" />
                  <Skeleton className="h-4 w-1/2 mb-2" />
                  <Skeleton className="h-3 w-full" />
                </div>
              ))
            : featured?.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                >
                  <Link href={`/product/${product.slug}`}>
                    <div className="group bg-card hover:bg-card/80 border border-border hover:border-border/80 rounded-xl p-5 cursor-pointer transition-colors h-full flex flex-col gap-3">
                      <div className="flex items-start justify-between">
                        <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center overflow-hidden shrink-0">
                          {product.logoUrl
                            ? <img src={product.logoUrl} alt={product.name} className="w-5 h-5 object-contain" />
                            : <Box className="w-4 h-4 text-muted-foreground" />
                          }
                        </div>
                        {product.whyForYouBadge && (
                          <span className="text-[10px] text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-full border border-border/60">
                            {product.whyForYouBadge}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors mb-1">{product.name}</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{product.tagline}</p>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {product.tags?.slice(0, 2).map(tag => (
                          <span key={tag} className="text-[10px] text-muted-foreground bg-muted/40 px-2 py-0.5 rounded font-mono">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
        </div>
      </div>

      {/* Browse categories */}
      <div className="px-10 lg:px-14 mt-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
            <LayoutGrid className="w-4 h-4 text-muted-foreground" />
            Browse by category
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
          {isLoadingCategories
            ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)
            : categories?.map((category) => {
                const Icon = CATEGORY_ICONS[category.name] || CATEGORY_ICONS.default;
                return (
                  <Link key={category.id} href={`/marketplace?category=${category.id}`}>
                    <div className="group flex items-center gap-3 px-4 py-3 bg-card hover:bg-card/80 border border-border rounded-xl transition-colors cursor-pointer">
                      <Icon className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors shrink-0" />
                      <div>
                        <div className="text-sm font-medium text-foreground leading-tight">{category.name}</div>
                        <div className="text-[10px] text-muted-foreground">{category.count} tools</div>
                      </div>
                    </div>
                  </Link>
                );
              })}
        </div>
      </div>

      {/* Quick links */}
      <div className="px-10 lg:px-14 mt-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link href="/brain">
            <div className="group flex items-center justify-between px-5 py-4 bg-card hover:bg-card/80 border border-border rounded-xl transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <Network className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                <div>
                  <div className="text-sm font-medium text-foreground">Company Brain</div>
                  <div className="text-xs text-muted-foreground">See how your tools connect</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </div>
          </Link>
          <Link href="/learn">
            <div className="group flex items-center justify-between px-5 py-4 bg-card hover:bg-card/80 border border-border rounded-xl transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                <div>
                  <div className="text-sm font-medium text-foreground">Learning Hub</div>
                  <div className="text-xs text-muted-foreground">Get up to speed on your tools</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </div>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
