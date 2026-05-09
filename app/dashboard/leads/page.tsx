import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { LeadTable } from "@/components/dashboard/LeadTable";
import { Suspense } from "react";

export default async function LeadsPage({
  searchParams
}: {
  searchParams: { status?: string };
}) {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) redirect("/onboarding");

  const where: any = { businessId };
  if (searchParams.status) where.status = searchParams.status;

  const leads = await prisma.lead.findMany({
    where,
    include: { conversation: true },
    orderBy: { updatedAt: "desc" },
    take: 100
  });

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Leads</h1>
        <p className="text-muted-foreground text-sm">{leads.length} leads found</p>
      </div>
      <Suspense>
        <LeadTable leads={leads as any} />
      </Suspense>
    </div>
  );
}
