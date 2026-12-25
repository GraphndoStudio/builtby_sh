"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { FeaturedWorkItem } from "@/types/portfolio";
import { MediaThumb } from "./media-thumb";
import { EditorialRule, ScrambleText } from "./text-effects";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HorizontalWorksProps {
  works: FeaturedWorkItem[];
  onSelectWork: (work: FeaturedWorkItem) => void;
  setCursor: (label: string, variant: "default" | "pointer" | "media") => void;
}

export function HorizontalWorks({
  works,
  onSelectWork,
  setCursor,
}: HorizontalWorksProps) {
  const wrapperRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useGSAP(
    () => {
      if (!wrapperRef.current || !trackRef.current || works.length <= 1) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const mm = gsap.matchMedia();

      // Desktop: Pinned horizontal scroll storytelling gallery
      mm.add("(min-width: 1024px)", () => {
        const track = trackRef.current!;
        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - window.innerWidth + 80);

        const tween = gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top top",
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const idx = Math.min(
                works.length - 1,
                Math.floor(self.progress * works.length),
              );
              setActiveIndex(idx);
              if (barRef.current) {
                barRef.current.style.transform = `scaleX(${Math.max(0.02, self.progress)})`;
              }
            },
          },
        });

        return () => {
          tween.kill();
        };
      });

      // Mobile: vertical mask reveals (no broken horizontal pinning)
      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>("[data-mobile-work]").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(14% 0% 0% 0%)", opacity: 0.25 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 0.85,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 86%",
                once: true,
              },
            },
          );
        });
      });

      return () => mm.revert();
    },
    { scope: wrapperRef, dependencies: [works.length] },
  );

  return (
    <section
      id="selected-works"
      ref={wrapperRef}
      className="relative overflow-hidden bg-[#060606] py-20 lg:py-0 lg:flex lg:min-h-screen lg:flex-col lg:justify-between border-t border-[#F4F1EA]/10"
    >
      {/* Top header */}
      <div className="mx-auto w-full max-w-[1480px] px-5 md:px-10 lg:pt-20">
        <EditorialRule index="02" label="Selected Works / Case Studies" />

        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display text-[clamp(2.4rem,5.5vw,5rem)] font-medium uppercase leading-[0.9] tracking-[-0.04em]">
            Featured{" "}
            <span className="font-editorial italic font-normal lowercase text-[#FF4D1C]">
              works
            </span>
          </h2>

          <div className="hidden lg:flex items-center gap-4 font-mono-label text-[11px] uppercase tracking-[0.22em]">
            <span className="text-[#FF4D1C] tabular-nums">
              {String(activeIndex + 1).padStart(2, "0")}
            </span>
            <span className="h-px w-8 bg-[#F4F1EA]/25" />
            <span className="text-[#8C8A84] tabular-nums">
              {String(works.length).padStart(2, "0")}
            </span>
            <span className="ml-4 text-[#8C8A84]">Scroll →</span>
          </div>
        </div>
      </div>

      {/* Desktop horizontal track / Mobile vertical editorial stack */}
      <div
        ref={trackRef}
        className="mt-12 space-y-20 px-5 md:px-10 lg:mt-0 lg:flex lg:w-max lg:items-center lg:gap-14 lg:space-y-0 lg:px-10 lg:pr-24 lg:py-8 will-change-transform"
      >
        {works.map((work, idx) => (
          <article
            key={work.id}
            data-mobile-work
            className="group relative grid gap-6 lg:flex lg:w-[76vw] xl:w-[68vw] lg:max-w-[1160px] lg:shrink-0 lg:grid-cols-12 lg:items-center lg:gap-10"
          >
            {/* Large framed image */}
            <button
              type="button"
              onClick={() => onSelectWork(work)}
              onMouseEnter={() => setCursor("CASE", "media")}
              onMouseLeave={() => setCursor("", "default")}
              className="relative block w-full lg:w-[58%] overflow-hidden border border-[#F4F1EA]/12 bg-[#0C0C0C] text-left"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <MediaThumb
                  kind={work.mediaKind}
                  url={work.mediaUrl}
                  alt={work.title}
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />
              </div>
              <span className="absolute left-4 top-4 bg-[#060606]/85 px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#FF4D1C] border border-[#F4F1EA]/15">
                {String(idx + 1).padStart(2, "0")}
              </span>
            </button>

            {/* Editorial narrative */}
            <div className="lg:w-[42%] flex flex-col justify-between">
              <div>
                <p className="font-mono-label text-[10px] uppercase tracking-[0.22em] text-[#FF4D1C]">
                  {work.tools[0] ?? "Case Study"}
                </p>
                <h3 className="mt-3 font-display text-[clamp(1.7rem,2.8vw,2.75rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[#F4F1EA]">
                  {work.title}
                </h3>
                <p className="mt-2.5 font-editorial italic text-lg md:text-xl text-[#C9C5BC]">
                  {work.subtitle}
                </p>
                <p className="mt-4 line-clamp-3 text-sm md:text-base leading-relaxed text-[#8C8A84]">
                  {work.challenge}
                </p>
              </div>

              <div className="mt-6">
                <div className="flex flex-wrap gap-2">
                  {work.tools.slice(0, 4).map((tool) => (
                    <span
                      key={tool}
                      className="border border-[#F4F1EA]/12 px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#C9C5BC]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectWork(work)}
                  onMouseEnter={() => setCursor("OPEN", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className="group/btn mt-6 inline-flex items-center gap-2.5 border-b border-[#F4F1EA]/30 pb-1.5 font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#F4F1EA] transition-colors hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                >
                  <ScrambleText text="View Case Study" />
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:rotate-45" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Desktop bottom hairline progress */}
      <div className="hidden lg:block mx-auto w-full max-w-[1480px] px-10 pb-8">
        <div className="relative h-[2px] w-full bg-[#F4F1EA]/12 overflow-hidden">
          <div
            ref={barRef}
            style={{ transform: "scaleX(0.02)" }}
            className="absolute inset-y-0 left-0 w-full origin-left bg-[#FF4D1C] will-change-transform"
          />
        </div>
      </div>
    </section>
  );
}
