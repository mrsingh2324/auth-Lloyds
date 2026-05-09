"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Lead, Conversation } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";

type LeadWithConvo = Lead & { conversation: Conversation };

const STATUS_FILTERS = ["ALL", "NEW", "WARM", "HOT", "ESCALATED", "RESOLVED"] as const;

export function LeadTable({ leads }: { leads: LeadWithConvo[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const filter = params.get("status") ?? "ALL";

  const filterBy = (status: string) => {
    const q = new URLSearchParams(params.toString());
    if (status === "ALL") q.delete("status");
    else q.set("status", status);
    router.push(`?${q.toString()}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((s) => (
          <Button
            key={s}
            size="sm"
            variant={filter === s ? "default" : "outline"}
            onClick={() => filterBy(s)}
          >
            {s}
          </Button>
        ))}
      </div>

      <div className="rounded-md border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="p-3 text-left font-medium">Name</th>
              <th className="p-3 text-left font-medium">Phone</th>
              <th className="p-3 text-left font-medium">Service</th>
              <th className="p-3 text-left font-medium">Status</th>
              <th className="p-3 text-left font-medium">Updated</th>
              <th className="p-3 text-left font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {leads.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted-foreground">
                  No leads found
                </td>
              </tr>
            ) : (
              leads.map((l) => (
                <tr key={l.id} className="border-b hover:bg-muted/25 transition-colors">
                  <td className="p-3 font-medium">{l.name ?? "—"}</td>
                  <td className="p-3 text-muted-foreground">{l.phone ?? "—"}</td>
                  <td className="p-3 max-w-[200px] truncate">{l.serviceInterest ?? "—"}</td>
                  <td className="p-3">
                    <Badge variant={l.status as any}>{l.status}</Badge>
                  </td>
                  <td className="p-3 text-muted-foreground text-xs">
                    {formatDistanceToNow(new Date(l.updatedAt), { addSuffix: true })}
                  </td>
                  <td className="p-3">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() =>
                        router.push(`/dashboard/conversations/${l.conversationId}`)
                      }
                    >
                      View
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
