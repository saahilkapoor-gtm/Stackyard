import { useState, useEffect, useRef } from "react";
import { useScoutChat } from "@workspace/api-client-react";
import { ScoutTextReveal } from "./ScoutTextReveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Send, X, ExternalLink } from "lucide-react";
import { ProductInsight, Product } from "@workspace/api-client-react/src/generated/api.schemas";
import { Link } from "wouter";

interface ScoutPanelProps {
  insights?: ProductInsight;
  onClose?: () => void;
  className?: string;
  embedded?: boolean;
}

interface Message {
  id: string;
  role: "scout" | "user";
  text: string;
  products?: Product[];
}

export function ScoutPanel({ insights, onClose, className = "", embedded = false }: ScoutPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "greeting",
      role: "scout",
      text: "Hey — I'm Scout. I've already read up on Ardent Robotics. What are we figuring out today?",
    }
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
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    scoutChat.mutate(
      { data: { message: input } },
      {
        onSuccess: (data) => {
          setMessages(prev => [
            ...prev,
            { id: Date.now().toString(), role: "scout", text: data.reply, products: data.suggestedProducts }
          ]);
        }
      }
    );
  };

  return (
    <div className={`flex flex-col bg-card/80 backdrop-blur-xl border-l border-border h-full ${className}`}>
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <motion.div
            animate={{ scale: [0.97, 1.03, 0.97] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center border border-accent/50 shadow-[0_0_15px_rgba(94,234,212,0.3)]"
          >
            <Sparkles className="w-4 h-4 text-accent" />
          </motion.div>
          <div>
            <h3 className="font-semibold text-sm text-foreground">Scout</h3>
            <p className="text-xs text-accent">AI Agent</p>
          </div>
        </div>
        {!embedded && onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 rounded-full">
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {insights && (
          <div className="mb-6 space-y-4">
            <div className="bg-card/50 border border-border rounded-lg p-4">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">What it does for Ardent</h4>
              <p className="text-sm text-foreground">{insights.whatItDoesForYou}</p>
            </div>
            <div className="bg-card/50 border border-border rounded-lg p-4">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Integration</h4>
              <p className="text-sm text-foreground">{insights.whatItIntegratesWith}</p>
            </div>
            <div className="bg-card/50 border border-border rounded-lg p-4">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Replaces</h4>
              <p className="text-sm text-foreground">{insights.whatItReplaces}</p>
            </div>
            <div className="bg-card/50 border border-accent/30 rounded-lg p-4 flex items-center justify-between">
              <h4 className="text-xs font-semibold text-accent uppercase tracking-wider">Ardent Fit Score</h4>
              <span className="text-lg font-mono font-bold text-accent">{insights.fitScore}/100</span>
            </div>
          </div>
        )}

        <div className="space-y-6">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-none"
                      : "bg-card border border-border text-foreground rounded-bl-none"
                  }`}
                >
                  {msg.role === "scout" && msg.id !== "greeting" ? (
                    <ScoutTextReveal text={msg.text} />
                  ) : (
                    msg.text
                  )}
                </div>
                
                {msg.products && msg.products.length > 0 && (
                  <div className="mt-3 flex flex-col gap-2 w-full max-w-[85%]">
                    {msg.products.map(p => (
                      <Link key={p.id} href={`/product/${p.slug}`}>
                        <div className="flex items-center gap-3 p-3 rounded-lg border border-border bg-card/50 hover:bg-card/80 hover:border-primary/50 transition-colors cursor-pointer group">
                          {p.logoUrl ? (
                            <img src={p.logoUrl} alt={p.name} className="w-8 h-8 rounded-md bg-white p-1" />
                          ) : (
                            <div className="w-8 h-8 rounded-md bg-primary/20 flex items-center justify-center text-primary font-bold">{p.name[0]}</div>
                          )}
                          <div className="flex-1">
                            <h4 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors flex items-center gap-1">
                              {p.name} <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </h4>
                            <p className="text-xs text-muted-foreground line-clamp-1">{p.tagline}</p>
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
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 text-accent text-sm">
              <Sparkles className="w-4 h-4 animate-spin" /> Scout is thinking...
            </motion.div>
          )}
        </div>
      </ScrollArea>

      <form onSubmit={handleSubmit} className="p-4 border-t border-border bg-background/50">
        <div className="relative flex items-center">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Scout about tools..."
            className="pr-12 bg-card border-border focus-visible:ring-accent"
            disabled={scoutChat.isPending}
            data-testid="input-scout-chat"
          />
          <Button
            type="submit"
            size="icon"
            variant="ghost"
            className="absolute right-1 h-8 w-8 text-muted-foreground hover:text-accent"
            disabled={!input.trim() || scoutChat.isPending}
            data-testid="button-send-scout"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
