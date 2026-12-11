import "server-only";
import { z } from "zod";
import { SlidingWindowLimiter } from "@/lib/rate-limit";
import { sendResendEmail } from "./email";

const rateLimiter = new SlidingWindowLimiter(5, 3_600_000);

const ALLOWED_SERVICES = [
  "website",
  "custom-software",
  "ai",
  "mobile",
  "dashboard-cms",
  "integrations",
  "management",
  "unsure",
] as const;

export const inquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().max(30).optional().default(""),
  organisation: z.string().max(120).optional().default(""),
  services: z.array(z.enum(ALLOWED_SERVICES)).default([]),
  message: z.string().trim().min(20).max(2000),
  timeline: z.string().optional().default("Not sure yet"),
  company_website: z.string().optional().default(""),
  startedAt: z.number(),
});

export type InquiryOutcome =
  | { status: 200; body: { ok: true } }
  | { status: 400; body: { ok: false; errors?: unknown } }
  | { status: 429; body: { ok: false } }
  | { status: 500; body: { ok: false } };

function isBotSubmission(input: Record<string, unknown>): boolean {
  if (
    typeof input.company_website === "string" &&
    input.company_website.trim().length > 0
  ) {
    return true;
  }
  if (
    typeof input.startedAt === "number" &&
    Date.now() - input.startedAt < 3000
  ) {
    return true;
  }
  return false;
}

function formatInquiryBody(data: z.infer<typeof inquirySchema>): string {
  return [
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone || "Not provided"}`,
    `Organisation: ${data.organisation || "Not provided"}`,
    `Needs: ${data.services.length > 0 ? data.services.join(", ") : "Not selected"}`,
    `Timeline: ${data.timeline}`,
    "",
    "Message:",
    data.message,
  ].join("\n");
}

export async function processInquiry(
  json: unknown,
  ip: string,
): Promise<InquiryOutcome> {
  if (!json || typeof json !== "object" || Array.isArray(json)) {
    return { status: 400, body: { ok: false } };
  }
  if (isBotSubmission(json as Record<string, unknown>)) {
    return { status: 200, body: { ok: true } };
  }
  if (!rateLimiter.allow(ip.slice(0, 128))) {
    return { status: 429, body: { ok: false } };
  }

  const parsed = inquirySchema.safeParse(json);
  if (!parsed.success) {
    return { status: 400, body: { ok: false, errors: parsed.error.flatten() } };
  }

  const emailBody = formatInquiryBody(parsed.data);
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CONTACT_TO_EMAIL;
  const fromEmail = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey && process.env.NODE_ENV !== "production") {
    console.log("--- INQUIRY SUBMITTED (DEV FALLBACK) ---");
    console.log(emailBody);
    console.log("----------------------------------------");
    return { status: 200, body: { ok: true } };
  }
  if (!apiKey || !toEmail || !fromEmail) {
    return { status: 500, body: { ok: false } };
  }

  const sent = await sendResendEmail(
    {
      from: fromEmail,
      to: toEmail,
      replyTo: parsed.data.email,
      subject: `New project inquiry from ${parsed.data.name}`,
      text: emailBody,
    },
    apiKey,
  );
  if (!sent.ok) {
    return { status: 500, body: { ok: false } };
  }
  return { status: 200, body: { ok: true } };
}
