import { z } from "zod";

const mailbox = z.string().trim().max(254).email();
const line = (value: string) =>
  value
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char]!,
  );

export const reviewEmailPayloadSchema = z.object({
  from: z.string().min(1).max(320),
  to: mailbox,
  reply_to: mailbox,
  subject: z.string().min(1).max(200),
  text: z.string().min(1).max(10000),
  html: z.string().min(1).max(20000),
});
export type ReviewEmailPayload = z.infer<typeof reviewEmailPayloadSchema>;

export function reviewEmailSettings(
  environment: Record<string, string | undefined>,
) {
  const configured = environment.APPLICATION_FROM_EMAIL?.trim() ?? "";
  const from = configured.match(/^[^<>\r\n]*<([^<>]+)>$/)?.[1] ?? configured;
  const sender = mailbox.safeParse(from);
  const reply = mailbox.safeParse(environment.APPLICATION_REPLY_TO);
  if (
    !environment.RESEND_API_KEY?.trim() ||
    !sender.success ||
    !reply.success ||
    /[\r\n]/.test(configured)
  )
    return {
      error:
        "Configure Resend, a valid company sender and a monitored reply-to address before sending.",
    };
  if (sender.data.toLowerCase().endsWith("@resend.dev"))
    return {
      error:
        "Use a company email address on your verified Resend domain before sending to applicants.",
    };
  if (
    !/^[a-f0-9]{64}$/i.test(
      environment.RECRUITMENT_SUPPRESSION_KEY?.trim() ||
        environment.AUTH_ENCRYPTION_KEY ||
        "",
    )
  )
    return {
      error: "Configure a stable recruitment suppression key before sending.",
    };
  return {
    from: `DORVANTECH Recruitment <${sender.data}>`,
    replyTo: reply.data,
  };
}

export function buildReviewEmail(
  applicant: { name: string; email: string; registration: string },
  title: string,
  settings: { from: string; replyTo: string },
): ReviewEmailPayload {
  const name = line(applicant.name) || "Applicant";
  const role = line(title);
  const registration = line(applicant.registration);
  if (!role || !registration)
    throw new Error("Application number and role are required.");
  const paragraphs = [
    `Dear ${name},`,
    `Thank you for your interest in the ${role} position at DORVANTECH.`,
    `Application number: ${registration}\nPosition: ${role}`,
    "Your application is currently under review. Our recruitment team is assessing your application and qualifications against the requirements of the role.",
    "We will inform you by email when there is an update on your application or if we need any additional information. No action is required from you at this stage.",
    `If you have any questions, please reply to this email and include your application number (${registration}).`,
    "Thank you for your patience and for considering a career with DORVANTECH.",
    `Kind regards,\nRecruitment Team\nDORVANTECH\n${settings.replyTo}`,
  ];
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Application under review</title></head><body style="margin:0;background:#f4f6fa;color:#172338;font-family:Arial,Helvetica,sans-serif"><main style="max-width:600px;margin:24px auto;background:#ffffff;padding:32px 24px;border:1px solid #dbe1eb;border-radius:8px"><p style="font-size:13px;letter-spacing:1px;color:#40516b;margin:0 0 12px">DORVANTECH · RECRUITMENT</p><h1 style="font-size:24px;line-height:1.3;margin:0 0 28px">Application under review</h1>${paragraphs.map((p) => `<p style="font-size:15px;line-height:1.7;margin:0 0 20px;overflow-wrap:anywhere">${escapeHtml(p).replaceAll("\n", "<br>")}</p>`).join("")}</main></body></html>`;
  return reviewEmailPayloadSchema.parse({
    from: settings.from,
    to: applicant.email,
    reply_to: settings.replyTo,
    subject: `Application under review | ${registration} | DORVANTECH`,
    text: paragraphs.join("\n\n"),
    html,
  });
}

export function reviewEmailBlockReason(
  status: string,
  deliveryStatus?: string,
) {
  if (status !== "REVIEWING")
    return "Set the application status to Reviewing before sending this update.";
  if (
    ["BOUNCED", "COMPLAINED", "SUPPRESSED", "FAILED"].includes(
      deliveryStatus ?? "",
    )
  )
    return "The applicant's previous email has a delivery problem. Check it in Resend before contacting them again.";
  return null;
}

export const reviewEmailRequestSchema = z.object({
  id: z.string().min(1).max(100),
  version: z.coerce.number().int().positive(),
  previewToken: z.string().regex(/^[a-f0-9]{64}$/),
});

export function reviewEmailRetryAllowed(
  email: {
    status: string;
    createdAt: Date;
    attempts: number;
    lockedUntil?: Date | null;
    nextAttempt?: Date;
  },
  now = Date.now(),
) {
  return (
    email.status === "PENDING" &&
    email.attempts < 6 &&
    (!email.lockedUntil || email.lockedUntil.getTime() <= now) &&
    (!email.nextAttempt || email.nextAttempt.getTime() <= now) &&
    now - email.createdAt.getTime() < 20 * 3600000
  );
}
