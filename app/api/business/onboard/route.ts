import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { encryptToken } from "@/lib/utils/crypto";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1).max(200),
  instagramPageId: z.string().min(1).max(100),
  accessToken: z.string().min(1).max(1000),
  hours: z.record(z.string()).optional(),
  tone: z.string().max(50).optional(),
  services: z.array(z.object({ name: z.string(), price: z.string() })).optional(),
  faqs: z
    .array(
      z.object({
        question: z.string(),
        answer: z.string(),
        keywords: z.array(z.string())
      })
    )
    .optional(),
  notifyEmails: z.array(z.string().email()).optional(),
  notifyWhatsapp: z.string().max(20).optional()
});

export async function POST(req: NextRequest) {
  const session = await auth();
  const userId = (session?.user as any)?.id as string | undefined;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const { faqs, ...businessData } = parsed.data;
  // Encrypt the page access token before persisting
  const encryptedToken = encryptToken(businessData.accessToken);

  const business = await prisma.business.upsert({
    where: { instagramPageId: businessData.instagramPageId },
    create: {
      ...businessData,
      accessToken: encryptedToken,
      hours: businessData.hours ?? {},
      notifyEmails: businessData.notifyEmails ?? []
    },
    update: {
      ...businessData,
      accessToken: encryptedToken,
      hours: businessData.hours ?? {},
      notifyEmails: businessData.notifyEmails ?? []
    }
  });

  if (faqs?.length) {
    await prisma.fAQ.createMany({
      skipDuplicates: true,
      data: faqs.map((f) => ({ ...f, businessId: business.id }))
    });
  }

  await prisma.user.update({
    where: { id: userId },
    data: { businessId: business.id, role: "OWNER" }
  });

  return NextResponse.json({ ok: true, businessId: business.id });
}
