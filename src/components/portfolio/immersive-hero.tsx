"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { EASE_OUT_EXPO } from "@/lib/motion-config";
import { MagneticElement, ScrambleText } from "./text-effects";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ImmersiveHeroProps {
  preloaderDone: boolean;
  location: string;
  istTime: string;
  onNavigate: (href: string) => void;
  setCursor: (label: string, variant: "default" | "pointer" | "media") => void;
}

const MINI_INDEX = [
  { num: "01", label: "Brand Identity", href: "#selected-works" },
  { num: "02", label: "Web Experiences", href: "#selected-works" },
  { num: "03", label: "Motion", href: "#services" },
];

export function ImmersiveHero({
  preloaderDone,
  location,
  istTime,
  onNavigate,
  setCursor,
}: ImmersiveHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const lineOneRef = useRef<HTMLSpanElement>(null);
  const lineTwoRef = useRef<HTMLSpanElement>(null);
  const lineThreeRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const mm = gsap.matchMedia();

      // Subtle scroll-linked horizontal drift on desktop
      mm.add("(min-width: 1024px)", () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.5,
          },
        });
        if (lineOneRef.current) {
          tl.to(lineOneRef.current, { xPercent: -6, ease: "none" }, 0);
        }
        if (lineTwoRef.current) {
          tl.to(lineTwoRef.current, { xPercent: 8, ease: "none" }, 0);
        }
        if (lineThreeRef.current) {
          tl.to(lineThreeRef.current, { xPercent: -4, ease: "none" }, 0);
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-screen md:h-screen md:min-h-[680px] flex-col bg-[#0A0A0A] pt-16 overflow-hidden"
    >
      {/* Subtle Swiss 1px vertical hairline grid */}
      <div
        className="pointer-events-none absolute inset-0 z-0 hidden md:block"
        aria-hidden="true"
      >
        <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/[0.04]" />
        <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/[0.04]" />
      </div>

      {/* 3. Sub-Header Metadata Strip */}
      <div className="relative z-10 w-full border-b border-white/[0.08]">
        <div className="mx-auto flex w-full max-w-[1480px] flex-wrap items-center justify-between gap-2 px-5 py-3 md:px-10 font-mono-label text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-[#888888]">
          <span className="flex items-center gap-2">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FF4D2A]" />
            <span>Graphic Designer / Creative Developer</span>
          </span>
          <div className="flex items-center gap-4 md:gap-6">
            <span className="hidden sm:inline">{location}</span>
            <span className="tabular-nums text-[#F5F5F5]/85">
              {istTime || "IST"}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Main Hero Canvas — Full-Width Editorial Typography (No Portrait) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1480px] flex-1 flex-col justify-center px-5 py-8 md:px-10 md:py-4">
        <h1 className="font-display text-[clamp(3.35rem,11.8vw,11.6rem)] font-bold uppercase leading-[0.83] tracking-[-0.045em] text-[#F5F5F5] select-none">
          {/* Line 1: DESIGNING */}
          <span className="block overflow-hidden pb-1">
            <motion.span
              ref={lineOneRef}
              initial={{ y: "108%" }}
              animate={preloaderDone ? { y: "0%" } : { y: "108%" }}
              transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}
              className="block will-change-transform"
            >
              Designing
            </motion.span>
          </span>

          {/* Line 2: what's */}
          <span className="block overflow-hidden pb-1.5">
            <motion.span
              ref={lineTwoRef}
              initial={{ y: "108%" }}
              animate={preloaderDone ? { y: "0%" } : { y: "108%" }}
              transition={{ duration: 0.9, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="block font-editorial italic font-normal lowercase tracking-[-0.01em] text-[#FF4D2A] pl-[0.06em] md:pl-[0.34em] will-change-transform"
            >
              what&apos;s
            </motion.span>
          </span>

          {/* Line 3: NEXT. + right-aligned compact Selected Work mini-index */}
          <span className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <span className="block overflow-hidden">
              <motion.span
                ref={lineThreeRef}
                initial={{ y: "108%" }}
                animate={preloaderDone ? { y: "0%" } : { y: "108%" }}
                transition={{ duration: 0.95, delay: 0.16, ease: EASE_OUT_EXPO }}
                className="block will-change-transform"
              >
                Next<span className="text-[#FF4D2A]">.</span>
              </motion.span>
            </span>

            {/* Right-aligned interactive mini-index (desktop) */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={preloaderDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
              transition={{ duration: 0.75, delay: 0.28, ease: EASE_OUT_EXPO }}
              className="mb-2 w-full max-w-[300px] lg:mb-4 border-t border-white/[0.08] font-mono-label normal-case tracking-normal"
            >
              <p className="py-2 text-[9px] uppercase tracking-[0.22em] text-[#888888]">
                Selected Work Index
              </p>
              <ul className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {MINI_INDEX.map((item) => (
                  <li key={item.num}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.href)}
                      onMouseEnter={() => setCursor("VIEW", "pointer")}
                      onMouseLeave={() => setCursor("", "default")}
                      className="group flex w-full items-center justify-between py-2.5 text-left text-[11px] uppercase tracking-[0.14em] text-[#F5F5F5]/85 transition-all duration-300 hover:translate-x-1 hover:text-[#FF4D2A]"
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-[#FF4D2A]">{item.num}</span>
                        <span className="text-[#888888]">/</span>
                        <span>{item.label}</span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#888888] transition-all duration-300 group-hover:rotate-45 group-hover:text-[#FF4D2A]" />
                    </button>
                  </li>
                ))}
              </ul>
            </motion.div>
          </span>
        </h1>
      </div>

      {/* 5. Bottom Anchor Bar — pinned cleanly inside 100vh */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={preloaderDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={{ duration: 0.7, delay: 0.34, ease: EASE_OUT_EXPO }}
        className="relative z-10 w-full border-t border-white/[0.08] bg-[#0A0A0A]"
      >
        <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-5 px-5 py-5 md:flex-row md:items-center md:justify-between md:px-10 md:py-5">
          {/* Bottom-Left: 2-line bio */}
          <p className="max-w-lg text-sm md:text-[15px] leading-relaxed text-[#A3A3A3]">
            <span className="text-[#F5F5F5]">Sharukh</span> — a graphic designer
            and creative developer crafting expressive typography, brand
            identities, and interactive web experiences.
          </p>

          {/* Bottom-Right: High-contrast pill CTA + SCROLL ↓ indicator */}
          <div className="flex flex-wrap items-center gap-5 md:gap-7">
            <MagneticElement>
              <button
                type="button"
                onClick={() => onNavigate("#selected-works")}
                onMouseEnter={() => setCursor("EXPLORE", "pointer")}
                onMouseLeave={() => setCursor("", "default")}
                className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-[#F5F5F5] px-6 py-3 font-mono-label text-[11px] font-medium uppercase tracking-[0.16em] text-[#0A0A0A] transition-colors duration-300"
              >
                <span
                  className="absolute inset-0 -translate-x-full bg-[#FF4D2A] transition-transform duration-500 ease-out group-hover:translate-x-0"
                  aria-hidden="true"
                />
                <span className="relative z-10">
                  <ScrambleText text="View Selected Work" />
                </span>
                <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
              </button>
            </MagneticElement>

            <button
              type="button"
              onClick={() => onNavigate("#about")}
              onMouseEnter={() => setCursor("SCROLL", "pointer")}
              onMouseLeave={() => setCursor("", "default")}
              className="group flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#888888] transition-colors hover:text-[#FF4D2A]"
            >
              <span>Scroll</span>
              <motion.span
                animate={{ y: [0, 3, 0] }}
                transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </motion.span>
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
