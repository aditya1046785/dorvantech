import { session } from "@/lib/auth";
import { vacancyApplicationMode } from "@/lib/recruitment-readiness";
import { recruitmentReadiness } from "@/lib/recruitment-config";
import type { Metadata } from "next";
import Link from "@/components/NavigationLink";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { browseVacancies } from "@/lib/vacancies";
import { deadlineLabel, workMode } from "@/lib/vacancy-public";
import { VacancyApplyCard } from "@/components/careers/VacancyApplyCard";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

async function getVacancy(params: Props["params"]) {
  const { slug } = await params;
  const vacancy = (await browseVacancies())?.find((v) => v.slug === slug);
  if (!vacancy) notFound();
  return vacancy;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, content: c, open } = await getVacancy(params);
  return {
    title: `${c.title} | DORVANTECH Careers`,
    description: c.summary,
    alternates: { canonical: `/careers/${slug}` },
    openGraph: {
      title: `${c.title} | DORVANTECH`,
      description: c.summary,
      url: `/careers/${slug}`,
    },
    ...(!open ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function VacancyDetails({ params }: Props) {
  const { slug, content: c, open } = await getVacancy(params);
  const readiness = recruitmentReadiness();
  const owner = open && !readiness.enabled ? await session() : null;
  const mode = vacancyApplicationMode(open, readiness.enabled, Boolean(owner));
  const facts = [
    ["Work mode", workMode(c.mode)],
    ["Location", c.location || (c.mode === "REMOTE" ? "Remote" : "Not specified")],
    ["Duration", c.duration],
    ["Commitment", c.hours],
    ["Start", c.startDate],
    ["Compensation", c.compensation === "UNPAID" ? "Unpaid" : c.stipend],
    ["Openings", String(c.openings)],
    ["Application deadline", `${deadlineLabel(c.deadline)} · 11:59 PM IST`],
  ];
  const sections = [
    ["About the opportunity", c.overview],
    ["What you’ll do", c.responsibilities],
    ["Minimum qualification", c.qualifications],
    ["Required skills", c.requiredSkills],
    ["Preferred skills", c.preferredSkills],
    ["Who can apply", c.eligibility],
    ["Learning outcomes & benefits", c.benefits],
    ["Selection process", c.selectionProcess],
  ].filter(([, body]) => body);

  return (
    <main id="main" className="max-w-[960px] mx-auto px-5 sm:px-8 lg:px-10 pt-[112px] sm:pt-[124px] pb-20 sm:pb-28">
      <Link
        href="/careers"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#475569] hover:text-[#0B101A] transition-colors no-underline"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>All vacancies</span>
      </Link>

      <header className="mt-8">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <p className="text-[13px] font-medium text-[#2563EB]">
            {c.type === "INTERNSHIP" ? "Internship" : "Job"}
            {c.department ? ` · ${c.department}` : ""}
          </p>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-mono text-[11px] border ${
              open
                ? "bg-emerald-50 border-emerald-200/70 text-emerald-700"
                : "bg-slate-100 border-slate-200 text-slate-600"
            }`}
          >
            {open ? "Open" : "Closed"}
          </span>
        </div>

        <h1 className="font-display text-[clamp(2.2rem,4.4vw,3.4rem)] font-bold leading-[1.06] tracking-[-0.034em] text-[#0B101A]">
          {c.title}
        </h1>
        <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.64] text-[#475569] max-w-[68ch]">
          {c.summary}
        </p>
      </header>

      {!open && (
        <div
          role="status"
          className="mt-8 rounded-[18px] border border-amber-200 bg-amber-50 px-5 py-4 text-[14px] text-amber-900"
        >
          Applications for this position are closed.{" "}
          <Link href="/careers" className="font-medium underline underline-offset-4">
            Explore available vacancies
          </Link>
          .
        </div>
      )}

      <dl className="mt-10 rounded-[24px] border border-slate-900/8 bg-[#F4F1EA] p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-6">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="font-mono text-[11px] uppercase tracking-[0.04em] text-[#64748B]">
              {label}
            </dt>
            <dd className="mt-1.5 text-[14px] font-semibold text-[#0B101A] leading-[1.4]">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <article className="mt-12 divide-y divide-slate-900/8 border-y border-slate-900/8">
        {sections.map(([heading, body]) => (
          <section key={heading} className="py-8 sm:py-9 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8">
            <h2 className="md:col-span-4 font-display text-[17px] font-bold tracking-[-0.018em] text-[#0B101A]">
              {heading}
            </h2>
            <p className="md:col-span-8 text-[15px] leading-[1.72] text-[#334155] whitespace-pre-line">
              {body}
            </p>
          </section>
        ))}
      </article>

      <VacancyApplyCard
        slug={slug}
        mode={mode}
        flagEnabled={readiness.flagEnabled}
        missing={readiness.missing}
      />
    </main>
  );
}
