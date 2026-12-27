"use client";

import type { PointerEvent } from "react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import type { FeaturedWorkItem } from "@/types/portfolio";
import { EASE_OUT_EXPO } from "@/lib/motion-config";
import { EditorialRule } from "./text-effects";

interface SimpleWorksProps {
  works: FeaturedWorkItem[];
  onSelectWork: (work: FeaturedWorkItem) => void;
  setCursor: (label: string, variant: "default" | "pointer" | "media") => void;
}

function trackPointerSpotlight(e: PointerEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
}

export function SimpleWorks({
  works,
  onSelectWork,
  setCursor,
}: SimpleWorksProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (!works.length) return null;

  return (
    <section
      id="selected-works"
      className="relative border-t border-white/[0.08] bg-black px-6 sm:px-8 py-20 md:px-14 lg:px-20 md:py-24"
    >
      <div className="mx-auto max-w-[1280px]">
        <EditorialRule index="02" label="Selected Works / Editorial Index" />

        {/* Compact Masked Editorial Header */}
        <div className="mb-10 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display text-[clamp(2.2rem,5vw,4.3rem)] font-bold uppercase leading-[0.88] tracking-[-0.045em] text-[#F5F5F5]">
            <span className="block overflow-hidden pb-0.5">
              <motion.span
                initial={{ y: "108%" }}
                whileInView={{ y: "0%" }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
                className="block will-change-transform"
              >
                Selected{" "}
                <span className="font-editorial italic font-normal lowercase tracking-[-0.015em] text-[#FF4D2A]">
                  works.
                </span>
              </motion.span>
            </span>
          </h2>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="flex flex-col gap-1 md:items-end md:text-right"
          >
            <p className="font-mono-label text-[10px] uppercase tracking-[0.22em] text-[#FF4D2A]">
              {String(works.length).padStart(2, "0")} Case Studies · Hover to Preview
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-[#8C8A84] md:text-sm">
              Click any row to open the full visual case study and live links.
            </p>
          </motion.div>
        </div>

        {/* Compact Full-Width Stacked Editorial Index */}
        <div className="divide-y divide-white/[0.11] border-y border-white/[0.11]">
          {works.map((work, idx) => {
            const isActive = hoveredId === work.id;
            const num = String(idx + 1).padStart(2, "0");

            return (
              <motion.article
                key={work.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.05,
                  ease: EASE_OUT_EXPO,
                }}
                onPointerMove={trackPointerSpotlight}
                onMouseEnter={() => {
                  setHoveredId(work.id);
                  setCursor("CASE", "pointer");
                }}
                onMouseLeave={() => {
                  setHoveredId(null);
                  setCursor("", "default");
                }}
                onClick={() => onSelectWork(work)}
                className={`group relative cursor-pointer overflow-hidden px-3 py-5 transition-colors duration-300 md:px-5 md:py-6 ${
                  isActive ? "bg-[#0A0A0A]" : "bg-transparent hover:bg-[#080808]"
                }`}
              >
                {/* Cursor-following ambient radial sheen (--mx / --my) */}
                <span
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-400 group-hover:opacity-100"
                  style={{
                    background:
                      "radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(255,77,42,0.09), transparent 68%)",
                  }}
                  aria-hidden="true"
                />

                {/* Oversized ghost editorial index numeral */}
                <span
                  className="pointer-events-none absolute right-20 top-1/2 hidden -translate-y-1/2 font-display text-[clamp(3.6rem,6vw,5.4rem)] font-bold leading-none tracking-[-0.05em] text-white/[0.03] transition-all duration-500 ease-out group-hover:-translate-y-[58%] group-hover:text-[#FF4D2A]/[0.15] md:block select-none"
                  aria-hidden="true"
                >
                  {num}
                </span>

                {/* Sweeping left vermilion bar */}
                <span
                  className={`absolute bottom-0 left-0 top-0 w-[3px] origin-top bg-[#FF4D2A] transition-transform duration-400 ease-out ${
                    isActive ? "scale-y-100" : "scale-y-0"
                  }`}
                  aria-hidden="true"
                />

                {/* Sweeping bottom vermilion progress hairline */}
                <span
                  className={`absolute bottom-0 left-0 right-0 h-px origin-left bg-[#FF4D2A]/70 transition-transform duration-600 ease-out ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                  aria-hidden="true"
                />

                {/* Compact Primary Typographic Row */}
                <div className="relative z-10 grid grid-cols-12 items-center gap-3 md:gap-6">
                  {/* Index Numeral */}
                  <div className="col-span-2 md:col-span-1">
                    <span
                      className={`font-mono-label text-[11px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                        isActive ? "text-[#FF4D2A]" : "text-[#666666]"
                      }`}
                    >
                      {num}
                    </span>
                  </div>

                  {/* Compact Editorial Title */}
                  <div className="col-span-8 min-w-0 md:col-span-8">
                    <h3
                      className={`font-display text-[clamp(1.2rem,2.35vw,2rem)] font-medium leading-[1.1] tracking-[-0.025em] transition-all duration-400 ease-out ${
                        isActive
                          ? "translate-x-1.5 text-[#F5F5F5]"
                          : "text-[#C9C5BC] group-hover:translate-x-1.5 group-hover:text-[#F5F5F5]"
                      }`}
                    >
                      {work.title}
                    </h3>
                    <p
                      className={`mt-1 font-editorial italic text-sm transition-all duration-400 md:text-base ${
                        isActive
                          ? "translate-x-1.5 text-[#FF4D2A]"
                          : "text-[#777777]"
                      }`}
                    >
                      {work.subtitle}
                    </p>
                  </div>

                  {/* Right Action Circle */}
                  <div className="col-span-2 flex items-center justify-end gap-3 md:col-span-3">
                    <span className="hidden font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#888888] lg:inline">
                      {work.tools[0] ?? "Project"}
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 md:h-10 md:w-10 ${
                        isActive
                          ? "border-[#FF4D2A] bg-[#FF4D2A] text-black rotate-45"
                          : "border-white/20 text-[#F5F5F5] group-hover:border-[#FF4D2A]"
                      }`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>

                {/* Smooth Accordion Preview Panel */}
                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                      className="relative z-10 overflow-hidden"
                    >
                      <div className="grid grid-cols-12 gap-4 pt-4 md:gap-6">
                        <div className="col-span-12 md:col-span-7 md:col-start-2">
                          <p className="max-w-2xl text-[13px] leading-relaxed text-[#A3A3A3] md:text-sm">
                            {work.challenge}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {work.tools.slice(0, 6).map((tool) => (
                              <span
                                key={tool}
                                className="rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-0.5 font-mono-label text-[10px] text-[#C9C5BC]"
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="col-span-12 flex flex-wrap items-end gap-2.5 md:col-span-4 md:justify-end">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectWork(work);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F5] px-4 py-2 font-mono-label text-[10px] font-medium uppercase tracking-[0.15em] text-black transition-colors hover:bg-[#FF4D2A]"
                          >
                            <span>Case Study</span>
                            <ArrowUpRight className="h-3 w-3" />
                          </button>

                          {work.liveUrl && work.liveUrl !== "#" && (
                            <a
                              href={work.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-2 font-mono-label text-[10px] uppercase tracking-[0.15em] text-[#F5F5F5] transition-colors hover:border-[#FF4D2A] hover:text-[#FF4D2A]"
                            >
                              <span>Live</span>
                              <ArrowUpRight className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
