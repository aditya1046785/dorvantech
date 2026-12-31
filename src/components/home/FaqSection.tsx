"use client";

import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { FAQ_ITEMS } from "@/content/home-faq-contact";
import { useReveal } from "@/hooks/useReveal";

export function FaqSection({ onNavigate }: { onNavigate: (sectionId: string) => void }) {
  const [openFaqId, setOpenFaqId] = useState<string>(FAQ_ITEMS[0].id);
  const { ref, isVisible } = useReveal();

  return (
    <section id="faq" className="scroll-mt-[72px] bg-[#FBFBFD] py-20 sm:py-28">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div
          ref={ref}
          className={`grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start reveal-base ${
            isVisible ? "is-visible" : ""
          }`}
        >
          <div className="lg:col-span-4 lg:sticky lg:top-[110px]">
            <p className="text-[13px] font-medium text-[#2563EB] mb-3">A little more clarity</p>
            <h2 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0B101A]">
              Good questions.
              <br />
              <span className="text-[#64748B]">Plain answers.</span>
            </h2>
            <p className="mt-5 text-[15px] leading-[1.6] text-[#475569]">
              Still wondering how a build would work for your business?
            </p>
            <button
              type="button"
              onClick={() => onNavigate("#contact")}
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B101A] text-white text-[13px] font-medium hover:bg-[#1E293B] transition-colors cursor-pointer"
            >
              <span>Ask us directly</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="lg:col-span-8 divide-y divide-slate-900/10 border-y border-slate-900/10">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? "" : item.id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${item.id}`}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-6 text-left cursor-pointer group"
                  >
                    <span className="font-display text-[17px] sm:text-[18px] font-semibold tracking-[-0.015em] text-[#0B101A] group-hover:text-[#2563EB] transition-colors">
                      {item.question}
                    </span>
                    <Plus
                      className={`w-5 h-5 text-[#475569] shrink-0 transition-transform duration-200 ${
                        isOpen ? "rotate-45 text-[#2563EB]" : ""
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    id={`faq-answer-${item.id}`}
                    className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-6 pr-8 text-[15px] leading-[1.68] text-[#475569] max-w-[65ch]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
