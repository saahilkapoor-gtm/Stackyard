import { useGetCompanySettings } from "@workspace/api-client-react";
import { Building, Users, Calendar, DollarSign, Hexagon, ShieldAlert } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";

export default function Settings() {
  const { data: settings, isLoading } = useGetCompanySettings();

  if (isLoading) {
    return (
      <div className="p-8 lg:p-12 max-w-7xl mx-auto space-y-8">
        <Skeleton className="w-48 h-8" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="w-full h-96 rounded-xl" />
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="p-8 lg:p-12 max-w-7xl mx-auto pb-24">
      <div className="mb-12">
        <h1 className="text-3xl font-bold text-foreground font-display mb-2">Company Settings</h1>
        <p className="text-muted-foreground">Manage Ardent Robotics' profile and software stack overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="bg-card/50 border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Building className="w-4 h-4" /> Company Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground font-display">{settings.name}</div>
            <div className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
              <span>{settings.industry}</span>
              <span className="w-1 h-1 rounded-full bg-border"></span>
              <span>{settings.size}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <DollarSign className="w-4 h-4" /> Total SaaS Spend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground font-mono">{settings.totalSpend}</div>
            <div className="text-sm text-muted-foreground mt-1">Estimated annual run rate</div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Calendar className="w-4 h-4" /> Next Major Renewal
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground font-mono">{settings.nextRenewal}</div>
            <div className="text-sm text-amber-500 mt-1 flex items-center gap-1">
              <ShieldAlert className="w-3 h-3" /> Requires review
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card/50 border-border">
        <CardHeader>
          <CardTitle className="text-xl font-display">Current Stack</CardTitle>
          <CardDescription>All recognized tools currently billed to Ardent Robotics.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-border hover:bg-transparent">
                  <TableHead className="font-semibold text-muted-foreground">Tool</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Category</TableHead>
                  <TableHead className="font-semibold text-muted-foreground">Owner</TableHead>
                  <TableHead className="font-semibold text-muted-foreground text-right">Monthly Cost</TableHead>
                  <TableHead className="font-semibold text-muted-foreground text-center">Usage</TableHead>
                  <TableHead className="font-semibold text-muted-foreground text-right">Renewal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {settings.currentStack.map((tool) => (
                  <TableRow key={tool.id} className="border-border hover:bg-muted/30 transition-colors">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-background border border-border flex items-center justify-center">
                          {tool.logoUrl ? (
                            <img src={tool.logoUrl} alt={tool.name} className="w-5 h-5 object-contain" />
                          ) : (
                            <Hexagon className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                        {tool.name}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{tool.category}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-[10px] font-medium text-foreground">
                          {tool.owner.split(' ').map(n => n[0]).join('')}
                        </div>
                        {tool.owner}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">${tool.monthlyCost.toLocaleString()}</TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className={`font-mono text-[10px] uppercase border-0 ${
                        tool.usageLevel === 'high' ? 'bg-green-500/10 text-green-500' :
                        tool.usageLevel === 'medium' ? 'bg-amber-500/10 text-amber-500' :
                        'bg-red-500/10 text-red-500'
                      }`}>
                        {tool.usageLevel}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">{tool.renewalDate}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
