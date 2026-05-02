import { useGetFeaturedProducts, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, Hexagon, Network, Sparkles, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

function ProductCardSkeleton() {
  return (
    <Card className="bg-card/50 border-border overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-start gap-4 mb-4">
          <Skeleton className="w-12 h-12 rounded-lg" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
        <div className="space-y-2 mt-4 pt-4 border-t border-border">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const { data: featured, isLoading: isLoadingFeatured } = useGetFeaturedProducts();
  const { data: categories, isLoading: isLoadingCategories } = useListCategories();

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="pb-20"
    >
      <div className="relative h-[400px] flex items-center px-8 lg:px-12 overflow-hidden border-b border-border">
        {/* Gradient Mesh Background */}
        <div className="absolute inset-0 bg-background">
          <div className="absolute inset-0 opacity-30" style={{
            backgroundImage: "radial-gradient(at 40% 20%, hsl(var(--primary)/0.4) 0px, transparent 50%), radial-gradient(at 80% 0%, hsl(var(--accent)/0.3) 0px, transparent 50%), radial-gradient(at 0% 50%, hsl(var(--primary)/0.2) 0px, transparent 50%)"
          }} />
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
        </div>

        <div className="relative z-10 max-w-3xl">
          <Badge variant="outline" className="mb-6 bg-background/50 backdrop-blur text-accent border-accent/20">
            <Sparkles className="w-3 h-3 mr-2" />
            Personalized for Ardent Robotics
          </Badge>
          <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-foreground mb-6 font-display">
            Your Stack,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              Intelligently Assembled.
            </span>
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-xl">
            The mission control for your company's software. Discover, evaluate, and manage B2B tools tailored for a 200-person robotics team.
          </p>
          <div className="flex items-center gap-4">
            <Link href="/marketplace">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold">
                Explore Marketplace
              </Button>
            </Link>
            <Link href="/brain">
              <Button size="lg" variant="outline" className="border-border hover:bg-accent/10 hover:text-accent">
                <Network className="w-4 h-4 mr-2" />
                View Company Brain
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="px-8 lg:px-12 mt-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground font-display flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-accent" />
              Picks for Ardent Robotics
            </h2>
            <p className="text-sm text-muted-foreground mt-1">Based on your stack and recent team growth</p>
          </div>
          <Link href="/marketplace">
            <Button variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10">
              View all <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoadingFeatured ? (
            Array.from({ length: 3 }).map((_, i) => <ProductCardSkeleton key={i} />)
          ) : (
            featured?.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Link href={`/product/${product.slug}`}>
                  <Card className="bg-card/50 hover:bg-card border-border hover:border-primary/50 transition-all cursor-pointer group h-full hover:shadow-[0_8px_30px_rgb(124,92,255,0.12)]">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-background border border-border flex items-center justify-center overflow-hidden">
                          {product.logoUrl ? (
                            <img src={product.logoUrl} alt={product.name} className="w-full h-full object-cover p-2" />
                          ) : (
                            <Hexagon className="w-6 h-6 text-muted-foreground" />
                          )}
                        </div>
                        {product.whyForYouBadge && (
                          <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20 font-mono text-[10px] uppercase tracking-wider">
                            {product.whyForYouBadge}
                          </Badge>
                        )}
                      </div>
                      <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">{product.name}</h3>
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{product.tagline}</p>
                      
                      <div className="mt-6 flex flex-wrap gap-2">
                        {product.tags?.slice(0, 3).map(tag => (
                          <span key={tag} className="text-xs text-muted-foreground bg-background px-2 py-1 rounded-md border border-border/50">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </div>

      <div className="px-8 lg:px-12 mt-20">
        <h2 className="text-2xl font-bold text-foreground font-display mb-8">Browse Categories</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {isLoadingCategories ? (
            Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-lg" />)
          ) : (
            categories?.map((category) => (
              <Link key={category.id} href={`/marketplace?category=${category.id}`}>
                <div className="bg-card/30 hover:bg-card/80 border border-border hover:border-border/80 p-4 rounded-lg transition-colors cursor-pointer group flex flex-col items-center text-center">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors text-primary">
                    <Layers className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-sm text-foreground">{category.name}</span>
                  <span className="text-xs text-muted-foreground mt-1 font-mono">{category.count} tools</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}
