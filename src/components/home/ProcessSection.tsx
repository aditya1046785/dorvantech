"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { PROCESS_STEPS } from "@/content/home-process";
import { useReveal } from "@/hooks/useReveal";

export function ProcessSection() {
  const [activeStepId, setActiveStepId] = useState<number>(1);
  const { ref, isVisible } = useReveal();
  const activeStep = PROCESS_STEPS.find((step) => step.id === activeStepId) ?? PROCESS_STEPS[0];
  const progressPercent = ((activeStepId - 1) / (PROCESS_STEPS.length - 1)) * 100;

  return (
    <section id="process" className="scroll-mt-[72px] bg-white py-20 sm:py-28">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div
          ref={ref}
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 reveal-base ${
            isVisible ? "is-visible" : ""
          }`}
        >
          <div className="max-w-[650px]">
            <p className="text-[13px] font-medium text-[#2563EB] mb-3">How we work</p>
            <h2 className="font-display text-[clamp(2.1rem,3.8vw,3.25rem)] font-bold leading-[1.06] tracking-[-0.032em] text-[#0B101A]">
              No guesswork.
              <br />
              <span className="text-[#64748B]">Just forward progress.</span>
            </h2>
          </div>
          <p className="text-[15px] leading-[1.6] text-[#475569] max-w-[360px]">
            You will always know what is being built, why it matters, and what comes next. Select a stage to inspect it.
          </p>
        </div>

        <div className="relative mb-10">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-[22px] h-[2px] bg-slate-200"
            style={{ left: "22px", right: "calc(20% - 22px)" }}
          >
            <div
              className="h-full bg-[#2563EB] transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div
            role="tablist"
            aria-label="Project delivery stages"
            className="relative grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 md:gap-4"
          >
            {PROCESS_STEPS.map((step) => {
              const isActive = step.id === activeStepId;
              const isPast = step.id < activeStepId;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveStepId(step.id)}
                  className="group text-left flex md:flex-col items-center md:items-start gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 rounded-xl py-1"
                >
                  <span
                    className={`inline-flex items-center justify-center w-11 h-11 rounded-full font-mono text-[13px] font-medium tabular-nums shrink-0 border transition-all duration-200 ${
                      isActive
                        ? "bg-[#2563EB] border-[#2563EB] text-white shadow-[0_8px_20px_-6px_rgba(37,99,235,0.65)]"
                        : isPast
                          ? "bg-[#0B101A] border-[#0B101A] text-white"
                          : "bg-white border-slate-300 text-[#475569] group-hover:border-[#0B101A] group-hover:text-[#0B101A]"
                    }`}
                  >
                    {step.index}
                  </span>
                  <div>
                    <p
                      className={`font-display text-[15px] font-semibold transition-colors ${
                        isActive ? "text-[#0B101A]" : "text-[#475569] group-hover:text-[#0B101A]"
                      }`}
                    >
                      {step.title}
                    </p>
                    {step.optional && <p className="text-[11px] text-[#64748B]">Optional</p>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={activeStep.id}
          data-testid="process-step-panel"
          className="rounded-[28px] border border-slate-900/8 bg-[#F8F9FB] p-7 sm:p-11 animate-panel-enter"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-12">
            <div className="lg:col-span-5">
              <p className="font-mono text-[12px] text-[#2563EB] tabular-nums mb-2">
                Stage {activeStep.index} of 05
              </p>
              <h3 className="font-display text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold tracking-[-0.026em] text-[#0B101A] leading-[1.15]">
                {activeStep.headline}
              </h3>
              <p className="mt-4 text-[15px] leading-[1.66] text-[#475569]">
                {activeStep.summary}
              </p>
              <p className="mt-6 pt-5 border-t border-slate-900/8 text-[13px] text-[#334155]">
                <strong className="font-semibold text-[#0B101A]">Key output: </strong>
                {activeStep.deliverable}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h4 className="font-display text-[14px] font-semibold text-[#0B101A] mb-4">
                  What we do
                </h4>
                <ul className="space-y-3">
                  {activeStep.weDo.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-[14px] leading-[1.55] text-[#334155]">
                      <Check className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-display text-[14px] font-semibold text-[#0B101A] mb-4">
                  Your part
                </h4>
                <ul className="space-y-3">
                  {activeStep.yourPart.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-[14px] leading-[1.55] text-[#334155]">
                      <Check className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-5 text-[13px] text-[#64748B]">
          Progress updates come directly from us—no noisy ticket portals required.
        </p>
      </div>
    </section>
  );
}
