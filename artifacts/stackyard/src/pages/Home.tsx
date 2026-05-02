import { useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Network, Sparkles, Layers, Zap, Shield, TrendingUp, Box } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
      <div className="relative flex items-center px-10 lg:px-16 overflow-hidden" style={{ minHeight: "480px" }}>
        {/* Layered background */}
        <div className="absolute inset-0 bg-background" />
        <div className="absolute inset-0" style={{
          backgroundImage: "radial-gradient(ellipse 80% 60% at 50% -10%, hsl(255 100% 68% / 0.18) 0%, transparent 70%), radial-gradient(ellipse 50% 40% at 90% 50%, hsl(176 72% 65% / 0.12) 0%, transparent 60%)",
        }} />
        {/* Animated orbs */}
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ repeat: Infinity, duration: 14, ease: "easeInOut" }}
          className="absolute top-16 right-32 w-[320px] h-[320px] rounded-full bg-primary/8 blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{ x: [0, -20, 0], y: [0, 25, 0] }}
          transition={{ repeat: Infinity, duration: 18, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-0 right-64 w-[240px] h-[240px] rounded-full bg-accent/8 blur-3xl pointer-events-none"
        />
        {/* Subtle grid */}
        <div className="absolute inset-0" style={{
          backgroundImage: "linear-gradient(hsl(var(--border)/0.4) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--border)/0.4) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          maskImage: "radial-gradient(ellipse 80% 100% at 50% 0%, black 0%, transparent 80%)",
        }} />

        <div className="relative z-10 max-w-3xl py-20">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            <Badge className="mb-7 bg-accent/10 text-accent border border-accent/25 hover:bg-accent/15 backdrop-blur gap-1.5 px-3 py-1">
              <Sparkles className="w-3 h-3" />
              Personalized for Ardent Robotics
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl lg:text-7xl font-bold tracking-tight text-foreground mb-5 font-display leading-[1.05]"
          >
            Your Stack,
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-violet-400 to-accent">
              Intelligently
            </span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-violet-400 to-accent">
              Assembled.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="text-lg text-muted-foreground mb-9 max-w-lg leading-relaxed"
          >
            Mission control for your company's software. Discover, evaluate, and manage B2B tools built for a 200-person robotics team.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center flex-wrap gap-3"
          >
            <Link href="/marketplace">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[0_0_24px_rgba(124,92,255,0.45)] hover:shadow-[0_0_32px_rgba(124,92,255,0.6)] transition-shadow px-6">
                Explore Marketplace
              </Button>
            </Link>
            <Link href="/brain">
              <Button size="lg" variant="outline" className="border-border/70 hover:border-accent/40 hover:text-accent hover:bg-accent/5 hover:shadow-[0_0_16px_rgba(94,234,212,0.1)] transition-all px-6">
                <Network className="w-4 h-4 mr-2" />
                View Company Brain
              </Button>
            </Link>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="flex items-center gap-8 mt-12 pt-8 border-t border-border/40"
          >
            {[
              { value: "12", label: "Tools in stack" },
              { value: "$47.2k", label: "Monthly SaaS spend" },
              { value: "98%", label: "Team adoption" },
            ].map(s => (
              <div key={s.label}>
                <div className="text-2xl font-bold font-mono text-foreground">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Featured picks */}
      <div className="px-10 lg:px-16 mt-20">
        <div className="flex items-center justify-between mb-7">
          <div>
            <h2 className="text-xl font-bold text-foreground font-display flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent drop-shadow-[0_0_6px_rgba(94,234,212,0.7)]" />
              Picks for Ardent Robotics
            </h2>
            <p className="text-sm text-muted-foreground mt-1">Based on your stack and recent team growth</p>
          </div>
          <Link href="/marketplace">
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary hover:bg-primary/10 gap-1.5">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoadingFeatured
            ? Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-card/40 border border-border rounded-xl p-6 h-[200px]">
                  <Skeleton className="w-10 h-10 rounded-lg mb-4" />
                  <Skeleton className="h-5 w-2/3 mb-2" />
                  <Skeleton className="h-4 w-full" />
                </div>
              ))
            : featured?.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Link href={`/product/${product.slug}`}>
                    <div className="group relative bg-card/50 hover:bg-card/80 border border-border/60 hover:border-primary/40 rounded-xl p-5 cursor-pointer transition-all duration-200 hover:shadow-[0_4px_32px_rgba(124,92,255,0.12)] overflow-hidden h-full flex flex-col">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="flex items-start justify-between mb-4 relative">
                        <div className="w-11 h-11 rounded-xl bg-background/80 border border-border/80 flex items-center justify-center overflow-hidden shadow-sm">
                          {product.logoUrl ? (
                            <img src={product.logoUrl} alt={product.name} className="w-7 h-7 object-contain" />
                          ) : (
                            <Box className="w-5 h-5 text-muted-foreground" />
                          )}
                        </div>
                        {product.whyForYouBadge && (
                          <Badge className="bg-accent/10 text-accent border border-accent/20 font-mono text-[9px] uppercase tracking-widest px-2">
                            {product.whyForYouBadge}
                          </Badge>
                        )}
                      </div>
                      <div className="relative flex-1 flex flex-col">
                        <h3 className="font-bold text-base text-foreground group-hover:text-primary transition-colors mb-1">{product.name}</h3>
                        <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{product.tagline}</p>
                        <div className="flex flex-wrap gap-1.5 mt-4">
                          {product.tags?.slice(0, 3).map(tag => (
                            <span key={tag} className="text-[10px] text-muted-foreground bg-muted/60 px-2 py-0.5 rounded-md font-mono">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
        </div>
      </div>

      {/* Browse categories */}
      <div className="px-10 lg:px-16 mt-16">
        <h2 className="text-xl font-bold text-foreground font-display mb-6">Browse by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {isLoadingCategories
            ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
            : categories?.map((category) => {
                const Icon = CATEGORY_ICONS[category.name] || CATEGORY_ICONS.default;
                return (
                  <Link key={category.id} href={`/marketplace?category=${category.id}`}>
                    <div className="group bg-card/40 hover:bg-card/70 border border-border/60 hover:border-primary/30 p-4 rounded-xl transition-all cursor-pointer hover:shadow-[0_2px_20px_rgba(124,92,255,0.08)] flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors shrink-0">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">{category.name}</div>
                        <div className="text-[10px] text-muted-foreground font-mono">{category.count} tools</div>
                      </div>
                    </div>
                  </Link>
                );
              })}
        </div>
      </div>
    </motion.div>
  );
}
