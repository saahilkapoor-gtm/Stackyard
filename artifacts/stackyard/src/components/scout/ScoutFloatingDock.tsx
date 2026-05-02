import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { ScoutPanel } from "./ScoutPanel";
import { useLocation } from "wouter";

export function ScoutFloatingDock() {
  const [isOpen, setIsOpen] = useState(false);
  const [location] = useLocation();

  if (location === "/scout") return null;

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-[400px] h-[600px] z-50 rounded-2xl overflow-hidden shadow-2xl border border-white/10"
          >
            <ScoutPanel onClose={() => setIsOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-card border border-accent/30 shadow-[0_0_20px_rgba(94,234,212,0.2)] flex items-center justify-center z-50 group hover:border-accent transition-colors"
        data-testid="button-scout-dock"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-foreground" />
        ) : (
          <motion.div
            animate={{ scale: [0.97, 1.03, 0.97] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          >
            <Sparkles className="w-6 h-6 text-accent group-hover:text-accent-foreground transition-colors" />
          </motion.div>
        )}
      </motion.button>
    </>
  );
}
