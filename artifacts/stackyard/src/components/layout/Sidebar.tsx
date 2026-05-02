import { Link, useLocation } from "wouter";
import { Compass, Network, GraduationCap, Sparkles, Settings, Hexagon, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Discover", icon: Compass },
    { href: "/marketplace", label: "Marketplace", icon: Hexagon },
    { href: "/stack", label: "My Stack", icon: Layers },
    { href: "/brain", label: "Brain", icon: Network },
    { href: "/learn", label: "Learn", icon: GraduationCap },
    { href: "/scout", label: "Scout", icon: Sparkles },
  ];

  return (
    <div className="w-[220px] border-r border-border/60 bg-sidebar flex flex-col h-full shrink-0 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-primary/[0.03] to-transparent pointer-events-none" />

      <div className="h-16 flex items-center px-5 border-b border-border/60 relative">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-[0_0_14px_rgba(124,92,255,0.4)] group-hover:shadow-[0_0_20px_rgba(124,92,255,0.6)] transition-shadow">
            <Hexagon className="w-4.5 h-4.5 text-white" strokeWidth={2.5} />
          </div>
          <span className="font-display font-bold text-[17px] text-foreground tracking-tight">Stackyard</span>
        </Link>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 relative">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location === link.href || (link.href !== "/" && location.startsWith(link.href));

          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer group relative overflow-hidden",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
                data-testid={`link-sidebar-${link.label.toLowerCase()}`}
              >
                {isActive && (
                  <>
                    <div className="absolute inset-0 bg-primary/10 rounded-lg" />
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r-full shadow-[0_0_8px_rgba(124,92,255,0.8)]" />
                  </>
                )}
                <Icon className={cn("w-4 h-4 relative z-10 transition-all", isActive ? "text-primary drop-shadow-[0_0_6px_rgba(124,92,255,0.8)]" : "text-muted-foreground group-hover:text-foreground")} />
                <span className="relative z-10">{link.label}</span>
                {link.label === "Scout" && (
                  <span className="ml-auto relative z-10 w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_6px_rgba(94,234,212,0.8)] animate-pulse" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border/60 relative">
        <Link href="/settings">
          <div
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer group relative overflow-hidden",
              location.startsWith("/settings")
                ? "text-primary"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
            data-testid="link-sidebar-settings"
          >
            {location.startsWith("/settings") && (
              <>
                <div className="absolute inset-0 bg-primary/10 rounded-lg" />
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-primary rounded-r-full shadow-[0_0_8px_rgba(124,92,255,0.8)]" />
              </>
            )}
            <Settings className={cn("w-4 h-4 relative z-10", location.startsWith("/settings") ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
            <span className="relative z-10">Settings</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
