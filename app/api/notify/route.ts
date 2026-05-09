import { NextRequest, NextResponse } from "next/server";
import { fireStaffNotification } from "@/lib/notifications/dispatch";
import { auth } from "@/auth";
import { z } from "zod";

const schema = z.object({
  leadId: z.string(),
  status: z.enum(["HOT", "ESCALATED"])
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!(session?.user as any)?.businessId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });

  await fireStaffNotification(parsed.data.leadId, parsed.data.status);
  return NextResponse.json({ ok: true });
}
