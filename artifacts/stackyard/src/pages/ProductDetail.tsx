import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useGetProduct, useGetProductInsight } from "@workspace/api-client-react";
import type { AESlot } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ExternalLink, Play, CheckCircle2, Building, ShieldCheck, Box, Star,
  Sparkles, TrendingUp, Calendar, Clock, DollarSign, User, ChevronRight, Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScoutPanel } from "@/components/scout/ScoutPanel";

function FitBar({ score }: { score: number }) {
  const color = score >= 90 ? "bg-emerald-500" : score >= 75 ? "bg-violet-500" : "bg-amber-500";
  const label = score >= 90 ? "Excellent fit" : score >= 75 ? "Good fit" : "Moderate fit";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
          className={`h-full rounded-full ${color}`}
        />
      </div>
      <span className="text-[11px] font-semibold text-foreground whitespace-nowrap">{score}% · {label}</span>
    </div>
  );
}

function AEBooking({ ae, productName }: { ae: NonNullable<ReturnType<typeof useGetProductInsight>["data"]>["ae"]; productName: string }) {
  const [selectedSlot, setSelectedSlot] = useState<AESlot | null>(null);
  const [booked, setBooked] = useState(false);
  const [open, setOpen] = useState(false);

  if (booked) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-6 text-center space-y-3"
      >
        <div className="w-12 h-12 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto">
          <Check className="w-6 h-6 text-emerald-400" />
        </div>
        <div>
          <p className="font-semibold text-foreground">You're booked with {ae.name}</p>
          <p className="text-sm text-muted-foreground mt-1">{selectedSlot?.label}</p>
        </div>
        <p className="text-xs text-muted-foreground">A calendar invite is on its way to your work email. {ae.name} will reach out beforehand with an agenda.</p>
      </motion.div>
    );
  }

  return (
    <div className="rounded-xl border border-border/60 bg-card/40 overflow-hidden">
      <div className="p-5 border-b border-border/40">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0 text-sm font-bold text-primary">
            {ae.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-foreground text-sm">{ae.name}</p>
            <p className="text-xs text-muted-foreground">{ae.title}</p>
            <p className="text-[10px] text-muted-foreground/70 mt-0.5">{ae.speciality}</p>
          </div>
          <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-[10px] font-mono shrink-0">
            On call
          </Badge>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="rounded-lg bg-primary/5 border border-primary/15 p-3.5 flex items-start gap-3">
          <DollarSign className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-foreground">{ae.estimatedDealValue}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{ae.dealContext}</p>
          </div>
        </div>

        <div className="space-y-1.5 text-xs text-muted-foreground">
          <p className="font-semibold text-foreground text-[11px] uppercase tracking-wider">This call covers</p>
          {["Custom pricing and volume discounts", "Enterprise contract terms and SLAs", "Migration support and onboarding timeline", "Integration with your current stack"].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>

        <AnimatePresence>
          {!open ? (
            <Button
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2 shadow-[0_0_20px_rgba(124,92,255,0.3)]"
              onClick={() => setOpen(true)}
            >
              <Calendar className="w-4 h-4" /> Book a meeting with {ae.name.split(" ")[0]}
            </Button>
          ) : (
            <motion.div
              key="slots"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2 overflow-hidden"
            >
              <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Pick a time</p>
              {ae.slots.map((slot) => (
                <button
                  key={slot.id}
                  onClick={() => setSelectedSlot(slot)}
                  className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm transition-all flex items-center justify-between group
                    ${selectedSlot?.id === slot.id
                      ? "border-primary/60 bg-primary/10 text-foreground"
                      : "border-border/50 bg-card/30 text-muted-foreground hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"
                    }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    {slot.label}
                  </div>
                  {selectedSlot?.id === slot.id && <Check className="w-3.5 h-3.5 text-primary" />}
                </button>
              ))}
              <Button
                disabled={!selectedSlot}
                onClick={() => setBooked(true)}
                className="w-full mt-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2 disabled:opacity-40 shadow-[0_0_20px_rgba(124,92,255,0.3)]"
              >
                Confirm booking <ChevronRight className="w-4 h-4" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function ProductDetail() {
  const [, params] = useRoute("/product/:slug");
  const slug = params?.slug || "";

  const { data: product, isLoading } = useGetProduct(slug, {
    query: { enabled: !!slug, queryKey: ["/api/products", slug] },
  });
  const { data: insight } = useGetProductInsight(slug, {
    query: { enabled: !!slug, queryKey: ["/api/products", slug, "insight"] },
  });

  if (isLoading) {
    return (
      <div className="flex h-full">
        <div className="flex-1 p-8 space-y-6">
          <Skeleton className="w-24 h-5" />
          <div className="flex gap-5">
            <Skeleton className="w-20 h-20 rounded-2xl shrink-0" />
            <div className="space-y-3 flex-1">
              <Skeleton className="w-1/3 h-9" />
              <Skeleton className="w-2/3 h-5" />
              <Skeleton className="w-1/4 h-4" />
            </div>
          </div>
          <Skeleton className="w-full h-36 rounded-xl" />
          <Skeleton className="w-full h-[360px] rounded-xl" />
        </div>
        <div className="w-[380px] border-l border-border/60 hidden lg:block">
          <Skeleton className="w-full h-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Product not found.{" "}
        <Link href="/marketplace">
          <span className="text-primary hover:underline cursor-pointer">Go back</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-full overflow-hidden">
      <div className="flex-1 overflow-auto">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-3xl mx-auto p-6 lg:p-10 pb-32"
        >
          <Link href="/marketplace">
            <Button variant="ghost" size="sm" className="mb-7 text-muted-foreground hover:text-foreground -ml-2 h-8 gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Marketplace
            </Button>
          </Link>

          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
            <div className="flex items-start gap-5">
              <div className="w-18 h-18 rounded-2xl bg-card border border-border/70 p-4 shadow-lg flex-shrink-0 flex items-center justify-center" style={{ width: 72, height: 72 }}>
                {product.logoUrl ? (
                  <img src={product.logoUrl} alt={product.name} className="w-full h-full object-contain" />
                ) : (
                  <Box className="w-8 h-8 text-muted-foreground" />
                )}
              </div>
              <div>
                <div className="flex items-center flex-wrap gap-2 mb-2">
                  <h1 className="text-3xl font-bold text-foreground font-display tracking-tight">{product.name}</h1>
                  {product.soc2 && (
                    <Badge className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-mono text-[9px]">
                      <ShieldCheck className="w-2.5 h-2.5 mr-1" /> SOC2
                    </Badge>
                  )}
                </div>
                <p className="text-base text-muted-foreground leading-relaxed max-w-md">{product.tagline}</p>
                <div className="flex items-center gap-3 mt-3 text-sm">
                  <div className="flex items-center gap-1 text-amber-400">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span className="font-medium text-foreground">{product.rating.toFixed(1)}</span>
                  </div>
                  <span className="text-muted-foreground text-xs">{product.reviewCount?.toLocaleString()} reviews</span>
                  <span className="w-1 h-1 rounded-full bg-border" />
                  <span className="text-xs font-mono text-muted-foreground">{product.pricingBand}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2 min-w-[180px]">
              <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-[0_0_20px_rgba(124,92,255,0.35)] hover:shadow-[0_0_28px_rgba(124,92,255,0.5)] transition-shadow">
                Start Free Trial
              </Button>
              <Button variant="outline" className="w-full border-border/70 hover:bg-muted/50 text-sm gap-2">
                Visit Website <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Company Fit Card */}
          {insight && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-8 rounded-xl border border-primary/25 bg-primary/5 overflow-hidden"
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-primary/15">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">How this helps Ardent Robotics</span>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Fit score</span>
                </div>
              </div>

              <div className="px-5 py-4 space-y-4">
                <FitBar score={insight.fitScore} />

                <ul className="space-y-2.5">
                  {(insight.ardentReasons ?? []).map((reason, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 + i * 0.06 }}
                      className="flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5 drop-shadow-[0_0_4px_rgba(124,92,255,0.4)]" />
                      <span className="text-sm text-muted-foreground leading-snug">{reason}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}

          {/* Demo */}
          <div className="mb-10 rounded-xl overflow-hidden border border-border/60 bg-card/40 shadow-2xl relative group">
            <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent z-10 flex items-end justify-center pb-10 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button className="bg-primary/90 hover:bg-primary text-primary-foreground rounded-full px-6 shadow-[0_0_20px_rgba(124,92,255,0.4)] gap-2">
                <Play className="w-4 h-4" /> Play Interactive Demo
              </Button>
            </div>
            <div className="h-9 bg-muted/30 border-b border-border/40 flex items-center px-4 gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />
              <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />
              <span className="ml-3 text-[10px] font-mono text-muted-foreground">{product.demoUrl || `app.${product.slug}.com`}</span>
            </div>
            <div className="aspect-video bg-black/50 relative flex items-center justify-center">
              <img
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200"
                alt="App dashboard"
                className="absolute inset-0 w-full h-full object-cover opacity-25 blur-sm group-hover:opacity-15 transition-all"
              />
              <Play className="w-14 h-14 text-primary/60 relative z-10 group-hover:scale-110 group-hover:text-primary/80 transition-all drop-shadow-[0_0_24px_rgba(124,92,255,0.6)]" />
            </div>
          </div>

          {/* Content grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="md:col-span-2 space-y-9">
              <section>
                <h2 className="text-lg font-bold font-display text-foreground mb-3">Overview</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
              </section>

              <section>
                <h2 className="text-lg font-bold font-display text-foreground mb-4">Key Features</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {product.features?.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5 drop-shadow-[0_0_4px_rgba(124,92,255,0.5)]" />
                      <span className="text-sm text-muted-foreground leading-snug">{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <div className="space-y-7">
              {product.integrations && product.integrations.length > 0 && (
                <section>
                  <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3">Integrations</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {product.integrations.map((int) => (
                      <Badge key={int} variant="outline" className="border-border/60 bg-card/50 text-xs">
                        {int}
                      </Badge>
                    ))}
                  </div>
                </section>
              )}

              {product.usedByCompanies && product.usedByCompanies.length > 0 && (
                <section>
                  <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3">Used By</h3>
                  <div className="space-y-2">
                    {product.usedByCompanies.map((company) => (
                      <div key={company} className="flex items-center gap-2.5 text-xs text-muted-foreground">
                        <Building className="w-3.5 h-3.5 shrink-0" /> {company}
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>

          {/* AE Booking */}
          {insight?.ae && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mt-12 pt-10 border-t border-border/40"
            >
              <div className="flex items-center gap-2.5 mb-5">
                <User className="w-4 h-4 text-primary" />
                <h2 className="text-lg font-bold font-display text-foreground">
                  Ready to talk deal terms?
                </h2>
              </div>
              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                If {product.name} feels like a fit for Ardent, skip the form — book 30 minutes with your dedicated Account Executive to negotiate pricing, get enterprise terms, and plan your rollout.
              </p>
              <AEBooking ae={insight.ae} productName={product.name} />
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Scout Panel */}
      <div className="w-[380px] border-l border-border/60 hidden lg:flex flex-col bg-background relative shadow-[-8px_0_32px_rgba(0,0,0,0.3)]">
        <ScoutPanel
          embedded
          insights={insight}
          className="h-full border-none shadow-none bg-transparent"
        />
      </div>
    </div>
  );
}
