import { ScoutPanel } from "@/components/scout/ScoutPanel";

export default function Scout() {
  return (
    <div className="h-full w-full bg-background flex justify-center pt-8 pb-0">
      <div className="w-full max-w-4xl h-full shadow-2xl rounded-t-2xl overflow-hidden border border-border border-b-0">
        <ScoutPanel className="h-full" />
      </div>
    </div>
  );
}
