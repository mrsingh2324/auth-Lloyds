import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export default async function ConversationsPage({
  searchParams
}: {
  searchParams: { status?: string };
}) {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) redirect("/onboarding");

  const where: any = { businessId };
  if (searchParams.status) where.status = searchParams.status;

  const conversations = await prisma.conversation.findMany({
    where,
    include: {
      lead: true,
      messages: { orderBy: { sentAt: "desc" }, take: 1 }
    },
    orderBy: { updatedAt: "desc" },
    take: 50
  });

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Conversations</h1>
        <p className="text-muted-foreground text-sm">{conversations.length} conversations</p>
      </div>

      <div className="flex gap-2">
        {["ALL", "ACTIVE", "WAITING_HUMAN", "RESOLVED"].map((s) => (
          <Link
            key={s}
            href={s === "ALL" ? "/dashboard/conversations" : `?status=${s}`}
            className="rounded-md border px-3 py-1 text-sm hover:bg-accent transition-colors"
          >
            {s}
          </Link>
        ))}
      </div>

      <div className="space-y-2">
        {conversations.length === 0 && (
          <p className="text-center text-muted-foreground py-12">No conversations yet</p>
        )}
        {conversations.map((c) => (
          <Link
            key={c.id}
            href={`/dashboard/conversations/${c.id}`}
            className="flex items-center justify-between rounded-lg border p-4 hover:bg-muted/50 transition-colors"
          >
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-sm">
                  {c.lead?.name ?? "Anonymous"}
                </span>
                <Badge variant={c.status as any}>{c.status}</Badge>
                {c.lead && (
                  <Badge variant={c.lead.status as any}>{c.lead.status}</Badge>
                )}
              </div>
              {c.messages[0] && (
                <p className="text-xs text-muted-foreground truncate">
                  {c.messages[0].direction === "INBOUND" ? "↙ " : "↗ "}
                  {c.messages[0].content}
                </p>
              )}
            </div>
            <span className="text-xs text-muted-foreground shrink-0 ml-4">
              {formatDistanceToNow(new Date(c.updatedAt), { addSuffix: true })}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
