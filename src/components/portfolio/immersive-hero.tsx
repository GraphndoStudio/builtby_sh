"use client";

import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { EASE_OUT_EXPO } from "@/lib/motion-config";
import { MagneticElement, ScrambleText } from "./text-effects";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const HeroCanvas = dynamic(
  () => import("./hero-canvas").then((mod) => mod.HeroCanvas),
  { ssr: false },
);

interface ImmersiveHeroProps {
  preloaderDone: boolean;
  portraitUrl?: string;
  location: string;
  locationLine: string;
  istTime: string;
  onNavigate: (href: string) => void;
  setCursor: (label: string, variant: "default" | "pointer" | "media") => void;
}

export function ImmersiveHero({
  preloaderDone,
  portraitUrl,
  location,
  locationLine,
  istTime,
  onNavigate,
  setCursor,
}: ImmersiveHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const lineOneRef = useRef<HTMLSpanElement>(null);
  const lineTwoRef = useRef<HTMLSpanElement>(null);
  const lineThreeRef = useRef<HTMLSpanElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  // Only treat portraitUrl as real if it exists and is not an Unsplash placeholder
  const hasRealPortrait =
    Boolean(portraitUrl) && !portraitUrl?.includes("unsplash.com");

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 0.6,
        },
      });

      if (lineOneRef.current) {
        tl.to(lineOneRef.current, { xPercent: -8, opacity: 0.35, ease: "none" }, 0);
      }
      if (lineTwoRef.current) {
        tl.to(lineTwoRef.current, { xPercent: 10, opacity: 0.25, ease: "none" }, 0);
      }
      if (lineThreeRef.current) {
        tl.to(lineThreeRef.current, { xPercent: -5, yPercent: -12, opacity: 0.3, ease: "none" }, 0);
      }
      if (portraitRef.current) {
        tl.to(
          portraitRef.current,
          { yPercent: 16, scale: 0.94, opacity: 0.2, ease: "none" },
          0,
        );
      }
    },
    { scope: sectionRef },
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-between overflow-x-clip px-5 pb-8 pt-24 md:px-10 md:pb-10 md:pt-28"
    >
      {/* ============================================================
          LAYER 1 — ATMOSPHERE (Radial ember glow + architectural guides)
      ============================================================ */}
      <div
        className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_58%_46%,rgba(255,77,28,0.16),transparent_44%),radial-gradient(circle_at_22%_72%,rgba(255,77,28,0.06),transparent_40%),linear-gradient(to_bottom,rgba(6,6,6,0.2),rgba(6,6,6,0.92))]"
        aria-hidden="true"
      />
      {/* Subtle architectural crosshair rails */}
      <div
        className="pointer-events-none absolute inset-0 z-0 hidden md:block"
        aria-hidden="true"
      >
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#F4F1EA]/[0.04]" />
        <div className="absolute inset-x-0 top-1/2 h-px bg-[#F4F1EA]/[0.04]" />
      </div>

      {/* ============================================================
          LAYER 2 — INTERACTIVE 3D SCULPTURAL CENTERPIECE
      ============================================================ */}
      <HeroCanvas />

      {/* ============================================================
          LAYER 5 (TOP) — TECHNICAL METADATA STRIP
      ============================================================ */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1480px] flex-wrap items-center justify-between gap-4 font-mono-label text-[10px] md:text-[11px] uppercase tracking-[0.22em] text-[#8C8A84]">
        <span className="flex items-center gap-2.5">
          <span className="inline-block h-1.5 w-1.5 bg-[#FF4D1C]" />
          <span>Creative Engineering &amp; Visual Identity</span>
        </span>
        <div className="flex items-center gap-5 md:gap-7">
          <span className="hidden sm:inline">{location}</span>
          <span className="tabular-nums text-[#F4F1EA]/85">{istTime || "IST"}</span>
        </div>
      </div>

      {/* ============================================================
          LAYERS 3 + 4 — ASYMMETRIC LAYERED PORTRAIT + OVERLAPPING TYPE
      ============================================================ */}
      <div className="relative z-20 mx-auto my-auto grid w-full max-w-[1480px] items-center py-8 md:py-12 lg:min-h-[62vh]">
        {/* LAYER 3 — EDITORIAL PORTRAIT (asymmetric right-center plane) */}
        <div className="relative order-2 mx-auto mt-8 w-[240px] sm:w-[270px] md:w-[300px] lg:order-none lg:absolute lg:right-[6%] lg:top-1/2 lg:mt-0 lg:w-[310px] xl:right-[8%] xl:w-[350px] lg:-translate-y-1/2 z-10">
          <motion.div
            ref={portraitRef}
            initial={{ opacity: 0, scale: 0.92, clipPath: "inset(100% 0% 0% 0%)" }}
            animate={
              preloaderDone
                ? { opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0%)" }
                : { opacity: 0, scale: 0.92, clipPath: "inset(100% 0% 0% 0%)" }
            }
            transition={{ duration: 1.05, delay: 0.2, ease: EASE_OUT_EXPO }}
            onMouseEnter={() => setCursor("SHARUKH", "media")}
            onMouseLeave={() => setCursor("", "default")}
            className="group relative w-full lg:pointer-events-auto"
          >
            {/* Architectural corner brackets */}
            <span
              className="pointer-events-none absolute -left-2 -top-2 h-4 w-4 border-l border-t border-[#FF4D1C]/80"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute -bottom-2 -right-2 h-4 w-4 border-b border-r border-[#FF4D1C]/80"
              aria-hidden="true"
            />

            <div className="relative aspect-[3/4] w-full overflow-hidden border border-[#F4F1EA]/15 bg-[#0C0C0C]">
              {hasRealPortrait ? (
                <>
                  {/* Subtle RGB chromatic burnt-orange offset layer on hover */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={portraitUrl}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top opacity-0 mix-blend-screen transition-all duration-500 ease-out group-hover:translate-x-[5px] group-hover:opacity-35"
                    style={{ filter: "sepia(1) saturate(4) hue-rotate(-25deg)" }}
                  />
                  {/* Primary real portrait with dark obsidian editorial treatment */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={portraitUrl}
                    alt="Sharukh H — Graphic Designer and Creative Developer"
                    className="relative h-full w-full object-cover object-top grayscale contrast-[1.12] brightness-[0.88] transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:grayscale-0 group-hover:brightness-[0.98]"
                  />
                </>
              ) : (
                /* Clean abstract architectural frame fallback if no portrait URL exists */
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#0C0C0C] p-6 text-center">
                  <div className="h-24 w-24 rounded-full border border-[#FF4D1C]/50" />
                  <p className="mt-4 font-mono-label text-[10px] uppercase tracking-[0.22em] text-[#8C8A84]">
                    Sharukh H
                  </p>
                </div>
              )}

              {/* Atmospheric bottom fade into obsidian */}
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060606]/90 via-transparent to-[#060606]/15"
                aria-hidden="true"
              />
            </div>

            {/* Technical frame label */}
            <div className="mt-2.5 flex items-center justify-between font-mono-label text-[9px] uppercase tracking-[0.22em] text-[#8C8A84]">
              <span className="text-[#FF4D1C]">01 / SHARUKH H</span>
              <span>DESIGN × CODE</span>
            </div>
          </motion.div>
        </div>

        {/* LAYER 4 — MONUMENTAL OVERLAPPING TYPOGRAPHY */}
        <div className="relative z-20 order-1 lg:order-none pointer-events-none select-none">
          <h1 className="font-display text-[clamp(3.35rem,11.6vw,11.8rem)] font-medium uppercase leading-[0.84] tracking-[-0.048em] text-[#F4F1EA]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                ref={lineOneRef}
                initial={{ y: "105%", filter: "blur(8px)", opacity: 0 }}
                animate={
                  preloaderDone
                    ? { y: "0%", filter: "blur(0px)", opacity: 1 }
                    : { y: "105%", filter: "blur(8px)", opacity: 0 }
                }
                transition={{ duration: 0.92, ease: EASE_OUT_EXPO }}
                className="block will-change-transform"
              >
                Designing
              </motion.span>
            </span>

            <span className="block overflow-hidden pb-2">
              <motion.span
                ref={lineTwoRef}
                initial={{ y: "105%", filter: "blur(8px)", opacity: 0 }}
                animate={
                  preloaderDone
                    ? { y: "0%", filter: "blur(0px)", opacity: 1 }
                    : { y: "105%", filter: "blur(8px)", opacity: 0 }
                }
                transition={{ duration: 0.95, delay: 0.09, ease: EASE_OUT_EXPO }}
                className="block font-editorial italic font-normal lowercase tracking-[-0.015em] text-[#FF4D1C] pl-[0.08em] md:pl-[0.38em] will-change-transform"
              >
                what&apos;s
              </motion.span>
            </span>

            <span className="block overflow-hidden">
              <motion.span
                ref={lineThreeRef}
                initial={{ y: "105%", filter: "blur(8px)", opacity: 0 }}
                animate={
                  preloaderDone
                    ? { y: "0%", filter: "blur(0px)", opacity: 1 }
                    : { y: "105%", filter: "blur(8px)", opacity: 0 }
                }
                transition={{ duration: 0.98, delay: 0.17, ease: EASE_OUT_EXPO }}
                className="block will-change-transform"
              >
                Next<span className="text-[#FF4D1C]">.</span>
              </motion.span>
            </span>
          </h1>

          {/* Supporting positioning copy + contrasting CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={preloaderDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
            transition={{ duration: 0.85, delay: 0.34, ease: EASE_OUT_EXPO }}
            className="pointer-events-auto mt-8 md:mt-12 max-w-xl"
          >
            <p className="text-base md:text-lg leading-relaxed text-[#C9C5BC]">
              I&apos;m <span className="text-[#F4F1EA]">Sharukh</span> — a graphic
              designer and creative developer crafting distinctive visual
              identities and immersive digital experiences.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <MagneticElement>
                <button
                  type="button"
                  onClick={() => onNavigate("#selected-works")}
                  onMouseEnter={() => setCursor("EXPLORE", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className="group relative inline-flex items-center gap-3 overflow-hidden bg-[#FF4D1C] px-7 py-4 font-mono-label text-[11px] font-medium uppercase tracking-[0.2em] text-[#060606] transition-colors duration-300"
                >
                  <span
                    className="absolute inset-0 -translate-x-full bg-[#F4F1EA] transition-transform duration-500 ease-out group-hover:translate-x-0"
                    aria-hidden="true"
                  />
                  <span className="relative z-10">
                    <ScrambleText text="Explore Selected Work" />
                  </span>
                  <ArrowUpRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
                </button>
              </MagneticElement>

              <MagneticElement>
                <button
                  type="button"
                  onClick={() => onNavigate("#contact")}
                  onMouseEnter={() => setCursor("HELLO", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className="group inline-flex items-center gap-3 border border-[#F4F1EA]/25 bg-[#060606]/55 px-7 py-4 font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#F4F1EA] backdrop-blur-sm transition-colors duration-300 hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                >
                  <span>Start a Project</span>
                </button>
              </MagneticElement>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ============================================================
          LAYER 5 (BOTTOM) — SEAMLESS SCROLL TRANSITION BAR
      ============================================================ */}
      <div className="relative z-30 mx-auto flex w-full max-w-[1480px] items-center justify-between border-t border-[#F4F1EA]/12 pt-5 font-mono-label text-[10px] uppercase tracking-[0.22em] text-[#8C8A84]">
        <span className="flex items-center gap-3">
          <span className="hidden sm:inline-block h-px w-8 bg-[#FF4D1C]" />
          <span>{locationLine}</span>
        </span>

        <button
          type="button"
          onClick={() => onNavigate("#about")}
          onMouseEnter={() => setCursor("SCROLL", "pointer")}
          onMouseLeave={() => setCursor("", "default")}
          className="group flex items-center gap-2.5 text-[#F4F1EA] transition-colors hover:text-[#FF4D1C]"
        >
          <span>Scroll to Explore</span>
          <motion.span
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </motion.span>
        </button>
      </div>
    </section>
  );
}
