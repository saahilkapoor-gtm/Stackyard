import { useGetCompanySettings } from "@workspace/api-client-react";
import { Building, Calendar, DollarSign, Hexagon, ShieldAlert, TrendingUp, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function Settings() {
  const { data: settings, isLoading } = useGetCompanySettings();

  if (isLoading) {
    return (
      <div className="p-8 lg:p-12 max-w-7xl mx-auto space-y-6">
        <Skeleton className="w-48 h-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
        <Skeleton className="w-full h-96 rounded-xl" />
      </div>
    );
  }

  if (!settings) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-8 lg:p-12 max-w-7xl mx-auto pb-24"
    >
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-foreground font-display mb-1">Company Settings</h1>
        <p className="text-sm text-muted-foreground">Manage Ardent Robotics' profile and software stack overview.</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        {/* Company */}
        <div className="bg-card/50 border border-border/60 rounded-xl p-5">
          <div className="flex items-center gap-2 text-muted-foreground mb-3">
            <Building className="w-4 h-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Company Profile</span>
          </div>
          <div className="text-xl font-bold text-foreground font-display">{settings.name}</div>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-muted-foreground">{settings.industry}</span>
            <span className="w-1 h-1 rounded-full bg-border" />
            <span className="text-xs text-muted-foreground">{settings.size}</span>
          </div>
        </div>

        {/* Spend */}
        <div className="bg-card/50 border border-border/60 rounded-xl p-5 relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-20 h-20 bg-primary/8 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center gap-2 text-muted-foreground mb-3 relative">
            <DollarSign className="w-4 h-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Total SaaS Spend</span>
          </div>
          <div className="text-xl font-bold text-foreground font-mono relative">{settings.totalSpend}</div>
          <div className="flex items-center gap-1.5 mt-1 relative">
            <TrendingUp className="w-3 h-3 text-amber-400" />
            <span className="text-xs text-muted-foreground">Estimated annual run rate</span>
          </div>
        </div>

        {/* Renewal */}
        <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl p-5 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-amber-500/8 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center gap-2 text-muted-foreground mb-3 relative">
            <Calendar className="w-4 h-4" />
            <span className="text-xs font-medium uppercase tracking-wider">Next Major Renewal</span>
          </div>
          <div className="text-xl font-bold text-foreground font-mono relative">{settings.nextRenewal}</div>
          <div className="flex items-center gap-1.5 mt-1 relative">
            <AlertCircle className="w-3 h-3 text-amber-400" />
            <span className="text-xs text-amber-400 font-medium">Requires review</span>
          </div>
        </div>
      </div>

      {/* Stack table */}
      <div className="bg-card/40 border border-border/60 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-border/60">
          <h2 className="text-base font-bold font-display text-foreground">Current Stack</h2>
          <p className="text-xs text-muted-foreground mt-0.5">All recognized tools currently billed to Ardent Robotics.</p>
        </div>
        <Table>
          <TableHeader>
            <TableRow className="border-border/40 hover:bg-transparent">
              <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider pl-6">Tool</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Category</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Owner</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider text-right">Monthly Cost</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider text-center">Usage</TableHead>
              <TableHead className="text-xs text-muted-foreground font-medium uppercase tracking-wider text-right pr-6">Renewal</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {settings.currentStack.map((tool, i) => (
              <motion.tr
                key={tool.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className="border-border/40 hover:bg-muted/20 transition-colors"
              >
                <TableCell className="font-medium pl-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-background/80 border border-border/60 flex items-center justify-center shrink-0">
                      {tool.logoUrl ? (
                        <img src={tool.logoUrl} alt={tool.name} className="w-5 h-5 object-contain" />
                      ) : (
                        <Hexagon className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <span className="text-sm font-semibold text-foreground">{tool.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-1 rounded-md font-mono">{tool.category}</span>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-primary/40 to-accent/40 flex items-center justify-center text-[9px] font-bold text-foreground">
                      {tool.owner.split(" ").map((n) => n[0]).join("")}
                    </div>
                    <span className="text-sm text-foreground/80">{tool.owner}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono text-sm font-medium text-foreground">
                  ${tool.monthlyCost.toLocaleString()}
                </TableCell>
                <TableCell className="text-center">
                  <Badge
                    className={`font-mono text-[9px] uppercase tracking-wider border-0 px-2 ${
                      tool.usageLevel === "high"
                        ? "bg-emerald-500/12 text-emerald-400"
                        : tool.usageLevel === "medium"
                        ? "bg-amber-500/12 text-amber-400"
                        : "bg-red-500/12 text-red-400"
                    }`}
                  >
                    {tool.usageLevel}
                  </Badge>
                </TableCell>
                <TableCell className="text-right text-xs text-muted-foreground font-mono pr-6">{tool.renewalDate}</TableCell>
              </motion.tr>
            ))}
          </TableBody>
        </Table>
      </div>
    </motion.div>
  );
}
