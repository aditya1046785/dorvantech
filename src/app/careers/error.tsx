"use client";

import Link from "@/components/NavigationLink";
import { ArrowLeft, RotateCcw } from "lucide-react";

export default function CareersError({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 pt-[128px] pb-24">
      <div className="max-w-[600px] rounded-[28px] border border-slate-900/8 bg-white p-8 sm:p-11 shadow-[0_24px_56px_-34px_rgba(15,23,42,0.14)]">
        <p className="text-[13px] font-medium text-[#2563EB] mb-3">DORVANTECH Careers</p>
        <h1 className="font-display text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] text-[#0B101A] leading-[1.1]">
          We couldn&rsquo;t load this page.
        </h1>
        <p className="mt-4 text-[15px] leading-[1.64] text-[#475569]">
          Please try again in a moment, or return to the full list of opportunities.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B101A] text-white text-[13px] font-medium hover:bg-[#1E293B] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Try again</span>
          </button>
          <Link
            href="/careers"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-900/12 bg-white text-[#0B101A] text-[13px] font-medium hover:border-slate-900/24 transition-colors no-underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>All vacancies</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
