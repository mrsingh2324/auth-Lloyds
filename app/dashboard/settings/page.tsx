import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { SettingsForm } from "@/components/dashboard/SettingsForm";

export default async function SettingsPage() {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) redirect("/onboarding");

  const business = await prisma.business.findUnique({
    where: { id: businessId },
    select: {
      name: true,
      tone: true,
      offHoursMessage: true,
      escalationKeywords: true,
      notifyEmails: true,
      notifyWhatsapp: true,
      hours: true,
      services: true,
      sheetId: true
    }
  });

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm">
          Configure your business profile and notification preferences
        </p>
      </div>
      <SettingsForm initialData={business as any} />
    </div>
  );
}
