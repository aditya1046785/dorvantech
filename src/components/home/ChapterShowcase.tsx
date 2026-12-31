"use client";

import { useState } from "react";
import { ArrowRight, Image as ImageIcon } from "lucide-react";
import { CHAPTER_STORIES, TRUST_PHRASES } from "@/content/home-layers";
import { useReveal } from "@/hooks/useReveal";

interface ChapterShowcaseProps {
  onNavigate: (sectionId: string) => void;
}

export function ChapterShowcase({ onNavigate }: ChapterShowcaseProps) {
  const { ref: headingRef, isVisible: headingVisible } = useReveal();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section className="relative bg-[#FBFBFD] pt-4 pb-20 sm:pb-28">
      <div className="border-y border-slate-900/7 bg-white/70 overflow-hidden py-4 mb-16 sm:mb-24">
        <div className="animate-marquee flex items-center gap-10 pr-10">
          {[...TRUST_PHRASES, ...TRUST_PHRASES].map((phrase, idx) => (
            <span
              key={`${phrase}-${idx}`}
              className="text-[14px] font-medium text-[#475569] whitespace-nowrap shrink-0 inline-flex items-center gap-10"
            >
              <span>{phrase}</span>
              <span className="text-slate-300" aria-hidden="true">/</span>
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div
          ref={headingRef}
          className={`max-w-[720px] mb-12 sm:mb-16 reveal-base ${headingVisible ? "is-visible" : ""}`}
        >
          <p className="text-[13px] font-medium text-[#2563EB] mb-3">
            How everything fits together
          </p>
          <h2 className="font-display text-[clamp(2rem,3.6vw,3.15rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0B101A]">
            One connected partner instead of four disconnected vendors.
          </h2>
        </div>

        <div className="space-y-6 sm:space-y-8">
          {CHAPTER_STORIES.map((chapter, index) => (
            <article
              key={chapter.id}
              className="rounded-[28px] sm:rounded-[34px] overflow-hidden border transition-transform duration-300 lg:sticky"
              style={{
                backgroundColor: chapter.themeBg,
                color: chapter.themeText,
                borderColor: chapter.themeCardBorder,
                top: `${92 + index * 18}px`,
                zIndex: index + 1,
                boxShadow: "0 24px 60px -28px rgba(7, 10, 17, 0.28)",
              }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[420px] sm:min-h-[470px]">
                <div className="lg:col-span-6 p-7 sm:p-11 lg:p-14 flex flex-col justify-between">
                  <div>
                    <p className="text-[13px] font-medium mb-5" style={{ color: chapter.themeAccent }}>
                      {chapter.eyebrow}
                    </p>
                    <h3 className="font-display text-[clamp(1.65rem,2.9vw,2.55rem)] font-bold leading-[1.12] tracking-[-0.028em] text-inherit">
                      {chapter.title}
                    </h3>
                    <p
                      className="mt-5 text-[15px] sm:text-[16px] leading-[1.64] max-w-[490px]"
                      style={{ color: chapter.themeMuted }}
                    >
                      {chapter.description}
                    </p>
                  </div>

                  <div
                    className="mt-10 pt-6 border-t flex flex-col sm:flex-row sm:items-end justify-between gap-6"
                    style={{ borderColor: chapter.themeCardBorder }}
                  >
                    <div className="max-w-[290px]">
                      <p className="font-display text-[17px] font-semibold tracking-[-0.015em]">
                        {chapter.proofHighlight}
                      </p>
                      <p className="mt-1 text-[13px] leading-[1.5]" style={{ color: chapter.themeMuted }}>
                        {chapter.proofCaption}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(chapter.targetSection)}
                      className="inline-flex items-center gap-2 text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer group self-start sm:self-end"
                      style={{ color: chapter.themeText }}
                    >
                      <span className="underline underline-offset-4 decoration-current/40 group-hover:decoration-current transition-colors">
                        {chapter.ctaLabel}
                      </span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6 p-4 sm:p-6 lg:p-7 flex items-stretch">
                  <div
                    className="relative w-full h-[280px] sm:h-[360px] lg:h-full rounded-[20px] sm:rounded-[24px] overflow-hidden border"
                    style={{
                      borderColor: chapter.themeCardBorder,
                      backgroundColor: "rgba(11, 15, 24, 0.45)",
                    }}
                  >
                    {!failedImages[chapter.id] ? (
                      <img
                        src={chapter.image}
                        alt={chapter.imageAlt}
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [chapter.id]: true }))
                        }
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                        <ImageIcon className="w-8 h-8 mb-3 opacity-60" aria-hidden="true" />
                        <p className="font-display text-[16px] font-semibold">{chapter.title}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
