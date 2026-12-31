"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CARD_THEMES,
  HOMEPAGE_GALLERY_CARD,
  type CaseStudy,
} from "@/content/home-work";
import {
  clamp,
  computeCardSlideTransform,
  computeTrackState,
} from "@/lib/carousel-scroll";
import { WorkCardContent, type ShowcaseEntry } from "./WorkCardContent";

const HEADER_OFFSET_PX = 72;

export function WorkSection({
  projects,
  totalProjectCount,
  onSelectProject,
}: {
  projects: CaseStudy[];
  totalProjectCount: number;
  onSelectProject: (project: CaseStudy) => void;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});
  const [reducedMotion, setReducedMotion] = useState(false);

  const cards = useMemo<ShowcaseEntry[]>(() => {
    const featured: ShowcaseEntry[] = projects.slice(0, 2).map((p) => ({
      id: p.id, eyebrow: p.categoryLabel, year: p.year, title: p.title,
      description: p.shortDescription, stack: p.stack, metrics: p.metrics,
      image: p.image ?? "/images/home/case-nirashray.jpg",
      imageAlt: `${p.title} platform displayed on a modern aluminum laptop in a studio setting`,
      ctaLabel: "Explore case study",
      theme: CARD_THEMES[p.id] ?? CARD_THEMES["nirashray-foundation"], project: p,
    }));
    const countLabel = `${Math.max(4, totalProjectCount)}+`;
    featured.push({
      id: "project-gallery", eyebrow: HOMEPAGE_GALLERY_CARD.eyebrow,
      title: HOMEPAGE_GALLERY_CARD.title, description: HOMEPAGE_GALLERY_CARD.description,
      stack: HOMEPAGE_GALLERY_CARD.stack,
      metrics: [{ value: countLabel, label: "Documented projects" }, ...HOMEPAGE_GALLERY_CARD.metrics.slice(1)],
      image: HOMEPAGE_GALLERY_CARD.image, imageAlt: HOMEPAGE_GALLERY_CARD.imageAlt,
      ctaLabel: HOMEPAGE_GALLERY_CARD.ctaLabel, theme: CARD_THEMES["project-gallery"], galleryHref: "/work",
    });
    return featured;
  }, [projects, totalProjectCount]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReducedMotion(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const updateProgress = () => {
      rafId = 0;
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const stickyHeight = window.innerHeight - HEADER_OFFSET_PX;
      const runway = Math.max(section.offsetHeight - stickyHeight, 1);
      setScrollProgress(clamp((HEADER_OFFSET_PX - rect.top) / runway, 0, 1));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };
    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const track = useMemo(
    () => computeTrackState(scrollProgress, cards.length, 0.26),
    [scrollProgress, cards.length],
  );

  const markImgFailed = useCallback((id: string) => {
    setImgFailed((prev) => ({ ...prev, [id]: true }));
  }, []);

  return (
    <section
      id="work"
      ref={sectionRef}
      className="scroll-mt-[72px] relative bg-white border-t border-slate-900/7 lg:h-[290vh]"
    >
      <div className="hidden lg:flex sticky top-[72px] h-[calc(100vh-72px)] max-h-[828px] min-h-[600px] flex-col justify-center overflow-hidden">
        <div className="w-full max-w-[1320px] mx-auto px-8 xl:px-10 py-6 flex flex-col gap-5">
          <div className="max-w-[640px]">
            <p className="text-[13px] font-medium text-[#2563EB] mb-2">Selected work</p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.75rem)] font-bold leading-[1.06] tracking-[-0.032em] text-[#0B101A]">
              Real problems. <span className="text-[#64748B]">Working solutions.</span>
            </h2>
          </div>

          <div className="relative h-[2px] w-full bg-slate-900/8 rounded-full overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 w-full bg-[#0B101A] origin-left"
              style={{ transform: `scaleX(${Math.max(track.clampedProgress, 0.04)})` }}
            />
          </div>

          <div
            data-testid="work-horizontal-stage"
            className="relative w-full h-[clamp(420px,60vh,515px)]"
          >
            {cards.map((card, index) => {
              const slide = computeCardSlideTransform(
                index,
                track.position,
                reducedMotion ? 0 : 104,
              );
              return (
                <article
                  key={card.id}
                  aria-hidden={!slide.isActive}
                  data-card-id={card.id}
                  className="group absolute inset-0 rounded-[32px] overflow-hidden border"
                  style={{
                    backgroundColor: card.theme.bg,
                    color: card.theme.text,
                    borderColor: card.theme.border,
                    boxShadow: "0 26px 64px -30px rgba(7, 10, 17, 0.28)",
                    transform: `translate3d(${slide.translateXPercent}%, 0, 0) scale(${slide.scale})`,
                    opacity: slide.opacity,
                    zIndex: slide.zIndex,
                    pointerEvents: slide.isActive ? "auto" : "none",
                    willChange: "transform, opacity",
                  }}
                >
                  <WorkCardContent
                    card={card}
                    failed={Boolean(imgFailed[card.id])}
                    onImgError={markImgFailed}
                    onSelectProject={onSelectProject}
                    tabbable={slide.isActive}
                  />
                </article>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:hidden py-16 sm:py-20 overflow-hidden">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="mb-8">
            <p className="text-[13px] font-medium text-[#2563EB] mb-2">Selected work</p>
            <h2 className="font-display text-[clamp(1.9rem,6vw,2.6rem)] font-bold leading-[1.08] tracking-[-0.03em] text-[#0B101A]">
              Real problems. <span className="text-[#64748B]">Working solutions.</span>
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[#475569]">
              Swipe side to side to move through our featured projects and gallery archive.
            </p>
          </div>
          <div
            className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-3 -mx-5 px-5 sm:-mx-8 sm:px-8"
            style={{ scrollbarWidth: "none" }}
          >
            {cards.map((card) => (
              <article
                key={`mobile-${card.id}`}
                className="w-[86vw] max-w-[560px] shrink-0 snap-center rounded-[26px] overflow-hidden border"
                style={{
                  backgroundColor: card.theme.bg,
                  color: card.theme.text,
                  borderColor: card.theme.border,
                  boxShadow: "0 20px 50px -28px rgba(7, 10, 17, 0.24)",
                }}
              >
                <WorkCardContent
                  card={card}
                  failed={Boolean(imgFailed[card.id])}
                  onImgError={markImgFailed}
                  onSelectProject={onSelectProject}
                  tabbable
                  compact
                />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
