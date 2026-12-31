"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { LAYER_NEED_MAP, type LayerId, type SystemLayer } from "@/content/home-layers";

interface HeroGatewayProps {
  layers: SystemLayer[];
  activeLayer: SystemLayer;
  onSelectLayer: (id: LayerId) => void;
  onScopeLayer: (need: string) => void;
}

export function HeroGateway({
  layers,
  activeLayer,
  onSelectLayer,
  onScopeLayer,
}: HeroGatewayProps) {
  return (
    <div className="mt-12 sm:mt-16">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {layers.map((layer) => {
          const isActive = layer.id === activeLayer.id;
          return (
            <button
              key={layer.id}
              type="button"
              onClick={() => onSelectLayer(layer.id)}
              aria-pressed={isActive}
              className={`group text-left rounded-[20px] p-6 border transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[168px] ${
                isActive
                  ? "bg-[#0B101A] border-[#0B101A] text-white shadow-[0_20px_40px_-20px_rgba(11,16,26,0.45)]"
                  : "bg-white/85 backdrop-blur-sm border-slate-900/8 text-[#0B101A] hover:bg-white hover:border-slate-900/18"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span
                    className={`font-mono text-[12px] tabular-nums ${
                      isActive ? "text-blue-300" : "text-[#64748B]"
                    }`}
                  >
                    {layer.index}
                  </span>
                  <h2 className="mt-1.5 font-display text-[21px] font-semibold tracking-[-0.02em] text-inherit">
                    {layer.title}
                  </h2>
                </div>
                <span
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-full border shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                    isActive
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-slate-900/10 bg-slate-50 text-[#0B101A]"
                  }`}
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
              <p
                className={`mt-4 text-[14px] leading-[1.52] ${
                  isActive ? "text-slate-300" : "text-[#475569]"
                }`}
              >
                {layer.headline}
              </p>
            </button>
          );
        })}
      </div>

      <div
        key={activeLayer.id}
        data-testid="active-layer-panel"
        className="mt-4 rounded-[20px] border border-slate-900/8 bg-white/90 px-6 py-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 animate-panel-enter"
      >
        <div className="max-w-[600px]">
          <p className="text-[14px] sm:text-[15px] leading-[1.6] text-[#334155]">
            <strong className="font-semibold text-[#0B101A]">
              {activeLayer.title}:{" "}
            </strong>
            {activeLayer.description}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#64748B]">
            {activeLayer.deliverables.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-3">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onScopeLayer(LAYER_NEED_MAP[activeLayer.id])}
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#2563EB] hover:text-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-center"
        >
          <span>Scope {activeLayer.title.toLowerCase()}</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
