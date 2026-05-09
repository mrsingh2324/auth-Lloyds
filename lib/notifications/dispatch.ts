import { prisma } from "@/lib/db/prisma";
import { redis } from "@/lib/redis/client";
import { sendEmail } from "./email";
import { sendWhatsAppAlert } from "./whatsapp";
import type { LeadStatus } from "@prisma/client";

export async function fireStaffNotification(
  leadId: string,
  status: LeadStatus,
  reason?: string
) {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
    include: { business: true, conversation: true }
  });
  if (!lead) return;

  const rateKey = `notify:${lead.conversationId}`;
  const recent = await redis.set(rateKey, "1", "EX", 1800, "NX");
  if (!recent) return;

  const label = status === "HOT" ? "🔥 HOT LEAD" : "⚠️ ESCALATED";
  const subject = `${label}: ${lead.name ?? "Unknown"}`;
  const html = `
    <h2>${subject}</h2>
    <p><strong>Name:</strong> ${lead.name ?? "(not provided)"}</p>
    <p><strong>Phone:</strong> ${lead.phone ?? "(not provided)"}</p>
    <p><strong>Service:</strong> ${lead.serviceInterest ?? "(not provided)"}</p>
    ${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
    <p><a href="${process.env.NEXTAUTH_URL}/dashboard/conversations/${lead.conversationId}">
      View conversation →
    </a></p>
  `;

  const tasks: Promise<unknown>[] = [];

  if (lead.business.notifyEmails.length > 0) {
    tasks.push(sendEmail(lead.business.notifyEmails, subject, html).catch(console.error));
  }

  if (lead.business.notifyWhatsapp) {
    const wa = `${status === "HOT" ? "🔥 HOT" : "⚠️"} ${lead.name ?? "Lead"} interested in ${lead.serviceInterest ?? "service"}. Phone: ${lead.phone ?? "n/a"}.`;
    tasks.push(
      sendWhatsAppAlert(lead.business.notifyWhatsapp, wa).catch(console.error)
    );
  }

  await Promise.allSettled(tasks);
}
