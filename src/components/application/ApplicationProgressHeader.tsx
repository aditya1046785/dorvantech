import Link from "@/components/NavigationLink";
import { ArrowLeft } from "lucide-react";

export function ApplicationProgressHeader({
  slug,
  title,
  preview,
  isReview,
  index,
  totalSteps,
  restored,
}: {
  slug: string;
  title: string;
  preview: boolean;
  isReview: boolean;
  index: number;
  totalSteps: number;
  restored: boolean;
}) {
  const pct = Math.min(Math.max(((isReview ? totalSteps : index) / totalSteps) * 100, 0), 100);
  return (
    <>
      {preview && (
        <div
          role="note"
          className="rounded-[18px] bg-[#070A11] border border-white/10 text-blue-100 px-5 py-4 text-[13px] leading-[1.55]"
        >
          <strong className="text-white">Admin preview</strong> — answers stay in this browser tab. No application, résumé upload or email will be submitted.
        </div>
      )}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-[#2563EB] mb-1">
            {preview ? "Application preview" : "Your application"}
          </p>
          <p className="font-display text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] text-[#0B101A]">
            {title}
          </p>
        </div>
        <Link
          href={`/careers/${slug}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#475569] hover:text-[#0B101A] transition-colors no-underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Role details</span>
        </Link>
      </header>
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-[12px] text-[#64748B]">
          <span className="font-mono tabular-nums">
            {isReview ? "Review your answers" : `Question ${index + 1} of ${totalSteps}`}
          </span>
          <span className="font-mono tabular-nums">{Math.round(pct)}%</span>
        </div>
        <div className="h-[3px] w-full rounded-full bg-slate-200 overflow-hidden">
          <div
            className="h-full bg-[#2563EB] transition-all duration-300 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      {restored && (
        <p className="rounded-[14px] border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-[13px] text-[#1E3A8A]">
          Your draft was restored from this tab. Please reselect your résumé before completing the review.
        </p>
      )}
    </>
  );
}
