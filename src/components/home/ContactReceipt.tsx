"use client";

import { CheckCircle2 } from "lucide-react";
import type { ProjectInquiry } from "@/lib/home-inquiry";

export function ContactReceipt({
  submitted,
  onReset,
}: {
  submitted: ProjectInquiry;
  onReset: () => void;
}) {
  return (
    <div data-testid="inquiry-confirmation" className="py-6 animate-panel-enter">
      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mb-5">
        <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="font-display text-[26px] font-bold tracking-[-0.025em] text-[#0B101A]">
        Thank you, {submitted.name}.
      </h3>
      <p className="mt-2.5 text-[15px] leading-[1.64] text-[#475569] max-w-[500px]">
        Your project details have been sent. We will reply to{" "}
        <strong className="font-medium text-[#0B101A]">{submitted.email}</strong>{" "}
        with thoughts on approach and next steps.
      </p>

      <dl className="mt-7 pt-6 border-t border-slate-900/10 space-y-3 text-[14px]">
        {submitted.organisation.trim() && (
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-[#64748B]">Organisation</dt>
            <dd className="font-medium text-[#0B101A]">{submitted.organisation}</dd>
          </div>
        )}
        <div className="flex flex-wrap justify-between gap-2">
          <dt className="text-[#64748B]">Timeline</dt>
          <dd className="font-medium text-[#0B101A]">{submitted.timeline}</dd>
        </div>
        {submitted.needs.length > 0 && (
          <div className="flex flex-wrap justify-between gap-2">
            <dt className="text-[#64748B]">Focus areas</dt>
            <dd className="font-medium text-[#0B101A] text-right max-w-[360px]">
              {submitted.needs.join(" · ")}
            </dd>
          </div>
        )}
      </dl>

      <button
        type="button"
        onClick={onReset}
        className="mt-7 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B101A] text-white text-[13px] font-medium hover:bg-[#1E293B] transition-colors cursor-pointer"
      >
        Send another inquiry
      </button>
    </div>
  );
}
