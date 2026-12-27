"use client";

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

export function SimpleWorks({
  works,
  onSelectWork,
  setCursor,
}: SimpleWorksProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(
    works[0]?.id ?? null,
  );

  if (!works.length) return null;

  return (
    <section
      id="selected-works"
      className="relative border-t border-white/[0.08] bg-black px-5 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-[1340px]">
        <EditorialRule index="02" label="Selected Works / Editorial Index" />

        {/* Massive Masked Editorial Header */}
        <div className="mb-14 flex flex-col gap-5 md:mb-20 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display text-[clamp(2.8rem,7vw,6.2rem)] font-bold uppercase leading-[0.86] tracking-[-0.045em] text-[#F5F5F5]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "108%" }}
                whileInView={{ y: "0%" }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
                className="block will-change-transform"
              >
                Selected
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "108%" }}
                whileInView={{ y: "0%" }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.85, delay: 0.08, ease: EASE_OUT_EXPO }}
                className="block font-editorial italic font-normal lowercase tracking-[-0.015em] text-[#FF4D2A] pl-[0.04em] md:pl-[0.22em] will-change-transform"
              >
                works.
              </motion.span>
            </span>
          </h2>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.65, delay: 0.14, ease: EASE_OUT_EXPO }}
            className="flex flex-col gap-1.5 md:items-end md:text-right"
          >
            <p className="font-mono-label text-[10px] uppercase tracking-[0.22em] text-[#FF4D2A]">
              {String(works.length).padStart(2, "0")} Case Studies · Hover to Preview
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-[#8C8A84]">
              Click any title to open the full visual case study, architecture
              notes, and live links.
            </p>
          </motion.div>
        </div>

        {/* Full-Width Stacked Editorial Index (No Boxed Cards!) */}
        <div className="divide-y divide-white/[0.12] border-y border-white/[0.12]">
          {works.map((work, idx) => {
            const isActive = hoveredId === work.id;
            const num = String(idx + 1).padStart(2, "0");

            return (
              <motion.article
                key={work.id}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.06,
                  ease: EASE_OUT_EXPO,
                }}
                onMouseEnter={() => {
                  setHoveredId(work.id);
                  setCursor("CASE", "pointer");
                }}
                onMouseLeave={() => setCursor("", "default")}
                onClick={() => onSelectWork(work)}
                className={`group relative cursor-pointer overflow-hidden px-3 py-7 transition-colors duration-300 md:px-6 md:py-9 ${
                  isActive ? "bg-[#0A0A0A]" : "bg-transparent hover:bg-[#080808]"
                }`}
              >
                {/* Sweeping left vermilion bar */}
                <span
                  className={`absolute bottom-0 left-0 top-0 w-[3px] origin-top bg-[#FF4D2A] transition-transform duration-500 ease-out ${
                    isActive ? "scale-y-100" : "scale-y-0"
                  }`}
                  aria-hidden="true"
                />

                {/* Sweeping bottom vermilion progress hairline */}
                <span
                  className={`absolute bottom-0 left-0 right-0 h-px origin-left bg-[#FF4D2A]/70 transition-transform duration-700 ease-out ${
                    isActive ? "scale-x-100" : "scale-x-0"
                  }`}
                  aria-hidden="true"
                />

                {/* Primary Typographic Row */}
                <div className="grid grid-cols-12 items-center gap-4 md:gap-8">
                  {/* Index Numeral */}
                  <div className="col-span-2 md:col-span-1">
                    <span
                      className={`font-mono-label text-xs uppercase tracking-[0.2em] transition-colors duration-300 md:text-sm ${
                        isActive ? "text-[#FF4D2A]" : "text-[#666666]"
                      }`}
                    >
                      {num}
                    </span>
                  </div>

                  {/* Oversized Editorial Title */}
                  <div className="col-span-8 md:col-span-8">
                    <div className="overflow-hidden">
                      <h3
                        className={`font-display text-[clamp(1.45rem,3.4vw,3rem)] font-medium leading-[1.04] tracking-[-0.03em] transition-all duration-500 ease-out ${
                          isActive
                            ? "translate-x-2 text-[#F5F5F5]"
                            : "text-[#C9C5BC] group-hover:translate-x-2 group-hover:text-[#F5F5F5]"
                        }`}
                      >
                        {work.title}
                      </h3>
                    </div>
                    <p
                      className={`mt-1.5 font-editorial italic text-base transition-all duration-500 md:text-xl ${
                        isActive
                          ? "translate-x-2 text-[#FF4D2A]"
                          : "text-[#777777]"
                      }`}
                    >
                      {work.subtitle}
                    </p>
                  </div>

                  {/* Right Action Circle */}
                  <div className="col-span-2 flex items-center justify-end gap-4 md:col-span-3">
                    <span className="hidden font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#888888] lg:inline">
                      {work.tools[0] ?? "Project"}
                    </span>
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-400 md:h-12 md:w-12 ${
                        isActive
                          ? "border-[#FF4D2A] bg-[#FF4D2A] text-black rotate-45"
                          : "border-white/20 text-[#F5F5F5] group-hover:border-[#FF4D2A]"
                      }`}
                    >
                      <ArrowUpRight className="h-4 w-4 md:h-5 md:w-5" />
                    </span>
                  </div>
                </div>

                {/* Smooth Accordion Preview Panel (Text-Only!) */}
                <AnimatePresence initial={false}>
                  {isActive && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-12 gap-4 pt-6 md:gap-8">
                        <div className="col-span-12 md:col-span-7 md:col-start-2">
                          <p className="max-w-2xl text-sm leading-relaxed text-[#A3A3A3] md:text-[15px]">
                            {work.challenge}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            {work.tools.slice(0, 6).map((tool) => (
                              <span
                                key={tool}
                                className="rounded-full border border-white/12 bg-white/[0.03] px-3 py-1 font-mono-label text-[10px] text-[#C9C5BC]"
                              >
                                {tool}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="col-span-12 flex flex-wrap items-end gap-3 md:col-span-4 md:justify-end">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectWork(work);
                            }}
                            className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F5] px-5 py-2.5 font-mono-label text-[10px] font-medium uppercase tracking-[0.16em] text-black transition-colors hover:bg-[#FF4D2A]"
                          >
                            <span>Read Case Study</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>

                          {work.liveUrl && work.liveUrl !== "#" && (
                            <a
                              href={work.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2.5 font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#F5F5F5] transition-colors hover:border-[#FF4D2A] hover:text-[#FF4D2A]"
                            >
                              <span>Live</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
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
