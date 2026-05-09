import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";

export async function GET(req: NextRequest) {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const take = Math.min(Number(searchParams.get("take") ?? 100), 200);

  const where: any = { businessId };
  if (status) where.status = status;

  const leads = await prisma.lead.findMany({
    where,
    include: { conversation: true },
    orderBy: { updatedAt: "desc" },
    take
  });

  return NextResponse.json(leads);
}
