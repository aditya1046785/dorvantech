"use client";

import Link from "@/components/NavigationLink";
import { ArrowUpRight, Image as ImageIcon } from "lucide-react";
import type { CardTheme, CaseStudy } from "@/content/home-work";

export interface ShowcaseEntry {
  id: string;
  eyebrow: string;
  year?: string;
  title: string;
  description: string;
  stack: string[];
  metrics: { value: string; label: string }[];
  image: string;
  imageAlt: string;
  ctaLabel: string;
  theme: CardTheme;
  project?: CaseStudy;
  galleryHref?: string;
}

export function WorkCardContent({
  card,
  failed,
  onImgError,
  onSelectProject,
  tabbable,
  compact = false,
}: {
  card: ShowcaseEntry;
  failed: boolean;
  onImgError: (id: string) => void;
  onSelectProject: (project: CaseStudy) => void;
  tabbable: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={`grid grid-cols-1 ${compact ? "h-full" : "lg:grid-cols-12 h-full items-stretch"}`}
    >
      <div
        className={
          compact
            ? "p-6 flex flex-col justify-between gap-6"
            : "lg:col-span-6 p-8 sm:p-10 xl:p-12 flex flex-col justify-between"
        }
      >
        <div>
          <div
            className="flex items-center gap-2 text-[13px] font-medium mb-3.5"
            style={{ color: card.theme.accent }}
          >
            <span>{card.eyebrow}</span>
            {card.year && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[12px] tabular-nums">{card.year}</span>
              </>
            )}
          </div>
          <h3
            className={`font-display font-bold tracking-[-0.028em] leading-[1.12] text-inherit ${
              compact ? "text-[1.6rem]" : "text-[clamp(1.7rem,2.6vw,2.45rem)]"
            }`}
          >
            {card.title}
          </h3>
          <p
            className={`mt-3.5 leading-[1.62] max-w-[500px] ${
              compact ? "text-[14px]" : "text-[15px] xl:text-[16px]"
            }`}
            style={{ color: card.theme.muted }}
          >
            {card.description}
          </p>
          <p className="mt-4 text-[13px] leading-[1.55]" style={{ color: card.theme.muted }}>
            {card.stack.join(" · ")}
          </p>
        </div>

        <div className="pt-5 border-t" style={{ borderColor: card.theme.divider }}>
          <div className={`grid grid-cols-3 gap-3.5 ${compact ? "mb-5" : "mb-6"}`}>
            {card.metrics.map((metric) => (
              <div key={metric.label}>
                <p
                  className={`font-display font-bold tracking-[-0.02em] tabular-nums ${
                    compact ? "text-[15px]" : "text-[17px] xl:text-[18px]"
                  }`}
                >
                  {metric.value}
                </p>
                <p
                  className="mt-0.5 text-[11px] sm:text-[12px] leading-[1.35]"
                  style={{ color: card.theme.muted }}
                >
                  {metric.label}
                </p>
              </div>
            ))}
          </div>

          {card.project ? (
            <button
              type="button"
              tabIndex={tabbable ? undefined : -1}
              onClick={() => onSelectProject(card.project!)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${card.theme.buttonHover}`}
              style={{
                backgroundColor: card.theme.buttonBg,
                color: card.theme.buttonText,
              }}
            >
              <span>{card.ctaLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href={card.galleryHref ?? "/work"}
              tabIndex={tabbable ? undefined : -1}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 no-underline ${card.theme.buttonHover}`}
              style={{
                backgroundColor: card.theme.buttonBg,
                color: card.theme.buttonText,
              }}
            >
              <span>{card.ctaLabel}</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>

      <div
        className={
          compact
            ? "px-3.5 pb-3.5"
            : "lg:col-span-6 p-4 sm:p-5 xl:p-6 flex items-stretch"
        }
      >
        <div
          className={`relative w-full rounded-[20px] xl:rounded-[24px] overflow-hidden border ${
            compact ? "h-[210px] sm:h-[250px]" : "h-full min-h-[260px]"
          }`}
          style={{ borderColor: card.theme.border, background: card.theme.fallbackBg }}
        >
          {card.image && !failed ? (
            <img
              src={card.image}
              alt={card.imageAlt}
              onError={() => onImgError(card.id)}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
              <ImageIcon
                className="w-8 h-8 mb-3 opacity-60"
                style={{ color: card.theme.muted }}
                aria-hidden="true"
              />
              <p className="font-display text-[16px] font-semibold" style={{ color: card.theme.text }}>
                {card.title}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
