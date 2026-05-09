import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { FAQEditor } from "@/components/dashboard/FAQEditor";

export default async function FAQsPage() {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) redirect("/onboarding");

  const faqs = await prisma.fAQ.findMany({
    where: { businessId },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">FAQ Manager</h1>
        <p className="text-muted-foreground text-sm">
          FAQs are matched first — zero AI cost, instant reply
        </p>
      </div>
      <FAQEditor initialFaqs={faqs} />
    </div>
  );
}
