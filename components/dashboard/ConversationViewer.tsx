import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Message, Conversation, Lead } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";

type ConvoWithMessages = Conversation & {
  messages: Message[];
  lead: Lead | null;
};

export function ConversationViewer({ convo }: { convo: ConvoWithMessages }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between border-b p-4">
        <div>
          <h2 className="font-semibold text-lg">
            {convo.lead?.name ?? "Anonymous Customer"}
          </h2>
          <p className="text-sm text-muted-foreground">IG: {convo.instagramUserId}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={convo.status as any}>{convo.status}</Badge>
          {convo.lead && (
            <Badge variant={convo.lead.status as any}>{convo.lead.status}</Badge>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {convo.messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.direction === "INBOUND" ? "justify-start" : "justify-end"}`}
          >
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                m.direction === "INBOUND"
                  ? "bg-muted text-foreground rounded-tl-sm"
                  : "bg-primary text-primary-foreground rounded-tr-sm"
              }`}
            >
              <p className="text-sm">{m.content}</p>
              <div className="mt-1 flex items-center gap-2 text-xs opacity-60">
                <span>{formatDistanceToNow(new Date(m.sentAt), { addSuffix: true })}</span>
                {m.replyType && <span>· {m.replyType}</span>}
                {m.confidence !== null && m.confidence !== undefined && (
                  <span>· {(m.confidence * 100).toFixed(0)}%</span>
                )}
              </div>
            </div>
          </div>
        ))}
        {convo.messages.length === 0 && (
          <p className="text-center text-muted-foreground py-8">No messages yet</p>
        )}
      </div>

      {convo.lead && (
        <div className="border-t p-4 bg-muted/30">
          <p className="text-xs font-medium text-muted-foreground mb-2">LEAD INFO</p>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Phone: </span>
              {convo.lead.phone ?? "—"}
            </div>
            <div>
              <span className="text-muted-foreground">Service: </span>
              {convo.lead.serviceInterest ?? "—"}
            </div>
            <div>
              <span className="text-muted-foreground">Email: </span>
              {convo.lead.email ?? "—"}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
