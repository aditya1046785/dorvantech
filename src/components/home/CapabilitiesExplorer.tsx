"use client";

import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import {
  CAPABILITIES,
  LAYER_IMAGES,
  LAYER_LABELS,
  type CapabilityItem,
} from "@/content/home-capabilities";
import type { LayerId } from "@/content/home-layers";
import { useReveal } from "@/hooks/useReveal";

interface CapabilitiesExplorerProps {
  onDiscussCapability: (cap: CapabilityItem) => void;
}

function LayerStackArtwork({ activeLayer }: { activeLayer: LayerId }) {
  const [failedMap, setFailedMap] = useState<Partial<Record<LayerId, boolean>>>({});
  const asset = LAYER_IMAGES[activeLayer];

  if (failedMap[activeLayer]) {
    return (
      <div className="hidden sm:flex shrink-0 w-32 h-32 md:w-36 md:h-36 rounded-[18px] border border-white/10 bg-[#0B101A] items-center justify-center p-3 text-center">
        <span className="font-mono text-[11px] text-blue-300 uppercase tracking-[0.06em]">
          {activeLayer}
        </span>
      </div>
    );
  }

  return (
    <div className="hidden sm:block shrink-0 w-32 h-32 md:w-40 md:h-40 rounded-[20px] overflow-hidden border border-white/8 bg-[#0D121D]">
      <img
        src={asset.src}
        alt={asset.alt}
        onError={() => setFailedMap((prev) => ({ ...prev, [activeLayer]: true }))}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export function CapabilitiesExplorer({ onDiscussCapability }: CapabilitiesExplorerProps) {
  const [selectedId, setSelectedId] = useState<string>(CAPABILITIES[0].id);
  const { ref: headingRef, isVisible: headingVisible } = useReveal();
  const active = CAPABILITIES.find((item) => item.id === selectedId) ?? CAPABILITIES[0];

  return (
    <section id="capabilities" className="scroll-mt-[72px] bg-[#070A11] text-white py-20 sm:py-28">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-10">
        <div
          ref={headingRef}
          className={`flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-14 sm:mb-16 reveal-base ${
            headingVisible ? "is-visible" : ""
          }`}
        >
          <div className="max-w-[660px]">
            <p className="text-[13px] font-medium text-blue-400 mb-3">Our capabilities</p>
            <h2 className="font-display text-[clamp(2.1rem,3.8vw,3.3rem)] font-bold leading-[1.06] tracking-[-0.032em] text-white">
              The right pieces.
              <br />
              <span className="text-slate-400">One connected system.</span>
            </h2>
          </div>
          <p className="text-[15px] leading-[1.6] text-slate-400 max-w-[380px]">
            Start with what you need most today. We help connect the rest cleanly as your business grows.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div
            role="tablist"
            aria-label="Service capabilities"
            className="lg:col-span-5 divide-y divide-white/10 border-y border-white/10"
          >
            {CAPABILITIES.map((cap) => {
              const isSelected = cap.id === selectedId;
              return (
                <button
                  key={cap.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(cap.id)}
                  className={`w-full text-left py-4 sm:py-5 px-3 sm:px-4 flex items-center justify-between gap-4 transition-all duration-150 cursor-pointer rounded-none ${
                    isSelected
                      ? "bg-white/[0.06] text-white"
                      : "text-slate-300 hover:bg-white/[0.03] hover:text-white"
                  }`}
                >
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span
                      className={`font-mono text-[12px] tabular-nums shrink-0 ${
                        isSelected ? "text-blue-400" : "text-slate-500"
                      }`}
                    >
                      {cap.index}
                    </span>
                    <span className="font-display text-[15px] sm:text-[16px] font-medium truncate">
                      {cap.title}
                    </span>
                  </div>
                  <span
                    className={`text-[18px] leading-none shrink-0 transition-transform duration-200 ${
                      isSelected ? "text-blue-400 rotate-45" : "text-slate-500"
                    }`}
                    aria-hidden="true"
                  >
                    +
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 lg:sticky lg:top-[100px]">
            <div
              key={active.id}
              data-testid="capability-detail-panel"
              className="rounded-[28px] border border-white/10 bg-[#0D121D] p-7 sm:p-10 animate-panel-enter"
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
                <div className="flex flex-wrap items-center gap-5 text-[12px]">
                  {LAYER_LABELS.map((layer) => (
                    <span
                      key={layer.id}
                      className={`transition-colors ${
                        active.layer === layer.id
                          ? "text-blue-300 font-semibold"
                          : "text-slate-500"
                      }`}
                    >
                      {layer.label}
                    </span>
                  ))}
                </div>
                <span className="font-mono text-[12px] text-slate-500 tabular-nums">
                  {active.index} / 07
                </span>
              </div>

              <div className="my-7 flex items-center justify-between gap-6">
                <h3 className="font-display text-[clamp(1.5rem,2.6vw,2.15rem)] font-bold tracking-[-0.025em] leading-[1.16] text-white max-w-[420px]">
                  {active.headline}
                </h3>
                <LayerStackArtwork activeLayer={active.layer} />
              </div>

              <p className="text-[15px] leading-[1.66] text-slate-300 max-w-[580px]">
                {active.description}
              </p>

              <div className="mt-7 pt-6 border-t border-white/10">
                <p className="text-[13px] font-medium text-slate-400 mb-4">
                  What this typically includes
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {active.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-[14px] text-slate-200">
                      <Check className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-[13px] text-slate-400 max-w-[340px]">
                  <strong className="text-slate-200 font-medium">Ideal for: </strong>
                  {active.idealFor}
                </p>
                <button
                  type="button"
                  onClick={() => onDiscussCapability(active)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#0B101A] text-[13px] font-semibold hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
                >
                  <span>Discuss this service</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
