import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { 
  CommandDialog, 
  CommandEmpty, 
  CommandGroup, 
  CommandInput, 
  CommandItem, 
  CommandList 
} from "@/components/ui/command";
import { Search, Compass, Hexagon, Network, GraduationCap, Sparkles, Settings } from "lucide-react";
import { useListProducts } from "@workspace/api-client-react";

export function CommandMenu({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const [, setLocation] = useLocation();
  const { data: products } = useListProducts();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [setOpen]);

  const runCommand = (command: () => void) => {
    setOpen(false);
    command();
  };

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Pages">
          <CommandItem onSelect={() => runCommand(() => setLocation("/"))}>
            <Compass className="mr-2 h-4 w-4" />
            <span>Discover</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => setLocation("/marketplace"))}>
            <Hexagon className="mr-2 h-4 w-4" />
            <span>Marketplace</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => setLocation("/brain"))}>
            <Network className="mr-2 h-4 w-4" />
            <span>Company Brain</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => setLocation("/learn"))}>
            <GraduationCap className="mr-2 h-4 w-4" />
            <span>Learning Hub</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => setLocation("/scout"))}>
            <Sparkles className="mr-2 h-4 w-4" />
            <span>Ask Scout</span>
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => setLocation("/settings"))}>
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
          </CommandItem>
        </CommandGroup>
        
        {products && products.length > 0 && (
          <CommandGroup heading="Products">
            {products.slice(0, 5).map((product) => (
              <CommandItem 
                key={product.id} 
                onSelect={() => runCommand(() => setLocation(`/product/${product.slug}`))}
              >
                <Hexagon className="mr-2 h-4 w-4 text-muted-foreground" />
                <span>{product.name}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
