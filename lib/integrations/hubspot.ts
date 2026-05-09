import { Client } from "@hubspot/api-client";
import { prisma } from "@/lib/db/prisma";

const client = new Client({ accessToken: process.env.HUBSPOT_API_KEY });

export async function syncLeadToHubspot(leadId: string) {
  if (process.env.ENABLE_HUBSPOT !== "true") return;

  const lead = await prisma.lead.findUnique({ where: { id: leadId } });
  if (!lead || !lead.phone) return;

  const [firstname, ...rest] = (lead.name ?? "Unknown").split(" ");
  const lastname = rest.join(" ") || "-";

  if (lead.crmId) {
    await client.crm.contacts.basicApi.update(lead.crmId, {
      properties: {
        firstname,
        lastname,
        phone: lead.phone,
        hs_lead_status: lead.status
      }
    });
  } else {
    const created = await client.crm.contacts.basicApi.create({
      properties: {
        firstname,
        lastname,
        phone: lead.phone,
        hs_lead_status: lead.status
      },
      associations: []
    } as any);
    await prisma.lead.update({
      where: { id: leadId },
      data: { crmId: created.id }
    });
  }
}
