import { useState } from "react";
import { Search, Bell, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { CommandMenu } from "./CommandMenu";

export function TopBar() {
  const [cmdkOpen, setCmdkOpen] = useState(false);

  return (
    <>
      <header className="h-14 border-b border-border bg-background flex items-center justify-between px-5 shrink-0">
        <div className="flex-1 flex items-center">
          <button
            onClick={() => setCmdkOpen(true)}
            className="flex items-center gap-2 w-56 h-8 px-3 rounded-lg bg-muted/60 border border-border/80 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors text-sm"
          >
            <Search className="w-3.5 h-3.5 shrink-0" />
            <span className="flex-1 text-left text-sm">Search...</span>
            <kbd className="inline-flex items-center gap-0.5 rounded border border-border/60 bg-background/60 px-1.5 font-mono text-[10px] text-muted-foreground">
              ⌘K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <Link href="/scout">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/60 gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Ask Scout
            </Button>
          </Link>

          <button className="relative w-8 h-8 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors">
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-primary" />
          </button>

          <div className="flex items-center gap-2.5 pl-3 border-l border-border ml-1">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-medium text-foreground leading-tight">Ardent Robotics</p>
              <p className="text-[10px] text-muted-foreground">Pro Plan</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-semibold text-xs">
              AR
            </div>
          </div>
        </div>
      </header>

      <CommandMenu open={cmdkOpen} setOpen={setCmdkOpen} />
    </>
  );
}
