"use client";

import { useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SYSTEM_LAYERS, type LayerId } from "@/content/home-layers";
import { HeroGateway } from "./HeroGateway";

interface HeroSectionProps {
  onNavigate: (sectionId: string) => void;
  onSelectNeed: (need: string) => void;
}

export function HeroSection({ onNavigate, onSelectNeed }: HeroSectionProps) {
  const [activeLayerId, setActiveLayerId] = useState<LayerId>("experience");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [imgFailed, setImgFailed] = useState(false);
  const frameRef = useRef<HTMLDivElement | null>(null);

  const activeLayer =
    SYSTEM_LAYERS.find((layer) => layer.id === activeLayerId) ?? SYSTEM_LAYERS[0];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx * 14, y: ny * 10 });
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#FBFBFD] pt-[96px] sm:pt-[108px] pb-14 sm:pb-20"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="animate-atmospheric absolute -top-[18%] -left-[12%] w-[68%] h-[68%] rounded-full opacity-55"
          style={{
            background:
              "radial-gradient(circle, rgba(191,219,254,0.75) 0%, rgba(219,234,254,0.32) 45%, rgba(251,251,253,0) 76%)",
            filter: "blur(42px)",
          }}
        />
        <div
          className="animate-atmospheric absolute top-[8%] -right-[10%] w-[58%] h-[62%] rounded-full opacity-50"
          style={{
            background:
              "radial-gradient(circle, rgba(226,232,240,0.85) 0%, rgba(232,225,213,0.4) 48%, rgba(251,251,253,0) 78%)",
            filter: "blur(52px)",
            animationDelay: "-6s",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background: "linear-gradient(to top, #FBFBFD 0%, rgba(251,251,253,0) 100%)",
          }}
        />
      </div>

      <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 relative z-10">
            <p className="text-[13px] font-medium text-[#2563EB] tracking-[0.01em] mb-5">
              Your business, connected.
            </p>
            <h1 className="font-display text-[clamp(2.5rem,5.2vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.038em] text-[#0B101A]">
              Good ideas.
              <br />
              Great systems.
              <br />
              <span className="text-[#475569]">Built together.</span>
            </h1>
            <p className="mt-6 max-w-[490px] text-[16px] sm:text-[17px] leading-[1.62] text-[#475569]">
              Custom websites, software, and AI systems built around how your business actually works—from the first conversation to calm life after launch.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate("#contact")}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#0B101A] text-white text-[14px] font-medium hover:bg-[#1E293B] active:scale-[0.98] transition-all duration-150 shadow-[0_12px_28px_rgba(11,16,26,0.16)] cursor-pointer whitespace-nowrap"
              >
                <span>Discuss your project</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("#work")}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-slate-900/12 bg-white/75 backdrop-blur-sm text-[#0B101A] text-[14px] font-medium hover:bg-white hover:border-slate-900/24 transition-all duration-150 cursor-pointer whitespace-nowrap"
              >
                <span>Explore our work</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-7 pt-5 border-t border-slate-900/8 flex flex-wrap items-center gap-x-4 sm:gap-x-3 gap-y-1.5 text-[13px] text-[#64748B]">
              <span>Founder-led</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span>Clear scope upfront</span>
              <span className="hidden sm:inline" aria-hidden="true">·</span>
              <span>Direct line to your builder</span>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div
              ref={frameRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setTilt({ x: 0, y: 0 })}
              className="relative aspect-[16/10] lg:aspect-[5/4] rounded-[28px] overflow-hidden border border-slate-900/8 bg-[#E6ECF3] shadow-[0_32px_70px_-28px_rgba(15,23,42,0.22)]"
            >
              {!imgFailed ? (
                <img
                  src="/images/home/hero-sculpture.jpg"
                  alt="Sculpted 3D architectural forms in matte porcelain, cobalt glass, brushed titanium, and brass connected into one unified system"
                  onError={() => setImgFailed(true)}
                  className="w-full h-full object-cover transition-transform duration-300 ease-out will-change-transform"
                  style={{
                    transform: `scale(1.06) translate3d(${tilt.x}px, ${tilt.y}px, 0)`,
                  }}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#DCE5F2] via-[#EEF2F7] to-[#E8E1D5] flex items-center justify-center p-8 text-center">
                  <div>
                    <p className="font-display text-2xl font-bold text-[#0B101A]">DORVANTECH.</p>
                    <p className="mt-2 text-sm text-[#475569]">Connected systems by design</p>
                  </div>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0B101A]/72 via-[#0B101A]/28 to-transparent"
              />
              <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.04em] text-white/80 tabular-nums">
                    {activeLayer.index} / Active layer
                  </p>
                  <p className="font-display text-[17px] font-semibold leading-tight mt-0.5">
                    {activeLayer.title}
                  </p>
                </div>
                <p className="hidden sm:block text-[12px] text-white/85 text-right max-w-[210px] leading-snug">
                  One system across design, intelligence, and infrastructure.
                </p>
              </div>
            </div>
          </div>
        </div>

        <HeroGateway
          layers={SYSTEM_LAYERS}
          activeLayer={activeLayer}
          onSelectLayer={setActiveLayerId}
          onScopeLayer={(need) => {
            onSelectNeed(need);
            onNavigate("#contact");
          }}
        />
      </div>
    </section>
  );
}
