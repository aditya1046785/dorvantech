"use client";

import { ArrowUpRight, ChevronDown } from "lucide-react";
import { NEED_OPTIONS, TIMELINE_OPTIONS } from "@/content/home-faq-contact";
import { MAX_MESSAGE_LENGTH, type ProjectInquiry } from "@/lib/home-inquiry";

interface ContactFormFieldsProps {
  form: ProjectInquiry;
  errors: Partial<Record<keyof ProjectInquiry, string>>;
  submitting: boolean;
  submitError: string | null;
  onFieldChange: (field: keyof ProjectInquiry, value: string) => void;
  onNeedToggle: (option: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

function inputTone(hasError?: string) {
  return hasError
    ? "border-red-500 focus:border-red-600"
    : "border-slate-900/12 focus:border-[#2563EB]";
}

export function ContactFormFields({
  form,
  errors,
  submitting,
  submitError,
  onFieldChange,
  onNeedToggle,
  onSubmit,
}: ContactFormFieldsProps) {
  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="inquiry-company-website">Company website</label>
        <input
          id="inquiry-company-website"
          name="company_website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.company_website}
          onChange={(e) => onFieldChange("company_website", e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="inquiry-name" className="block text-[13px] font-medium text-[#0B101A] mb-1.5">
            Name <span className="text-[#64748B] font-normal">(required)</span>
          </label>
          <input
            id="inquiry-name" name="name" type="text" value={form.name}
            onChange={(e) => onFieldChange("name", e.target.value)}
            aria-invalid={Boolean(errors.name)} placeholder="Your full name"
            className={`w-full rounded-[12px] bg-white px-4 py-3 text-[14px] text-[#0B101A] placeholder:text-slate-400 border transition-colors ${inputTone(errors.name)}`}
          />
          {errors.name && <p className="mt-1.5 text-[12px] text-red-600" role="alert">{errors.name}</p>}
        </div>

        <div>
          <label htmlFor="inquiry-email" className="block text-[13px] font-medium text-[#0B101A] mb-1.5">
            Email <span className="text-[#64748B] font-normal">(required)</span>
          </label>
          <input
            id="inquiry-email" name="email" type="email" value={form.email}
            onChange={(e) => onFieldChange("email", e.target.value)}
            aria-invalid={Boolean(errors.email)} placeholder="you@company.com"
            className={`w-full rounded-[12px] bg-white px-4 py-3 text-[14px] text-[#0B101A] placeholder:text-slate-400 border transition-colors ${inputTone(errors.email)}`}
          />
          {errors.email && <p className="mt-1.5 text-[12px] text-red-600" role="alert">{errors.email}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label htmlFor="inquiry-phone" className="block text-[13px] font-medium text-[#0B101A] mb-1.5">
            Phone or WhatsApp <span className="text-[#64748B] font-normal">(optional)</span>
          </label>
          <input
            id="inquiry-phone" name="phone" type="tel" value={form.phone}
            onChange={(e) => onFieldChange("phone", e.target.value)}
            aria-invalid={Boolean(errors.phone)} placeholder="+91 98765 43210"
            className={`w-full rounded-[12px] bg-white px-4 py-3 text-[14px] text-[#0B101A] placeholder:text-slate-400 border transition-colors ${inputTone(errors.phone)}`}
          />
          {errors.phone && <p className="mt-1.5 text-[12px] text-red-600" role="alert">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="inquiry-org" className="block text-[13px] font-medium text-[#0B101A] mb-1.5">
            Organisation <span className="text-[#64748B] font-normal">(optional)</span>
          </label>
          <input
            id="inquiry-org" name="organisation" type="text" value={form.organisation}
            onChange={(e) => onFieldChange("organisation", e.target.value)}
            placeholder="Company or team name"
            className="w-full rounded-[12px] bg-white px-4 py-3 text-[14px] text-[#0B101A] placeholder:text-slate-400 border border-slate-900/12 focus:border-[#2563EB] transition-colors"
          />
        </div>
      </div>

      <div>
        <p className="text-[13px] font-medium text-[#0B101A] mb-2.5">What do you need?</p>
        <div className="flex flex-wrap gap-2">
          {NEED_OPTIONS.map(({ label }) => {
            const selected = form.needs.includes(label);
            return (
              <button
                key={label}
                type="button"
                aria-pressed={selected}
                onClick={() => onNeedToggle(label)}
                className={`px-3.5 py-2 rounded-full text-[13px] font-medium border transition-all duration-150 cursor-pointer ${
                  selected
                    ? "bg-[#0B101A] border-[#0B101A] text-white"
                    : "bg-white border-slate-900/12 text-[#334155] hover:border-slate-900/28"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="inquiry-message" className="text-[13px] font-medium text-[#0B101A]">
            Tell us about your project <span className="text-[#64748B] font-normal">(required)</span>
          </label>
          <span className="font-mono text-[11px] text-[#64748B] tabular-nums">
            {form.message.length}/{MAX_MESSAGE_LENGTH}
          </span>
        </div>
        <textarea
          id="inquiry-message"
          name="message"
          rows={4}
          maxLength={MAX_MESSAGE_LENGTH}
          value={form.message}
          onChange={(e) => onFieldChange("message", e.target.value)}
          aria-invalid={Boolean(errors.message)}
          placeholder="What are you trying to achieve? Who will use it? Is anything already in place?"
          className={`w-full rounded-[12px] bg-white px-4 py-3 text-[14px] text-[#0B101A] placeholder:text-slate-400 border transition-colors resize-y ${inputTone(errors.message)}`}
        />
        {errors.message && <p className="mt-1.5 text-[12px] text-red-600" role="alert">{errors.message}</p>}
      </div>

      <div>
        <label htmlFor="inquiry-timeline" className="block text-[13px] font-medium text-[#0B101A] mb-1.5">
          Timeline
        </label>
        <div className="relative">
          <select
            id="inquiry-timeline"
            name="timeline"
            value={form.timeline}
            onChange={(e) => onFieldChange("timeline", e.target.value)}
            className="w-full appearance-none rounded-[12px] bg-white pl-4 pr-10 py-3 text-[14px] text-[#0B101A] border border-slate-900/12 focus:border-[#2563EB] transition-colors cursor-pointer"
          >
            {TIMELINE_OPTIONS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]"
            aria-hidden="true"
          />
        </div>
      </div>

      {submitError && (
        <p className="rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700" role="alert">
          {submitError}
        </p>
      )}

      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#2563EB] text-white text-[14px] font-semibold hover:bg-[#1D4ED8] active:scale-[0.99] transition-all duration-150 shadow-[0_12px_28px_-10px_rgba(37,99,235,0.6)] cursor-pointer disabled:opacity-60"
        >
          <span>{submitting ? "Sending project details…" : "Send project details"}</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
        <p className="mt-3 text-center text-[12px] text-[#64748B]">
          We reply by email. Your details are used only to respond to your inquiry.
        </p>
      </div>
    </form>
  );
}
