"use client";

import { useEffect } from "react";
import Link from "@/components/NavigationLink";
import { ArrowRight, ArrowUpRight, Check, X } from "lucide-react";
import type { CaseStudy } from "@/content/home-work";

interface CaseStudyModalProps {
  project: CaseStudy | null;
  onClose: () => void;
  onNext: () => void;
  onDiscuss: (project: CaseStudy) => void;
}

export function CaseStudyModal({
  project,
  onClose,
  onNext,
  onDiscuss,
}: CaseStudyModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#070A11]/70 backdrop-blur-sm animate-panel-enter"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[820px] max-h-[90vh] overflow-y-auto rounded-[28px] bg-white border border-slate-900/10 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 sm:px-9 py-5 bg-white/95 backdrop-blur-md border-b border-slate-900/8">
          <div className="text-[13px] text-[#64748B]">
            <span>{project.categoryLabel}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span className="font-mono text-[12px] tabular-nums">{project.year}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-slate-900/12 text-[#0B101A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-9">
          <h2
            id="case-modal-title"
            className="font-display text-[clamp(1.85rem,3.5vw,2.65rem)] font-bold tracking-[-0.03em] text-[#0B101A] leading-[1.1]"
          >
            {project.title}
          </h2>
          <p className="mt-4 text-[16px] leading-[1.66] text-[#334155]">
            {project.fullSummary}
          </p>

          <div className="mt-7 grid grid-cols-3 gap-4 py-5 border-y border-slate-900/8">
            {project.metrics.map((metric) => (
              <div key={metric.label}>
                <p className="font-display text-[20px] font-bold text-[#0B101A] tabular-nums">
                  {metric.value}
                </p>
                <p className="mt-0.5 text-[12px] text-[#64748B]">{metric.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-display text-[15px] font-semibold text-[#0B101A] mb-2">
                The challenge
              </h3>
              <p className="text-[14px] leading-[1.65] text-[#475569]">{project.challenge}</p>
            </div>
            <div>
              <h3 className="font-display text-[15px] font-semibold text-[#0B101A] mb-2">
                What we built
              </h3>
              <p className="text-[14px] leading-[1.65] text-[#475569]">{project.solution}</p>
            </div>
          </div>

          <div className="mt-8 pt-7 border-t border-slate-900/8">
            <h3 className="font-display text-[15px] font-semibold text-[#0B101A] mb-4">
              Key deliverables
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {project.capabilities.map((cap) => (
                <li key={cap} className="flex items-start gap-2.5 text-[14px] text-[#334155]">
                  <Check className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-7 pt-6 border-t border-slate-900/8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[13px] text-[#64748B]">
              <strong className="text-[#0B101A] font-medium">Technology:</strong>{" "}
              {project.stack.join(" · ")}
            </p>
            {project.slug && (
              <Link
                href={`/work/${project.slug}`}
                className="text-[13px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors no-underline"
              >
                Open full page
              </Link>
            )}
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => onDiscuss(project)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0B101A] text-white text-[14px] font-medium hover:bg-[#1E293B] transition-colors cursor-pointer"
            >
              <span>Discuss a similar build</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#334155] hover:text-[#0B101A] transition-colors cursor-pointer"
            >
              <span>Next case study</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
