import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) redirect("/onboarding");

  const since = new Date(Date.now() - 30 * 86400000);

  const [totalLeads, hotLeads, waitingHuman, recentLeads] = await Promise.all([
    prisma.lead.count({ where: { businessId, createdAt: { gte: since } } }),
    prisma.lead.count({ where: { businessId, status: "HOT", createdAt: { gte: since } } }),
    prisma.conversation.count({ where: { businessId, status: "WAITING_HUMAN" } }),
    prisma.lead.findMany({
      where: { businessId, createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { conversation: true }
    })
  ]);

  let avgResponseSec = 0;
  try {
    const rows = await prisma.$queryRaw<Array<{ avg_seconds: number }>>`
      SELECT AVG(EXTRACT(EPOCH FROM (m_out."sentAt" - m_in."sentAt")))::float AS avg_seconds
      FROM "Conversation" c
      JOIN LATERAL (
        SELECT * FROM "Message" m
        WHERE m."conversationId" = c.id AND m.direction = 'INBOUND'
        ORDER BY m."sentAt" ASC LIMIT 1
      ) m_in ON true
      JOIN LATERAL (
        SELECT * FROM "Message" m
        WHERE m."conversationId" = c.id AND m.direction = 'OUTBOUND' AND m."sentAt" > m_in."sentAt"
        ORDER BY m."sentAt" ASC LIMIT 1
      ) m_out ON true
      WHERE c."businessId" = ${businessId} AND c."createdAt" >= ${since}
    `;
    avgResponseSec = rows[0]?.avg_seconds ?? 0;
  } catch {
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Last 30 days</p>
      </div>

      <MetricCards
        totalLeads={totalLeads}
        hotLeads={hotLeads}
        avgResponseSec={avgResponseSec}
        waitingHuman={waitingHuman}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Leads</CardTitle>
        </CardHeader>
        <CardContent>
          {recentLeads.length === 0 ? (
            <p className="text-sm text-muted-foreground">No leads yet — they appear once DMs start coming in.</p>
          ) : (
            <div className="space-y-2">
              {recentLeads.map((l) => (
                <Link
                  key={l.id}
                  href={`/dashboard/conversations/${l.conversationId}`}
                  className="flex items-center justify-between rounded-md border p-3 hover:bg-muted/50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium">{l.name ?? "Anonymous"}</p>
                    <p className="text-xs text-muted-foreground">{l.serviceInterest ?? "—"}</p>
                  </div>
                  <Badge variant={l.status as any}>{l.status}</Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
