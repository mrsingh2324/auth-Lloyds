import { prisma } from "@/lib/db/prisma";
import { redis } from "@/lib/redis/client";
import { sendReply } from "@/lib/instagram/sender";
import type { Business, Conversation } from "@prisma/client";
import type { CaptureState, ServiceItem } from "@/types";

const TTL = 86400;

export async function getOrCreateLead(conversationId: string, businessId: string) {
  return prisma.lead.upsert({
    where: { conversationId },
    create: { conversationId, businessId },
    update: {}
  });
}

export async function runLeadCaptureIfNeeded(
  conversation: Conversation,
  business: Business,
  senderId: string,
  lastInboundText: string,
  accessToken: string
) {
  const stateKey = `lead:state:${conversation.id}`;
  const state = ((await redis.get(stateKey)) ?? "IDLE") as CaptureState;
  const lead = await getOrCreateLead(conversation.id, business.id);

  if (state === "IDLE" && !lead.name) {
    try {
      await sendReply(senderId, "By the way, may I know your name?", accessToken);
      await redis.setex(stateKey, TTL, "AWAITING_NAME");
    } catch {
      // 24h window expired — skip capture silently
    }
    return;
  }

  if (state === "AWAITING_NAME") {
    await prisma.lead.update({
      where: { id: lead.id },
      data: { name: lastInboundText.slice(0, 100) }
    });
    try {
      await sendReply(
        senderId,
        `Thank you ${lastInboundText.slice(0, 50)}! Could you share your phone number so we can follow up?`,
        accessToken
      );
      await redis.setex(stateKey, TTL, "AWAITING_PHONE");
    } catch {
      await redis.del(stateKey);
    }
    return;
  }

  if (state === "AWAITING_PHONE") {
    await prisma.lead.update({
      where: { id: lead.id },
      data: { phone: lastInboundText.replace(/[^\d+]/g, "").slice(0, 20) }
    });
    const services = (business.services as ServiceItem[] | null) ?? [];
    const top3 = services
      .slice(0, 3)
      .map((s) => s.name)
      .join(", ");
    try {
      await sendReply(
        senderId,
        `Which service are you interested in?${top3 ? ` (e.g., ${top3})` : ""}`,
        accessToken
      );
      await redis.setex(stateKey, TTL, "AWAITING_SERVICE");
    } catch {
      await redis.del(stateKey);
    }
    return;
  }

  if (state === "AWAITING_SERVICE") {
    await prisma.lead.update({
      where: { id: lead.id },
      data: {
        serviceInterest: lastInboundText.slice(0, 200),
        capturedAt: new Date()
      }
    });
    await redis.setex(stateKey, TTL, "COMPLETE");

    const { syncLeadToExternals } = await import("./store");
    syncLeadToExternals(lead.id).catch((e) => console.error("Sync failed:", e));
  }
}
