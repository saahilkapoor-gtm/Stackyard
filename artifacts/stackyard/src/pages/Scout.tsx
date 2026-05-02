import { ScoutPanel } from "@/components/scout/ScoutPanel";
import { motion } from "framer-motion";

export default function Scout() {
  return (
    <div className="h-full w-full relative flex justify-center items-stretch overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 bg-background" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[200px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-3xl flex flex-col h-full pt-6"
      >
        <div className="flex-1 rounded-t-2xl overflow-hidden border border-border/60 border-b-0 shadow-[0_-8px_40px_rgba(94,234,212,0.06)]">
          <ScoutPanel className="h-full" />
        </div>
      </motion.div>
    </div>
  );
}
