import { applicationsEnabled } from "@/lib/recruitment-config";
import type { Metadata } from "next";
import Link from "@/components/NavigationLink";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { browseVacancies } from "@/lib/vacancies";
import { deadlineLabel, workMode } from "@/lib/vacancy-public";

// Cache the public listing; publishing invalidates this route and its data tag.
// Application entry/submission still check live vacancy status and deadlines.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Internships & Vacancies | DORVANTECH",
  description:
    "Explore internships and job opportunities at DORVANTECH. Read role details, eligibility, commitment and compensation.",
  alternates: { canonical: "/careers" },
  openGraph: {
    title: "Internships & Vacancies | DORVANTECH",
    description:
      "Explore opportunities and build your next chapter with DORVANTECH.",
    url: "/careers",
  },
};

export default async function Careers() {
  const accepting = applicationsEnabled();
  const requireDb = process.env.NODE_ENV === "production";
  const vacancies = await browseVacancies(requireDb);
  const open = vacancies?.filter((v) => v.open) ?? [];

  return (
    <main id="main" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-[560px] h-[460px] rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(191,219,254,0.75) 0%, rgba(219,234,254,0.28) 45%, rgba(251,251,253,0) 76%)",
          filter: "blur(46px)",
        }}
      />

      <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10 pt-[112px] sm:pt-[124px] pb-20 sm:pb-28">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#475569] hover:text-[#0B101A] transition-colors no-underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Back to home</span>
        </Link>

        <header className="mt-8 pb-12 sm:pb-14 border-b border-slate-900/8 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-[700px]">
            <p className="text-[13px] font-medium text-[#2563EB] mb-4">
              Grow with DORVANTECH
            </p>
            <h1 className="font-display text-[clamp(2.4rem,5vw,4rem)] font-bold leading-[1.04] tracking-[-0.036em] text-[#0B101A]">
              Find your next{" "}
              <span className="text-[#64748B]">opportunity.</span>
            </h1>
            <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.64] text-[#475569] max-w-[540px]">
              Explore our internships and vacancies. Read the role, requirements, and commitment before you apply.
            </p>
          </div>

          <div className="inline-flex items-center gap-2.5 self-start lg:self-end px-4 py-2 rounded-full border border-slate-900/10 bg-white text-[13px] font-medium text-[#334155]">
            <span className={`w-2 h-2 rounded-full ${open.length ? "bg-emerald-500" : "bg-slate-300"}`} />
            <span className="font-mono text-[12px] tabular-nums">
              {open.length} {open.length === 1 ? "position" : "positions"} open
            </span>
          </div>
        </header>

        <section aria-labelledby="available-vacancies-heading" className="pt-12 sm:pt-14">
          <div className="flex items-baseline justify-between gap-4 mb-8">
            <h2
              id="available-vacancies-heading"
              className="font-display text-[22px] sm:text-[26px] font-bold tracking-[-0.025em] text-[#0B101A]"
            >
              Available vacancies
            </h2>
          </div>

          {open.length ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {open.map(({ slug, content: c }) => (
                <article
                  key={slug}
                  className="group rounded-[28px] border border-slate-900/8 bg-white p-7 sm:p-9 shadow-[0_24px_56px_-34px_rgba(15,23,42,0.14)] hover:border-slate-900/18 transition-all flex flex-col justify-between gap-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-4">
                      <p className="text-[13px] font-medium text-[#2563EB]">
                        {c.type === "INTERNSHIP" ? "Internship" : "Job"}
                        {c.department ? ` · ${c.department}` : ""}
                      </p>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200/70 text-emerald-700 font-mono text-[11px]">
                        Open
                      </span>
                    </div>

                    <h3 className="font-display text-[23px] sm:text-[26px] font-bold tracking-[-0.025em] leading-[1.15] text-[#0B101A]">
                      <Link href={`/careers/${slug}`} className="hover:text-[#2563EB] transition-colors no-underline">
                        {c.title}
                      </Link>
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.62] text-[#475569]">{c.summary}</p>
                  </div>

                  <div>
                    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 py-5 border-y border-slate-900/8 text-[13px]">
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
                          Work mode
                        </dt>
                        <dd className="mt-1 font-medium text-[#0B101A]">
                          {workMode(c.mode)}
                          {c.location ? ` · ${c.location}` : ""}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
                          Duration
                        </dt>
                        <dd className="mt-1 font-medium text-[#0B101A]">{c.duration}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
                          Compensation
                        </dt>
                        <dd className="mt-1 font-medium text-[#0B101A]">
                          {c.compensation === "UNPAID" ? "Unpaid" : c.stipend}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
                          Deadline
                        </dt>
                        <dd className="mt-1 font-medium text-[#0B101A] tabular-nums">
                          {deadlineLabel(c.deadline)} · IST
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-6">
                      <Link
                        href={`/careers/${slug}`}
                        aria-label={`${accepting ? "Apply now for" : "View details for"} ${c.title}`}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B101A] text-white text-[13px] font-medium hover:bg-[#1E293B] transition-colors no-underline"
                      >
                        <span>{accepting ? "Apply now" : "View details"}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] border border-slate-900/8 bg-[#F8F9FB] p-8 sm:p-12 max-w-[760px]">
              <p className="font-mono text-[12px] text-[#64748B] mb-3">Status · Quiet right now</p>
              <h3 className="font-display text-[24px] sm:text-[28px] font-bold tracking-[-0.025em] text-[#0B101A]">
                {vacancies === null
                  ? "Opportunities are on their way."
                  : "No open positions right now."}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.64] text-[#475569] max-w-[560px]">
                {vacancies === null
                  ? "Our vacancy listings are being prepared. Please check back soon."
                  : "Please check back here for future internships and vacancies, or introduce yourself if you build thoughtful software."}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/#contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B101A] text-white text-[13px] font-medium hover:bg-[#1E293B] transition-colors no-underline"
                >
                  <span>Introduce yourself</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-900/12 bg-white text-[#0B101A] text-[13px] font-medium hover:border-slate-900/24 transition-colors no-underline"
                >
                  <span>Explore DORVANTECH</span>
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
