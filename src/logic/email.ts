import "server-only";
import { Resend } from "resend";

export type EmailPayload = {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
};

export async function sendResendEmail(
  payload: EmailPayload,
  apiKey = process.env.RESEND_API_KEY,
): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (!apiKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }
  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send(payload);
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, id: data?.id };
}
