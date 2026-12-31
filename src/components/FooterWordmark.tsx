"use client";

import type { ReactNode } from "react";
import { useRef, useState } from "react";

const WORDMARK_LETTERS = [
  { char: "D", offset: 0 },
  { char: "O", offset: -6 },
  { char: "R", offset: 3 },
  { char: "V", offset: -4 },
  { char: "A", offset: 6 },
  { char: "N", offset: -2 },
  { char: "T", offset: -7 },
  { char: "E", offset: 4 },
  { char: "C", offset: -3 },
  { char: "H", offset: 2 },
  { char: ".", offset: 0 },
];

export function FooterWordmark({ children }: { children: ReactNode }) {
  const [spotlightX, setSpotlightX] = useState<number | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = wordmarkRef.current?.getBoundingClientRect();
    if (!rect) return;
    setSpotlightX(((e.clientX - rect.left) / rect.width) * 100);
  };

  const glow = spotlightX !== null
    ? `radial-gradient(ellipse 42% 85% at ${spotlightX}% 55%, rgba(37,99,235,0.28) 0%, rgba(14,47,118,0.12) 45%, rgba(7,10,17,0) 78%)`
    : "radial-gradient(ellipse 58% 75% at 50% 60%, rgba(37,99,235,0.15) 0%, rgba(14,47,118,0.08) 48%, rgba(7,10,17,0) 78%)";

  return (
    <div
      ref={wordmarkRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setSpotlightX(null)}
      className="relative w-full overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center select-none overflow-hidden"
      >
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{ background: glow }}
        />
        <div className="relative flex items-center justify-center w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 translate-y-[-2%]">
          <p
            className="font-display font-extrabold tracking-[-0.025em] leading-[0.88] whitespace-nowrap text-[clamp(2.5rem,11.6vw,11.4rem)] flex items-baseline justify-center gap-[0.012em] w-full origin-center"
            style={{ transform: "scaleY(1.48)" }}
          >
            {WORDMARK_LETTERS.map((item, idx) => (
              <span
                key={`${item.char}-${idx}`}
                className="inline-block bg-clip-text text-transparent transition-[transform,opacity] duration-300 ease-out"
                style={{
                  transform: `translateY(${item.offset}px)`,
                  backgroundImage:
                    "linear-gradient(180deg, rgba(203,213,225,0.17) 0%, rgba(100,116,139,0.07) 66%, rgba(7,10,17,0.01) 100%)",
                }}
              >
                {item.char}
              </span>
            ))}
          </p>
        </div>
        <div
          className="absolute inset-x-0 bottom-0 h-[28%]"
          style={{
            background:
              "linear-gradient(to top, #070A11 0%, rgba(7,10,17,0.42) 55%, rgba(7,10,17,0) 100%)",
          }}
        />
      </div>
      {children}
    </div>
  );
}
