"use client";

import Link from "@/components/NavigationLink";
import { ArrowRight, Check, Code2, Compass, Rocket } from "lucide-react";
import { AUDIENCE_GROUPS, GUARANTEES } from "@/content/home-delivery";
import { useReveal } from "@/hooks/useReveal";

const AUDIENCE_ICONS = [Compass, Rocket, Code2];

export interface VacanciesSummary {
  configured: boolean;
  openCount: number;
}

export function AboutSection({
  vacancies,
  onNavigate,
}: {
  vacancies: VacanciesSummary;
  onNavigate: (sectionId: string) => void;
}) {
  const { ref, isVisible } = useReveal();
  const hasOpen = vacancies.openCount > 0;
  const vacancyText = !vacancies.configured
    ? "Opportunities will be listed here soon. Explore our careers page for upcoming internships and roles."
    : hasOpen
      ? `${vacancies.openCount} open ${vacancies.openCount === 1 ? "position" : "positions"} listed — review role details, eligibility, and apply online.`
      : "No open positions right now, though thoughtful engineers and designers are always welcome to say hello.";

  return (
    <section id="about" className="scroll-mt-[72px] bg-[#070A11] text-white py-20 sm:py-28">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div
          ref={ref}
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 reveal-base ${
            isVisible ? "is-visible" : ""
          }`}
        >
          <div className="max-w-[660px]">
            <p className="text-[13px] font-medium text-blue-400 mb-3">Built around you</p>
            <h2 className="font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-bold leading-[1.06] tracking-[-0.032em] text-white">
              Wherever you are,
              <br />
              <span className="text-slate-400">let&rsquo;s move you forward.</span>
            </h2>
          </div>
          <p className="text-[15px] leading-[1.6] text-slate-400 max-w-[360px]">
            You do not need to be technical to start. Bring the problem, the idea, or the part you need built cleanly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {AUDIENCE_GROUPS.map((group, idx) => {
            const Icon = AUDIENCE_ICONS[idx] ?? Compass;
            return (
              <article
                key={group.id}
                className="rounded-[24px] border border-white/10 bg-[#0D121D] p-7 sm:p-8 flex flex-col justify-between hover:border-white/20 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span className="inline-flex items-center justify-center w-11 h-11 rounded-full border border-white/12 bg-white/[0.04] text-blue-300">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[12px] text-slate-500 tabular-nums">
                      {group.index}
                    </span>
                  </div>
                  <h3 className="font-display text-[21px] font-bold tracking-[-0.02em] text-white">
                    {group.title}
                  </h3>
                  <p className="mt-3.5 text-[14px] sm:text-[15px] leading-[1.62] text-slate-400">
                    {group.summary}
                  </p>
                </div>
                <ul className="mt-7 pt-6 border-t border-white/10 space-y-2.5">
                  {group.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-[13px] text-slate-200">
                      <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        <div className="mt-16 pt-12 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {GUARANTEES.map((item) => (
            <div key={item.title}>
              <h4 className="font-display text-[15px] font-semibold text-white">{item.title}</h4>
              <p className="mt-2 text-[14px] leading-[1.58] text-slate-400">{item.description}</p>
            </div>
          ))}
        </div>

        <div
          id="vacancies"
          className="scroll-mt-[96px] mt-14 rounded-[24px] border border-white/10 bg-[#0D121D] px-7 py-7 sm:px-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
        >
          <div>
            <p className="text-[12px] text-slate-400 mb-1 flex items-center gap-2">
              <span>Internships &amp; vacancies</span>
              {hasOpen && (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 font-mono text-[11px] tabular-nums">
                  {vacancies.openCount} open
                </span>
              )}
            </p>
            <p className="font-display text-[19px] sm:text-[21px] font-bold tracking-[-0.02em] text-white">
              Your next chapter. Build it with us.
            </p>
            <p className="mt-1 text-[14px] text-slate-400">{vacancyText}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/careers"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#0B101A] text-[13px] font-semibold hover:bg-blue-50 transition-all whitespace-nowrap no-underline"
            >
              <span>View vacancies</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            {!hasOpen && (
              <button
                type="button"
                onClick={() => onNavigate("#contact")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/16 text-white text-[13px] font-medium hover:bg-white/10 transition-all whitespace-nowrap cursor-pointer"
              >
                <span>Introduce yourself</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
