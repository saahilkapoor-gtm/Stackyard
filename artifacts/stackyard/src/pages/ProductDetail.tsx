import { useRoute, Link } from "wouter";
import { useGetProduct, useGetProductInsight } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { ArrowLeft, ExternalLink, Play, CheckCircle2, Building, ShieldCheck, Box } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScoutPanel } from "@/components/scout/ScoutPanel";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:slug");
  const slug = params?.slug || "";

  const { data: product, isLoading } = useGetProduct(slug, {
    query: { enabled: !!slug, queryKey: ['/api/products', slug] }
  });

  const { data: insight } = useGetProductInsight(slug, {
    query: { enabled: !!slug, queryKey: ['/api/products', slug, 'insight'] }
  });

  if (isLoading) {
    return (
      <div className="flex h-full">
        <div className="flex-1 p-8">
          <Skeleton className="w-24 h-6 mb-8" />
          <div className="flex gap-6 mb-8">
            <Skeleton className="w-20 h-20 rounded-2xl" />
            <div className="space-y-4 flex-1">
              <Skeleton className="w-1/3 h-10" />
              <Skeleton className="w-2/3 h-6" />
            </div>
          </div>
          <Skeleton className="w-full h-[400px] rounded-xl" />
        </div>
        <div className="w-[400px] border-l border-border hidden lg:block">
          <Skeleton className="w-full h-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return <div className="p-8 text-center text-muted-foreground">Product not found</div>;
  }

  return (
    <div className="flex h-full overflow-hidden">
      {/* Main Content Area */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-4xl mx-auto p-6 lg:p-10 pb-32">
          <Link href="/marketplace">
            <Button variant="ghost" size="sm" className="mb-8 text-muted-foreground hover:text-foreground -ml-3">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Marketplace
            </Button>
          </Link>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
            <div className="flex items-start gap-6">
              <div className="w-20 h-20 rounded-2xl bg-card border border-border p-4 shadow-lg flex-shrink-0">
                {product.logoUrl ? (
                  <img src={product.logoUrl} alt={product.name} className="w-full h-full object-contain" />
                ) : (
                  <Box className="w-full h-full text-muted-foreground" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-foreground font-display tracking-tight">{product.name}</h1>
                  {product.soc2 && (
                    <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20 font-mono text-[10px]">
                      <ShieldCheck className="w-3 h-3 mr-1" /> SOC2
                    </Badge>
                  )}
                </div>
                <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">{product.tagline}</p>
                <div className="flex items-center gap-4 mt-4 text-sm">
                  <div className="text-muted-foreground"><span className="text-foreground font-medium">{product.rating.toFixed(1)}</span>/5 rating</div>
                  <div className="w-1 h-1 rounded-full bg-border"></div>
                  <div className="text-muted-foreground"><span className="text-foreground font-medium">{product.reviewCount}</span> reviews</div>
                  <div className="w-1 h-1 rounded-full bg-border"></div>
                  <div className="text-muted-foreground font-mono">{product.pricingBand}</div>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col gap-3 min-w-[200px]">
              <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[0_0_20px_rgba(124,92,255,0.3)]">
                Start Free Trial
              </Button>
              <Button variant="outline" className="w-full border-border hover:bg-muted">
                Visit Website <ExternalLink className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>

          {/* Interactive Demo Placeholder */}
          <div className="mb-12 rounded-xl overflow-hidden border border-border bg-card/50 shadow-2xl relative group">
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent z-10 flex flex-col items-center justify-end pb-12 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button className="bg-primary/90 hover:bg-primary text-primary-foreground rounded-full px-6">
                <Play className="w-4 h-4 mr-2" /> Play Interactive Demo
              </Button>
            </div>
            <div className="h-10 bg-muted/50 border-b border-border flex items-center px-4 gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
              <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
              <div className="ml-4 text-xs font-mono text-muted-foreground">{product.demoUrl || `app.${product.slug}.com`}</div>
            </div>
            <div className="aspect-video bg-black/40 relative flex items-center justify-center p-8">
               <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
               <img 
                 src={`https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200`}
                 alt="App dashboard"
                 className="w-full h-full object-cover opacity-30 rounded border border-white/10 blur-sm group-hover:blur-md transition-all"
               />
               <Play className="w-16 h-16 text-primary absolute z-20 opacity-50 group-hover:scale-110 transition-transform" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="md:col-span-2 space-y-10">
              <section>
                <h2 className="text-xl font-bold font-display text-foreground mb-4">Overview</h2>
                <div className="prose prose-invert max-w-none text-muted-foreground">
                  <p>{product.description}</p>
                </div>
              </section>

              <section>
                <h2 className="text-xl font-bold font-display text-foreground mb-4">Key Features</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {product.features?.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <div className="space-y-8">
              <section>
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Integrations</h3>
                <div className="flex flex-wrap gap-2">
                  {product.integrations?.map(int => (
                    <Badge key={int} variant="outline" className="bg-card border-border">
                      {int}
                    </Badge>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-4">Used By</h3>
                <div className="space-y-3">
                  {product.usedByCompanies?.map(company => (
                    <div key={company} className="flex items-center gap-3 text-sm text-muted-foreground">
                      <Building className="w-4 h-4" /> {company}
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {/* Persistent Scout Side Panel */}
      <div className="w-[400px] border-l border-border hidden lg:block bg-background relative z-20 shadow-[-10px_0_30px_-15px_rgba(0,0,0,0.5)]">
        <ScoutPanel 
          embedded 
          insights={insight} 
          className="h-full border-none shadow-none bg-transparent"
        />
      </div>
    </div>
  );
}
