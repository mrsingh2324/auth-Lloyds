import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  tone: z.string().max(50).optional(),
  offHoursMessage: z.string().max(500).optional(),
  escalationKeywords: z.array(z.string()).optional(),
  notifyEmails: z.array(z.string().email()).optional(),
  notifyWhatsapp: z.string().max(20).nullable().optional(),
  hours: z.record(z.string()).optional(),
  services: z.array(z.object({ name: z.string(), price: z.string() })).optional(),
  sheetId: z.string().max(200).nullable().optional()
});

export async function GET(req: NextRequest) {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const business = await prisma.business.findUnique({
    where: { id: businessId },
    select: {
      id: true,
      name: true,
      instagramPageId: true,
      hours: true,
      tone: true,
      offHoursMessage: true,
      escalationKeywords: true,
      notifyEmails: true,
      notifyWhatsapp: true,
      services: true,
      sheetId: true
    }
  });

  return NextResponse.json(business);
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const updated = await prisma.business.update({
    where: { id: businessId },
    data: parsed.data
  });

  return NextResponse.json({ ok: true, id: updated.id });
}
