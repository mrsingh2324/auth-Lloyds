import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { SetupWizard } from "@/components/onboarding/SetupWizard";
import { Zap } from "lucide-react";

export default async function OnboardingPage() {
  const session = await auth();
  if (!session) redirect("/login");

  const businessId = (session.user as any)?.businessId;
  if (businessId) redirect("/dashboard");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="w-full max-w-lg">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <div className="rounded-full bg-primary p-2">
            <Zap className="h-5 w-5 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-bold">InstaReply AI — Setup</h1>
        </div>
        <div className="bg-white rounded-xl border shadow-sm p-6">
          <SetupWizard />
        </div>
      </div>
    </div>
  );
}
