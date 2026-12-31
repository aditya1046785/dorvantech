import { applicationsEnabled } from "@/lib/recruitment-config";
import type { Metadata } from "next";
import Link from "@/components/NavigationLink";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { session } from "@/lib/auth";
import { publicVacancies } from "@/lib/vacancies";
import { ApplicationSession } from "@/components/ApplicationSession";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Application | DORVANTECH",
  robots: { index: false, follow: false },
};

export default async function Apply({
  params,
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const vacancy = (await publicVacancies())?.find((v) => v.slug === slug);
  if (!vacancy) notFound();
  const live = applicationsEnabled();
  const preview = (await searchParams).preview === "1" || !live;
  const owner = preview ? await session() : null;

  if (!vacancy.open || (preview && !owner)) {
    return (
      <main id="main" className="max-w-[760px] mx-auto px-5 sm:px-8 pt-[128px] pb-24">
        <div className="rounded-[28px] border border-slate-900/8 bg-white p-8 sm:p-11 shadow-[0_24px_56px_-34px_rgba(15,23,42,0.14)]">
          <p className="text-[13px] font-medium text-[#2563EB] mb-3">Application</p>
          <h1 className="font-display text-[clamp(1.9rem,3.6vw,2.6rem)] font-bold tracking-[-0.03em] text-[#0B101A] leading-[1.1]">
            {vacancy.open ? "Applications open soon." : "Applications are closed."}
          </h1>
          <p className="mt-4 text-[15px] leading-[1.64] text-[#475569]">
            {vacancy.open
              ? "Online applications for this opportunity are being prepared. Please check back soon."
              : "This opportunity is no longer accepting applications."}
          </p>
          <Link
            href={`/careers/${slug}`}
            className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0B101A] text-white text-[13px] font-medium hover:bg-[#1E293B] transition-colors no-underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to vacancy</span>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main id="main" className="max-w-[780px] mx-auto px-5 sm:px-8 pt-[112px] sm:pt-[124px] pb-24">
      <ApplicationSession
        slug={slug}
        title={vacancy.content.title}
        preview={preview}
        revision={vacancy.revision}
      />
    </main>
  );
}
