import { redis } from "@/lib/redis/client";
import { logger } from "@/lib/utils/logger";

const WINDOW_MS = 23.5 * 60 * 60 * 1000;

export async function trackInbound(senderId: string) {
  await redis.set(`last:inbound:${senderId}`, String(Date.now()), "EX", 24 * 60 * 60);
}

export async function sendReply(recipientId: string, text: string, accessToken: string) {
  const lastInboundStr = await redis.get(`last:inbound:${recipientId}`);
  if (!lastInboundStr) {
    throw new Error(`Cannot reply to ${recipientId}: no recent inbound message`);
  }

  const elapsed = Date.now() - parseInt(lastInboundStr, 10);
  if (elapsed > WINDOW_MS) {
    throw new Error(`Cannot reply to ${recipientId}: 24-hour window expired`);
  }

  const res = await fetch("https://graph.facebook.com/v18.0/me/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      recipient: { id: recipientId },
      message: { text },
      access_token: accessToken
    })
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Instagram API error: ${err}`);
  }

  logger.info(`Reply sent to ${recipientId}`);
}
