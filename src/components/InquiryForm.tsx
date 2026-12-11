"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "@/components/Button";
import { InquiryServiceChips, InquirySuccess } from "@/components/InquiryFields";
import { useInquiryForm, validateInquiryField } from "@/hooks/useInquiryForm";

export function InquiryForm() {
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const {
    form, setForm, errors, setErrors, hasSubmitted, submitting,
    isSuccess, serverError, nameInputRef, emailInputRef, messageInputRef,
    successRef, handleBlur, toggleService, handleSubmit, resetForm,
  } = useInquiryForm();
  const firstName = form.name.trim().split(" ")[0] || "there";

  if (isSuccess) {
    return (
      <div className="inquiry-panel bg-surface border border-mist rounded-xl p-6 sm:p-8 lg:p-10 shadow-none">
        <InquirySuccess firstName={firstName} successRef={successRef} onReset={resetForm} />
      </div>
    );
  }

  return (
    <div className="inquiry-panel bg-surface border border-mist rounded-xl p-6 sm:p-8 lg:p-10 shadow-none">
      <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="company_website">Website</label>
          <input
            type="text"
            id="company_website"
            name="company_website"
            tabIndex={-1}
            autoComplete="off"
            value={form.company_website}
            onChange={(e) => setForm({ ...form, company_website: e.target.value })}
          />
        </div>

        <div className="flex flex-col">
          <label htmlFor="name" className="t-h4 !text-[15px] font-semibold mb-2">
            Name <span className="t-caption text-slate font-normal">(required)</span>
          </label>
          <input
            ref={nameInputRef}
            id="name"
            required
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={(e) => {
              const value = e.target.value;
              setForm((prev) => ({ ...prev, name: value }));
              if (hasSubmitted || errors.name) {
                setErrors((prev) => ({ ...prev, name: validateInquiryField("name", value) }));
              }
            }}
            onBlur={() => handleBlur("name")}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "name-error" : undefined}
            className={`h-[52px] rounded-sm border px-4 font-display text-[16px] text-navy bg-paper ${errors.name ? "border-danger" : "border-mist"}`}
          />
          {errors.name && <span id="name-error" className="t-caption text-danger mt-1">{errors.name}</span>}
        </div>

        <div className="flex flex-col">
          <label htmlFor="email" className="t-h4 !text-[15px] font-semibold mb-2">
            Email <span className="t-caption text-slate font-normal">(required)</span>
          </label>
          <input
            ref={emailInputRef}
            id="email"
            required
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => {
              const value = e.target.value;
              setForm((prev) => ({ ...prev, email: value }));
              if (hasSubmitted || errors.email) {
                setErrors((prev) => ({ ...prev, email: validateInquiryField("email", value) }));
              }
            }}
            onBlur={() => handleBlur("email")}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            className={`h-[52px] rounded-sm border px-4 font-display text-[16px] text-navy bg-paper ${errors.email ? "border-danger" : "border-mist"}`}
          />
          {errors.email && <span id="email-error" className="t-caption text-danger mt-1">{errors.email}</span>}
        </div>

        <div className="flex flex-col">
          <label htmlFor="phone" className="t-h4 !text-[15px] font-semibold mb-2">Phone or WhatsApp (optional)</label>
          <input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="h-[52px] rounded-sm border border-mist px-4 font-display text-[16px] text-navy bg-paper" />
        </div>

        <div className="flex flex-col">
          <label htmlFor="organisation" className="t-h4 !text-[15px] font-semibold mb-2">Organisation (optional)</label>
          <input id="organisation" type="text" autoComplete="organization" value={form.organisation} onChange={(e) => setForm({ ...form, organisation: e.target.value })} className="h-[52px] rounded-sm border border-mist px-4 font-display text-[16px] text-navy bg-paper" />
        </div>

        <InquiryServiceChips selectedServices={form.services} onToggle={toggleService} />

        <div className="flex flex-col">
          <label htmlFor="message" className="t-h4 !text-[15px] font-semibold mb-2">
            Tell us about your project <span className="t-caption text-slate font-normal">(required)</span>
          </label>
          <textarea
            ref={messageInputRef}
            id="message"
            required
            rows={5}
            maxLength={2000}
            placeholder="What are you trying to achieve? Who will use it? Is anything already in place?"
            value={form.message}
            onChange={(e) => {
              const value = e.target.value;
              setForm((prev) => ({ ...prev, message: value }));
              if (hasSubmitted || errors.message) {
                setErrors((prev) => ({ ...prev, message: validateInquiryField("message", value) }));
              }
            }}
            onBlur={() => handleBlur("message")}
            aria-invalid={!!errors.message}
            aria-describedby={errors.message ? "message-error" : undefined}
            className={`rounded-sm border p-4 font-display text-[16px] text-navy bg-paper min-h-[160px] resize-y ${errors.message ? "border-danger" : "border-mist"}`}
          />
          <div className="flex justify-between items-center mt-1">
            <div>{errors.message && <span id="message-error" className="t-caption text-danger">{errors.message}</span>}</div>
            <span className="t-caption text-slate">{form.message.length}/2000</span>
          </div>
        </div>

        <div className="flex flex-col">
          <label htmlFor="timeline" className="t-h4 !text-[15px] font-semibold mb-2">Timeline</label>
          <div className="relative">
            <select id="timeline" value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} className="w-full h-[52px] rounded-sm border border-mist px-4 font-display text-[16px] text-navy bg-paper appearance-none">
              <option value="Not sure yet">Not sure yet</option>
              <option value="As soon as possible">As soon as possible</option>
              <option value="Within 1 to 3 months">Within 1 to 3 months</option>
              <option value="3 months or more">3 months or more</option>
            </select>
            <ChevronDown size={18} aria-hidden="true" className="pointer-events-none absolute right-4 top-4 text-slate" />
          </div>
        </div>

        {serverError && (
          <div role="alert" className="rounded-md border border-danger p-4 t-small text-danger bg-danger/5">
            Something went wrong and your message was not sent. Try again
            {contactEmail ? (<>, or email us at <a href={`mailto:${contactEmail}`} className="underline font-semibold">{contactEmail}</a></>) : "."}
          </div>
        )}

        {hasSubmitted && (errors.name || errors.email || errors.message) && (
          <div role="alert" className="t-small text-danger font-medium">Check the highlighted fields and try again.</div>
        )}

        <div className="flex flex-col">
          <Button type="submit" variant="primary" disabled={submitting} className="w-full">
            {submitting ? "Sending…" : "Send project details"}
          </Button>
          <span className="t-caption text-slate mt-3 text-left">We reply by email. Your details are used only to respond to your inquiry.</span>
        </div>
      </form>
    </div>
  );
}
