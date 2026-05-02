import { useState } from "react";
import { Search, Bell, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { CommandMenu } from "./CommandMenu";

export function TopBar() {
  const [cmdkOpen, setCmdkOpen] = useState(false);

  return (
    <>
      <header className="h-14 border-b border-border/60 bg-background/70 backdrop-blur-xl flex items-center justify-between px-5 sticky top-0 z-40">
        <div className="flex-1 flex items-center">
          <Button
            variant="outline"
            className="w-60 justify-start text-muted-foreground border-border/50 bg-card/40 hover:bg-card/80 hover:text-foreground h-8 text-sm rounded-lg gap-2"
            onClick={() => setCmdkOpen(true)}
            data-testid="button-search-cmd"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="flex-1 text-left">Search Stackyard...</span>
            <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-0.5 rounded border border-border/60 bg-muted/50 px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
              <span className="text-xs">⌘</span>K
            </kbd>
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/scout">
            <Button
              variant="ghost"
              size="sm"
              className="text-accent hover:text-accent hover:bg-accent/10 border border-accent/20 hover:border-accent/40 hover:shadow-[0_0_12px_rgba(94,234,212,0.15)] transition-all h-8 px-3 text-sm rounded-lg"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1.5" />
              Ask Scout
            </Button>
          </Link>

          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground h-8 w-8 rounded-lg relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_4px_rgba(124,92,255,0.8)]" />
          </Button>

          <div className="flex items-center gap-2.5 pl-3 border-l border-border/60 ml-1">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-foreground leading-tight">Ardent Robotics</p>
              <p className="text-[10px] text-muted-foreground">Pro Plan</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-bold text-xs shadow-[0_0_14px_rgba(124,92,255,0.4)]">
              AR
            </div>
          </div>
        </div>
      </header>

      <CommandMenu open={cmdkOpen} setOpen={setCmdkOpen} />
    </>
  );
}
