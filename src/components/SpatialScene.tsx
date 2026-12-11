"use client";

import { useEffect, useRef, useState } from "react";
import { mountSpatialScene } from "@/lib/spatial-scene-engine";

/** Procedural geometry only: no models, textures, or external visual assets. */
export function SpatialScene({ layer = 0 }: { layer?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const activeLayer = useRef(layer);
  const [ready, setReady] = useState(false);
  const [paused, setPaused] = useState(false);
  const pauseRef = useRef(false);
  const redraw = useRef<() => void>(() => {});

  useEffect(() => {
    activeLayer.current = layer;
    redraw.current();
  }, [layer]);

  useEffect(() => {
    pauseRef.current = paused;
    redraw.current();
  }, [paused]);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let disposed = false;
    let cleanup = () => {};
    const initialize = () => {
      import("three")
        .then((THREE) => {
          if (disposed) return;
          cleanup = mountSpatialScene(THREE, container, { activeLayer, pauseRef, redraw }, setReady);
        })
        .catch(() => { /* HTML diagram remains available when WebGL cannot load. */ });
    };

    let idle: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if ("requestIdleCallback" in window) {
        idle = window.requestIdleCallback(initialize, { timeout: 2000 });
      } else {
        timer = setTimeout(initialize, 200);
      }
    };
    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      disposed = true;
      window.removeEventListener("load", schedule);
      if (idle !== undefined) window.cancelIdleCallback(idle);
      if (timer !== undefined) clearTimeout(timer);
      cleanup();
    };
  }, []);

  return (
    <div className="scene-shell">
      <div ref={host} className="scene-canvas" aria-hidden="true" />
      {!ready && (
        <div className="scene-fallback" aria-hidden="true">
          <div>Experience</div>
          <div>Intelligence</div>
          <div>Infrastructure</div>
        </div>
      )}
      <div className="scene-label label-top">
        EXPERIENCE <span>Web · Mobile · Portals</span>
      </div>
      <div className="scene-label label-bottom">
        CONNECTED BY DESIGN <span>One system. Built around you.</span>
      </div>
      {ready && (
        <button
          className="motion-control"
          type="button"
          onClick={() => setPaused(!paused)}
          aria-pressed={paused}
        >
          {paused ? "Resume motion" : "Pause motion"}
        </button>
      )}
    </div>
  );
}
