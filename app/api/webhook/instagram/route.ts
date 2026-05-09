import { NextRequest, NextResponse } from "next/server";
import { verifyHmacSignature } from "@/lib/instagram/webhook";
import { redis } from "@/lib/redis/client";
import { fixedWindow } from "@/lib/utils/rate-limiter";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.INSTAGRAM_VERIFY_TOKEN) {
    console.log("✅ Instagram webhook verified");
    return new NextResponse(challenge, { status: 200 });
  }

  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(req: NextRequest) {
  // Rate limit: 60 POST requests per minute per IP (protects against replay floods)
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const allowed = await fixedWindow(`webhook:ip:${ip}`, 60, 60);
  if (!allowed) {
    return new NextResponse("Too Many Requests", { status: 429 });
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-hub-signature-256") ?? "";

  if (!verifyHmacSignature(rawBody, signature)) {
    console.warn("⚠️ Invalid HMAC signature, rejecting webhook");
    return new NextResponse("Forbidden", { status: 403 });
  }

  let body: any;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return new NextResponse("Bad Request", { status: 400 });
  }

  for (const entry of body.entry ?? []) {
    for (const messaging of entry.messaging ?? []) {
      if (!messaging.message?.text) continue;

      const messageId = messaging.message?.mid;
      if (messageId) {
        const dedupKey = `dm:dedup:${messageId}`;
        const isNew = await redis.set(dedupKey, "1", "EX", 5, "NX");
        if (!isNew) continue;
      }

      await redis.lpush(
        "dm:queue",
        JSON.stringify({
          senderId: messaging.sender?.id,
          recipientId: messaging.recipient?.id,
          messageText: messaging.message?.text,
          timestamp: messaging.timestamp,
          messageId
        })
      );
    }
  }

  return NextResponse.json({ ok: true });
}
