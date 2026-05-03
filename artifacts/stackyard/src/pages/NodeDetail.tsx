import { useGetBrainNode } from "@workspace/api-client-react";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Users, ExternalLink, Activity, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

// Reusing Brain component as the background, just rendering the side panel over it
import Brain from "./Brain";

export default function NodeDetail() {
  const [, params] = useRoute("/brain/:nodeId");
  const nodeId = params?.nodeId || "";

  const { data: node, isLoading } = useGetBrainNode(nodeId, {
    query: { enabled: !!nodeId, queryKey: ['/api/brain/nodes', nodeId] }
  });

  return (
    <div className="flex h-full relative">
      {/* Background Graph */}
      <div className="flex-1 relative">
        <Brain />
        {/* Overlay to dim background */}
        <div className="absolute inset-0 bg-background/40 backdrop-blur-[2px] z-20 pointer-events-none" />
      </div>

      {/* Slide-out Panel */}
      <div className="w-[450px] bg-card border-l border-border flex flex-col z-30 shadow-2xl relative">
        {isLoading ? (
          <div className="p-6 space-y-6">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : !node ? (
          <div className="p-6 text-center text-muted-foreground">Node not found</div>
        ) : (
          <>
            <div className="p-6 border-b border-border">
              <Link href="/brain">
                <Button variant="ghost" size="sm" className="mb-4 text-muted-foreground hover:text-foreground -ml-3">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back to full graph
                </Button>
              </Link>
              <div className="flex items-center gap-4 mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  node.logoUrl ? 'bg-white p-1.5' :
                  node.type === 'tool' ? 'bg-primary/20 text-primary' :
                  node.type === 'team' ? 'bg-blue-500/20 text-blue-500' :
                  'bg-amber-500/20 text-amber-500'
                }`}>
                  {node.logoUrl ? (
                    <img src={node.logoUrl} alt={node.label} className="w-full h-full object-contain" />
                  ) : (
                    <span className="font-bold text-xl font-display">{node.label[0]}</span>
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold font-display text-foreground">{node.label}</h2>
                  <Badge variant="secondary" className="font-mono text-[10px] mt-1 capitalize">
                    {node.type}
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {node.description || "No description available for this node."}
              </p>
              
              {node.launchUrl && (
                <Button className="w-full mt-6 bg-primary hover:bg-primary/90 text-primary-foreground">
                  Launch {node.label} <ExternalLink className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>

            <ScrollArea className="flex-1 p-6">
              <div className="space-y-8 pb-10">
                {node.owner && (
                  <section>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4" /> Ownership
                    </h3>
                    <div className="bg-background border border-border rounded-lg p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                        {node.owner.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div className="text-sm font-medium text-foreground">{node.owner}</div>
                    </div>
                  </section>
                )}

                {node.users && node.users.length > 0 && (
                  <section>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4" /> Core Users ({node.users.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {node.users.map(u => (
                        <Badge key={u} variant="outline" className="bg-background border-border text-foreground">
                          {u}
                        </Badge>
                      ))}
                    </div>
                  </section>
                )}

                {node.connectedNodes && node.connectedNodes.length > 0 && (
                  <section>
                    <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Activity className="w-4 h-4" /> Integrates With
                    </h3>
                    <div className="space-y-2">
                      {node.connectedNodes.map(n => (
                        <Link key={n} href={`/brain/${n}`}>
                          <div className="text-sm text-foreground bg-background border border-border p-2 rounded cursor-pointer hover:border-primary/50 hover:text-primary transition-colors">
                            {n}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </ScrollArea>
          </>
        )}
      </div>
    </div>
  );
}
