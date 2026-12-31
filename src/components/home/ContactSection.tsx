"use client";

import { useEffect, useRef, useState } from "react";
import { NEED_SERVICE_MAP } from "@/content/home-faq-contact";
import {
  toggleNeedSelection,
  validateHomeInquiry,
  type ProjectInquiry,
} from "@/lib/home-inquiry";
import { useReveal } from "@/hooks/useReveal";
import { ContactFormFields } from "./ContactFormFields";
import { ContactReceipt } from "./ContactReceipt";

const EMPTY_FORM: ProjectInquiry = {
  name: "",
  email: "",
  phone: "",
  organisation: "",
  needs: [],
  message: "",
  timeline: "Not sure yet",
  company_website: "",
};

function resolveSubmitError(status: number): string {
  if (status === 429) {
    return "Too many inquiries were sent recently. Please wait a little while and try again.";
  }
  if (status === 400) {
    return "Please double-check your name, email, and project message (at least 20 characters).";
  }
  return "We could not send your inquiry right now. Please try again in a moment.";
}

export function ContactSection({
  prefilledNeed,
  onClearPrefill,
}: {
  prefilledNeed: string | null;
  onClearPrefill: () => void;
}) {
  const [form, setForm] = useState<ProjectInquiry>(EMPTY_FORM);
  const [errors, setErrors] = useState<Partial<Record<keyof ProjectInquiry, string>>>({});
  const [submitted, setSubmitted] = useState<ProjectInquiry | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [appliedPrefill, setAppliedPrefill] = useState<string | null>(null);
  const startedAt = useRef(0);
  const { ref, isVisible } = useReveal();

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  if (prefilledNeed !== appliedPrefill) {
    setAppliedPrefill(prefilledNeed);
    if (prefilledNeed) {
      setSubmitted(null);
      setForm((prev) => ({ ...prev, needs: prev.needs.includes(prefilledNeed) ? prev.needs : [...prev.needs, prefilledNeed] }));
    }
  }

  useEffect(() => {
    if (prefilledNeed) onClearPrefill();
  }, [prefilledNeed, onClearPrefill]);

  const handleFieldChange = (field: keyof ProjectInquiry, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateHomeInquiry(form);
    if (!validation.valid) { setErrors(validation.errors); return; }
    setErrors({}); setSubmitError(null); setSubmitting(true);
    const services = form.needs.map((label) => NEED_SERVICE_MAP[label]).filter(Boolean);

    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(), email: form.email.trim(),
          phone: form.phone.trim(), organisation: form.organisation.trim(),
          services, message: form.message.trim(), timeline: form.timeline,
          company_website: form.company_website, startedAt: startedAt.current,
        }),
      });
      if (!response.ok) {
        setSubmitError(resolveSubmitError(response.status));
        return;
      }
      setSubmitted({ ...form });
    } catch {
      setSubmitError("We could not reach the server. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setSubmitError(null);
    startedAt.current = Date.now();
  };

  return (
    <section
      id="contact"
      className="scroll-mt-[72px] relative bg-white py-16 sm:py-24 border-t border-slate-900/7 overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-8%] w-[520px] h-[520px] rounded-full opacity-45"
        style={{ background: "radial-gradient(circle, rgba(191,219,254,0.65) 0%, rgba(251,251,253,0) 72%)", filter: "blur(48px)" }}
      />

      <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div
          ref={ref}
          className={`grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start reveal-base ${
            isVisible ? "is-visible" : ""
          }`}
        >
          <div className="lg:col-span-5">
            <p className="text-[13px] font-medium text-[#2563EB] mb-3">
              Start a conversation
            </p>
            <h2 className="font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-bold leading-[1.06] tracking-[-0.032em] text-[#0B101A]">
              Tell us what you are trying to build.
            </h2>
            <p className="mt-5 text-[16px] leading-[1.64] text-[#475569] max-w-[440px]">
              Share as much or as little as you know today. We reply directly by email with clear next steps—no automated sales sequences.
            </p>
            <div className="mt-10 pt-8 border-t border-slate-900/10 space-y-4 text-[14px] text-[#334155]">
              <div>
                <p className="font-semibold text-[#0B101A]">Direct builder reply</p>
                <p className="text-[#64748B] mt-0.5">
                  Your note goes straight to the founder scoping and engineering your project.
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#0B101A]">Clear written scope</p>
                <p className="text-[#64748B] mt-0.5">
                  We outline options, trade-offs, timeline, and upfront cost before you commit.
                </p>
              </div>
              {process.env.NEXT_PUBLIC_CONTACT_EMAIL && (
                <div>
                  <a
                    href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}`}
                    className="font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors no-underline"
                  >
                    {process.env.NEXT_PUBLIC_CONTACT_EMAIL}
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[28px] border border-slate-900/9 bg-[#F8F9FB] p-6 sm:p-10 shadow-[0_24px_56px_-34px_rgba(15,23,42,0.16)]">
              {submitted ? (
                <ContactReceipt submitted={submitted} onReset={handleReset} />
              ) : (
                <ContactFormFields
                  form={form}
                  errors={errors}
                  submitting={submitting}
                  submitError={submitError}
                  onFieldChange={handleFieldChange}
                  onNeedToggle={(option) =>
                    setForm((prev) => ({
                      ...prev,
                      needs: toggleNeedSelection(prev.needs, option),
                    }))
                  }
                  onSubmit={handleSubmit}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
