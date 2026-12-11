import {
  recordDeliveryEvent,
  verifyDeliveryWebhook,
} from "@/lib/recruitment-webhooks";
import { revalidateRecruitmentAdmin } from "@/logic/cache";
import { PayloadError, readBoundedBytes } from "@/logic/http";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  if (!secret) {
    return Response.json(
      { error: "Webhook is not configured." },
      { status: 503 },
    );
  }
  let body: Buffer;
  try {
    body = await readBoundedBytes(request, 65536);
  } catch (error) {
    const status = error instanceof PayloadError ? error.status : 400;
    const msg = status === 413 ? "Payload too large." : "Missing payload.";
    return Response.json({ error: msg }, { status });
  }

  let event: unknown;
  try {
    event = verifyDeliveryWebhook(
      body.toString("utf8"),
      request.headers,
      secret,
    );
  } catch {
    return Response.json(
      { error: "Invalid webhook signature." },
      { status: 400 },
    );
  }

  const id = request.headers.get("svix-id") ?? "";
  if (!id || id.length > 200) {
    return Response.json({ error: "Invalid event ID." }, { status: 400 });
  }
  try {
    await recordDeliveryEvent(id, event);
    revalidateRecruitmentAdmin([], "route");
    return Response.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "Unable to persist event. Retry later." },
      { status: 503 },
    );
  }
}
