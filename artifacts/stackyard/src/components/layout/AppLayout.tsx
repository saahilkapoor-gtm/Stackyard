import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { ScoutFloatingDock } from "@/components/scout/ScoutFloatingDock";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 relative min-w-0 overflow-hidden">
        <TopBar />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
        <ScoutFloatingDock />
      </div>
    </div>
  );
}
