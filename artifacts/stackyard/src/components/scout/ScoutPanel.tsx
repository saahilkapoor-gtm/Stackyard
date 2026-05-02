import { useState, useEffect, useRef } from "react";
import { useScoutChat } from "@workspace/api-client-react";
import { ScoutTextReveal } from "./ScoutTextReveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Send, X, ExternalLink, Database } from "lucide-react";
import type { ProductInsight, Product } from "@workspace/api-client-react";
import { Link } from "wouter";

interface ScoutPanelProps {
  insights?: ProductInsight;
  onClose?: () => void;
  className?: string;
  embedded?: boolean;
  connectedSources?: string[];
}

interface Message {
  id: string;
  role: "scout" | "user";
  text: string;
  products?: Product[];
  sources?: string[];
}

export function ScoutPanel({ insights, onClose, className = "", embedded = false, connectedSources = [] }: ScoutPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "greeting",
      role: "scout",
      text: "Hey — I'm Scout. I've already read up on Ardent Robotics. What are we figuring out today?",
    },
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const scoutChat = useScoutChat();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    scoutChat.mutate(
      { data: { message: input } },
      {
        onSuccess: (data) => {
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now().toString(),
              role: "scout",
              text: data.reply,
              products: data.suggestedProducts,
              sources: data.sources,
            },
          ]);
        },
      }
    );
  };

  return (
    <div className={`flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border/60 bg-card/30 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [0.95, 1.05, 0.95] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="w-8 h-8 rounded-full bg-accent/15 flex items-center justify-center border border-accent/35 shadow-[0_0_12px_rgba(94,234,212,0.25)]"
          >
            <Sparkles className="w-4 h-4 text-accent" />
          </motion.div>
          <div>
            <h3 className="font-semibold text-sm text-foreground leading-tight">Scout</h3>
            <p className="text-[10px] text-accent leading-tight">AI Agent · MCP</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {connectedSources.length > 0 && (
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <Database className="w-3 h-3" />
              {connectedSources.length} sources
            </div>
          )}
          {!embedded && onClose && (
            <Button variant="ghost" size="icon" onClick={onClose} className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground">
              <X className="w-3.5 h-3.5" />
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1" ref={scrollRef}>
        <div className="p-4 space-y-3">
          {insights && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-2 mb-5">
              {[
                { label: "What it does for Ardent", content: insights.whatItDoesForYou },
                { label: "Integration", content: insights.whatItIntegratesWith },
                { label: "Replaces", content: insights.whatItReplaces },
              ].map((item) => (
                <div key={item.label} className="bg-card/60 border border-border/50 rounded-xl p-4">
                  <h4 className="text-[9px] font-semibold text-muted-foreground uppercase tracking-widest mb-1.5">{item.label}</h4>
                  <p className="text-xs text-foreground/90 leading-relaxed">{item.content}</p>
                </div>
              ))}
              <div className="bg-gradient-to-r from-accent/8 to-primary/8 border border-accent/25 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <h4 className="text-[9px] font-semibold text-accent uppercase tracking-widest mb-0.5">Ardent Fit Score</h4>
                  <p className="text-[10px] text-muted-foreground">Based on your stack & team</p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-mono font-bold text-accent">{insights.fitScore}</span>
                  <span className="text-sm text-accent/60 font-mono">/100</span>
                </div>
              </div>
            </motion.div>
          )}

          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm shadow-[0_0_16px_rgba(124,92,255,0.3)]"
                        : "bg-card/80 border border-border/60 text-foreground rounded-bl-sm"
                    }`}
                  >
                    {msg.role === "scout" && msg.id !== "greeting" ? (
                      <ScoutTextReveal text={msg.text} />
                    ) : (
                      msg.text
                    )}
                  </div>

                  {/* Source citations */}
                  {msg.role === "scout" && msg.sources && msg.sources.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="mt-1.5 flex items-center gap-1.5 flex-wrap max-w-[88%]"
                    >
                      <span className="text-[9px] text-muted-foreground/60">Searched:</span>
                      {msg.sources.map((src) => (
                        <span
                          key={src}
                          className="inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-md bg-accent/8 border border-accent/20 text-accent/70"
                        >
                          <Database className="w-2 h-2" />
                          {src}
                        </span>
                      ))}
                    </motion.div>
                  )}

                  {msg.products && msg.products.length > 0 && (
                    <div className="mt-2 flex flex-col gap-1.5 w-full max-w-[88%]">
                      {msg.products.map((p) => (
                        <Link key={p.id} href={`/product/${p.slug}`}>
                          <div className="flex items-center gap-3 p-3 rounded-xl border border-border/50 bg-card/50 hover:bg-card/80 hover:border-primary/40 transition-all cursor-pointer group">
                            {p.logoUrl ? (
                              <img src={p.logoUrl} alt={p.name} className="w-7 h-7 rounded-lg bg-white/10 p-1 object-contain" />
                            ) : (
                              <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">
                                {p.name[0]}
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors flex items-center gap-1">
                                {p.name}
                                <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-60 transition-opacity" />
                              </h4>
                              <p className="text-[10px] text-muted-foreground truncate">{p.tagline}</p>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {scoutChat.isPending && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-start gap-2"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                >
                  <Sparkles className="w-3.5 h-3.5 text-accent" />
                </motion.div>
                <div className="text-accent text-xs flex flex-col gap-0.5">
                  <span>Scout is thinking...</span>
                  {connectedSources.length > 0 && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="text-[9px] text-muted-foreground/60"
                    >
                      Searching {connectedSources.slice(0, 3).join(", ")}{connectedSources.length > 3 ? ` +${connectedSources.length - 3} more` : ""}…
                    </motion.span>
                  )}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </ScrollArea>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-border/60 bg-background/40 backdrop-blur-sm shrink-0">
        <div className="relative flex items-center">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Scout anything about your stack..."
            className="pr-11 bg-card/60 border-border/60 focus-visible:ring-accent/50 text-sm h-10 rounded-xl"
            disabled={scoutChat.isPending}
            data-testid="input-scout-chat"
          />
          <Button
            type="submit"
            size="icon"
            variant="ghost"
            className="absolute right-1 h-8 w-8 text-muted-foreground hover:text-accent disabled:opacity-30 transition-colors"
            disabled={!input.trim() || scoutChat.isPending}
            data-testid="button-send-scout"
          >
            <Send className="w-3.5 h-3.5" />
          </Button>
        </div>
      </form>
    </div>
  );
}
