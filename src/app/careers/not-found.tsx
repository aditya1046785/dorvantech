import Link from "@/components/NavigationLink";
import { ArrowRight } from "lucide-react";

export default function VacancyNotFound() {
  return (
    <main id="main" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 pt-[128px] pb-24">
      <div className="max-w-[600px] rounded-[28px] border border-slate-900/8 bg-white p-8 sm:p-11 shadow-[0_24px_56px_-34px_rgba(15,23,42,0.14)]">
        <p className="text-[13px] font-medium text-[#2563EB] mb-3">DORVANTECH Careers</p>
        <h1 className="font-display text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] text-[#0B101A] leading-[1.1]">
          Opportunity unavailable.
        </h1>
        <p className="mt-4 text-[15px] leading-[1.64] text-[#475569]">
          This vacancy may have been removed or the address may be incorrect.
        </p>
        <Link
          href="/careers"
          className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B101A] text-white text-[13px] font-medium hover:bg-[#1E293B] transition-colors no-underline"
        >
          <span>View available vacancies</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
