import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Flame, Clock, AlertCircle } from "lucide-react";

interface MetricCardsProps {
  totalLeads: number;
  hotLeads: number;
  avgResponseSec: number;
  waitingHuman: number;
}

export function MetricCards({
  totalLeads,
  hotLeads,
  avgResponseSec,
  waitingHuman
}: MetricCardsProps) {
  const metrics = [
    {
      label: "Total Leads (30d)",
      value: totalLeads,
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      label: "Hot Leads",
      value: hotLeads,
      icon: Flame,
      color: "text-red-600",
      bg: "bg-red-50"
    },
    {
      label: "Avg Response Time",
      value: avgResponseSec > 0 ? `${Math.round(avgResponseSec)}s` : "—",
      icon: Clock,
      color: "text-green-600",
      bg: "bg-green-50"
    },
    {
      label: "Waiting for Human",
      value: waitingHuman,
      icon: AlertCircle,
      color: "text-orange-600",
      bg: "bg-orange-50"
    }
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {metrics.map((m) => (
        <Card key={m.label}>
          <CardContent className="flex items-center gap-4 p-6">
            <div className={`rounded-full p-3 ${m.bg}`}>
              <m.icon className={`h-6 w-6 ${m.color}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{m.label}</p>
              <p className="text-2xl font-bold">{m.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
