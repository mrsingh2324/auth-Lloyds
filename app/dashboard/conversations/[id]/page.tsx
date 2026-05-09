import { prisma } from "@/lib/db/prisma";
import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { ConversationViewer } from "@/components/dashboard/ConversationViewer";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function ConversationPage({ params }: { params: { id: string } }) {
  const session = await auth();
  const businessId = (session?.user as any)?.businessId as string | undefined;
  if (!businessId) redirect("/onboarding");

  const convo = await prisma.conversation.findFirst({
    where: { id: params.id, businessId },
    include: {
      messages: { orderBy: { sentAt: "asc" } },
      lead: true
    }
  });

  if (!convo) notFound();

  return (
    <div className="flex flex-col h-full">
      <div className="border-b p-4 flex items-center gap-3">
        <Link href="/dashboard/conversations">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="font-semibold">Conversation</h1>
      </div>
      <div className="flex-1 overflow-hidden">
        <ConversationViewer convo={convo as any} />
      </div>
    </div>
  );
}
