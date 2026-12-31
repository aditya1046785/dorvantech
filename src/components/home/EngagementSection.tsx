"use client";

import { ArrowRight } from "lucide-react";
import { ENGAGEMENT_TRACKS } from "@/content/home-delivery";
import { useReveal } from "@/hooks/useReveal";

export function EngagementSection({ onNavigate }: { onNavigate: (sectionId: string) => void }) {
  const { ref, isVisible } = useReveal();

  return (
    <section className="bg-[#F4F1EA] py-24 sm:py-28 border-y border-slate-900/7">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div
          ref={ref}
          className={`grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start reveal-base ${
            isVisible ? "is-visible" : ""
          }`}
        >
          <div className="lg:col-span-5 lg:sticky lg:top-[110px]">
            <p className="text-[13px] font-medium text-[#2563EB] mb-3">
              A partner, from start to scale
            </p>
            <h2 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0B101A]">
              We build it.
              <br />
              <span className="text-[#5D6370]">We can look after it.</span>
            </h2>
            <p className="mt-5 text-[16px] leading-[1.64] text-[#475569] max-w-[430px]">
              You should not have to coordinate multiple technology providers. Work directly with the person building your project, with clear responsibilities from the beginning.
            </p>
            <button
              type="button"
              onClick={() => onNavigate("#contact")}
              className="mt-7 inline-flex items-center gap-2 text-[14px] font-semibold text-[#0B101A] underline underline-offset-4 decoration-slate-900/30 hover:decoration-[#0B101A] transition-colors cursor-pointer group"
            >
              <span>Let&rsquo;s talk about what you need</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </button>
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-900/12 border-y border-slate-900/12">
            {ENGAGEMENT_TRACKS.map((track) => (
              <div key={track.id} className="py-8 sm:py-9">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-[12px] text-[#64748B] tabular-nums">
                      {track.index}
                    </span>
                    <h3 className="font-display text-[22px] font-bold tracking-[-0.02em] text-[#0B101A]">
                      {track.title}
                    </h3>
                  </div>
                  <span className="text-[13px] text-[#64748B]">{track.cadence}</span>
                </div>
                <p className="mt-3 text-[15px] leading-[1.62] text-[#475569] max-w-[600px] sm:pl-9">
                  {track.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[13px] text-[#334155] sm:pl-9">
                  {track.items.map((item, idx) => (
                    <span key={item} className="inline-flex items-center gap-4">
                      {idx > 0 && <span className="text-slate-400" aria-hidden="true">·</span>}
                      <span>{item}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
            <p className="py-5 text-[13px] text-[#64748B]">
              Hosting, support, and maintenance are always optional—scoped and priced separately from development.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
