import { prisma } from "@/lib/db/prisma";
import { sendReply } from "./sender";
import { saveMessage } from "./conversations";
import type { Business, Conversation } from "@prisma/client";

const HANDOFF_MSG =
  "I'll connect you with our team right away. They'll reach out to you shortly!";

export async function handleHandoff(
  conversation: Conversation,
  business: Business,
  senderId: string,
  reason: "ESCALATION_KEYWORD" | "LOW_CONFIDENCE"
) {
  await sendReply(senderId, HANDOFF_MSG, business.accessToken);
  await saveMessage(conversation.id, "OUTBOUND", HANDOFF_MSG, "HANDOFF");

  await prisma.conversation.update({
    where: { id: conversation.id },
    data: { status: "WAITING_HUMAN", handoffAt: new Date() }
  });

  await prisma.lead
    .update({
      where: { conversationId: conversation.id },
      data: { status: "ESCALATED" }
    })
    .catch(() => {});

  const lead = await prisma.lead.findUnique({ where: { conversationId: conversation.id } });
  if (lead) {
    const { fireStaffNotification } = await import("@/lib/notifications/dispatch");
    await fireStaffNotification(lead.id, "ESCALATED", reason);
  }
}
