import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { invalidateFAQCache } from "@/lib/rules/matcher";
import { z } from "zod";

const createSchema = z.object({
  question: z.string().min(1).max(500),
  answer: z.string().min(1).max(2000),
  keywords: z.array(z.string().min(1).max(100)).min(1).max(20)
});

export async function GET(req: NextRequest) {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const faqs = await prisma.fAQ.findMany({
    where: { businessId },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json(faqs);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const faq = await prisma.fAQ.create({
    data: { ...parsed.data, businessId }
  });

  await invalidateFAQCache(businessId);
  return NextResponse.json(faq, { status: 201 });
}
