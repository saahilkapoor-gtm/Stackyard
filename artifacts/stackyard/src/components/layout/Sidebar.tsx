import { Link, useLocation } from "wouter";
import { Compass, Network, GraduationCap, Sparkles, Settings, LayoutGrid, Layers, Rocket, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Home", icon: Compass },
    { href: "/marketplace", label: "Marketplace", icon: LayoutGrid },
    { href: "/stack", label: "My Stack", icon: Layers },
    { href: "/brain", label: "Brain", icon: Network },
    { href: "/learn", label: "Learn", icon: GraduationCap },
    { href: "/demos", label: "Demos", icon: PlayCircle },
    { href: "/bundles", label: "Starter Stacks", icon: Rocket },
    { href: "/scout", label: "Scout", icon: Sparkles },
  ];

  const isActive = (href: string) =>
    href === "/" ? location === "/" : location.startsWith(href);

  return (
    <div className="w-52 border-r border-sidebar-border bg-sidebar flex flex-col h-full shrink-0">
      {/* Logo */}
      <div className="h-14 flex items-center px-4 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="1" width="5" height="5" rx="1" fill="white" />
              <rect x="8" y="1" width="5" height="5" rx="1" fill="white" fillOpacity="0.6" />
              <rect x="1" y="8" width="5" height="5" rx="1" fill="white" fillOpacity="0.6" />
              <rect x="8" y="8" width="5" height="5" rx="1" fill="white" />
            </svg>
          </div>
          <div>
            <span className="font-semibold text-[15px] text-foreground tracking-tight leading-none block">Stackyard</span>
            <span className="text-[9px] text-muted-foreground tracking-wide leading-none mt-0.5 block">Your entire stack</span>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        {links.map((link) => {
          const Icon = link.icon;
          const active = isActive(link.href);
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer",
                  active
                    ? "bg-white/8 text-white font-medium"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                )}
              >
                <Icon className={cn("w-4 h-4 shrink-0", active ? "text-white" : "text-muted-foreground")} />
                <span>{link.label}</span>
                {link.label === "Scout" && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="px-2 py-3 border-t border-sidebar-border">
        <Link href="/settings">
          <div
            className={cn(
              "flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors cursor-pointer",
              location.startsWith("/settings")
                ? "bg-white/8 text-white font-medium"
                : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
            )}
          >
            <Settings className={cn("w-4 h-4 shrink-0", location.startsWith("/settings") ? "text-white" : "text-muted-foreground")} />
            <span>Settings</span>
          </div>
        </Link>
      </div>
    </div>
  );
}
