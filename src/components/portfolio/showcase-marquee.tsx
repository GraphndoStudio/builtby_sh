"use client";

import type { HeroMockupMedia } from "@/types/portfolio";
import { MediaThumb } from "./media-thumb";

interface ShowcaseMarqueeProps {
  items: HeroMockupMedia[];
  onSelect: (item: HeroMockupMedia) => void;
  setCursor: (label: string, variant: "default" | "pointer" | "media") => void;
}

export function ShowcaseMarquee({
  items,
  onSelect,
  setCursor,
}: ShowcaseMarqueeProps) {
  if (!items.length) return null;

  // Curate two crisp rows for balanced DOM weight & silky 60fps scrolling
  const rowOne = items.slice(0, 10);
  const rowTwo = items.slice(10, 20).length >= 5 ? items.slice(10, 20) : [...items.slice(0, 10)].reverse();

  return (
    <div
      className="relative space-y-3 md:space-y-5 overflow-hidden py-4"
      style={{
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
        maskImage:
          "linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)",
      }}
    >
      {/* Subtle obsidian edge-fade gradients for seamless enter/exit */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 sm:w-20 md:w-32 bg-gradient-to-r from-[#060606] to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 sm:w-20 md:w-32 bg-gradient-to-l from-[#060606] to-transparent"
        aria-hidden="true"
      />

      {/* Row 1 — leftwards */}
      <div className="relative flex overflow-hidden">
        <div className="marquee-track animate-marquee-left flex w-max gap-3 pr-3 md:gap-5 md:pr-5">
          {[...rowOne, ...rowOne].map((item, idx) => (
            <button
              key={`r1-${item.id}-${idx}`}
              type="button"
              onClick={() => onSelect(item)}
              onMouseEnter={() => setCursor("VIEW", "media")}
              onMouseLeave={() => setCursor("", "default")}
              className="group relative h-[135px] w-[195px] sm:h-[175px] sm:w-[260px] md:h-[260px] md:w-[390px] shrink-0 overflow-hidden border border-[#F4F1EA]/10 bg-[#0E0E0E] text-left"
            >
              <MediaThumb
                kind={item.mediaKind}
                url={item.mediaUrl}
                alt={item.caption}
                sizes="(max-width: 640px) 195px, (max-width: 768px) 260px, 390px"
                quality={72}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060606]/90 via-transparent to-transparent opacity-0 transition-opacity duration-400 group-hover:opacity-100" />
              <div className="absolute inset-x-0 bottom-0 p-3 md:p-4 translate-y-2 opacity-0 transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100">
                <p className="font-mono-label text-[9px] md:text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                  {item.category ?? "Archive"}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs md:text-sm text-[#F4F1EA]">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Row 2 — rightwards */}
      <div className="relative flex overflow-hidden">
        <div className="marquee-track animate-marquee-right flex w-max gap-3 pr-3 md:gap-5 md:pr-5">
          {[...rowTwo, ...rowTwo].map((item, idx) => (
            <button
              key={`r2-${item.id}-${idx}`}
              type="button"
              onClick={() => onSelect(item)}
              onMouseEnter={() => setCursor("VIEW", "media")}
              onMouseLeave={() => setCursor("", "default")}
              className="group relative h-[135px] w-[195px] sm:h-[175px] sm:w-[260px] md:h-[260px] md:w-[390px] shrink-0 overflow-hidden border border-[#F4F1EA]/10 bg-[#0E0E0E] text-left"
            >
              <MediaThumb
                kind={item.mediaKind}
                url={item.mediaUrl}
                alt={item.caption}
                sizes="(max-width: 640px) 195px, (max-width: 768px) 260px, 390px"
                quality={72}
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060606]/90 via-transparent to-transparent opacity-0 transition-opacity duration-400 group-hover:opacity-100" />
              <div className="absolute inset-x-0 bottom-0 p-3 md:p-4 translate-y-2 opacity-0 transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100">
                <p className="font-mono-label text-[9px] md:text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                  {item.category ?? "Archive"}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs md:text-sm text-[#F4F1EA]">
                  {item.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
