import { useState } from "react";
import { Search, Bell, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { CommandMenu } from "./CommandMenu";

export function TopBar() {
  const [cmdkOpen, setCmdkOpen] = useState(false);

  return (
    <>
      <header className="h-16 border-b border-border bg-background/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-40">
        <div className="flex-1 flex items-center">
          <Button 
            variant="outline" 
            className="w-64 justify-start text-muted-foreground border-border/50 bg-card/50 hover:bg-card hover:text-foreground" 
            onClick={() => setCmdkOpen(true)}
            data-testid="button-search-cmd"
          >
            <Search className="w-4 h-4 mr-2" />
            <span>Search Stackyard...</span>
            <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
              <span className="text-xs">⌘</span>K
            </kbd>
          </Button>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/scout">
            <Button variant="ghost" size="sm" className="text-accent hover:text-accent hover:bg-accent/10 border border-transparent hover:border-accent/20 transition-all">
              <Sparkles className="w-4 h-4 mr-2" />
              Ask Scout
            </Button>
          </Link>
          
          <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
            <Bell className="w-4 h-4" />
          </Button>

          <div className="flex items-center gap-3 pl-4 border-l border-border">
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">Ardent Robotics</p>
              <p className="text-xs text-muted-foreground">Pro Plan</p>
            </div>
            <div className="w-8 h-8 rounded-md bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-primary-foreground font-bold text-sm shadow-md">
              AR
            </div>
          </div>
        </div>
      </header>
      
      <CommandMenu open={cmdkOpen} setOpen={setCmdkOpen} />
    </>
  );
}
