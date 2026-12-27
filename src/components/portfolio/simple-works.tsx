"use client";

import type { PointerEvent } from "react";
import { motion } from "motion/react";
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
  if (!works.length) return null;

  const [featured, ...rest] = works;

  return (
    <section
      id="selected-works"
      className="relative border-t border-white/[0.08] bg-black px-5 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-[1280px]">
        <EditorialRule index="02" label="Selected Works / Case Studies" />

        {/* Editorial Masked Headline Reveal */}
        <div className="mb-12 flex flex-col gap-4 md:mb-16 md:flex-row md:items-end md:justify-between">
          <h2 className="font-display text-[clamp(2.4rem,5.5vw,4.8rem)] font-bold uppercase leading-[0.9] tracking-[-0.04em] text-[#F5F5F5]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={{ y: "106%" }}
                whileInView={{ y: "0%" }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
                className="block will-change-transform"
              >
                Featured{" "}
                <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
                  works
                </span>
              </motion.span>
            </span>
          </h2>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE_OUT_EXPO }}
            className="max-w-md text-sm leading-relaxed text-[#A3A3A3]"
          >
            Clean, text-first project index. Select any card to open the full
            case study, visuals, and technical breakdown.
          </motion.p>
        </div>

        {/* Wide Featured Project Card — Editorial Reveal + Pointer Sheen */}
        {featured && (
          <motion.article
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: EASE_OUT_EXPO }}
            onPointerMove={trackPointerSpotlight}
            className="group relative mb-6 flex flex-col justify-between gap-8 overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B0B0B] p-7 transition-colors duration-300 hover:border-[#FF4D2A]/45 md:p-10 lg:flex-row lg:items-end"
          >
            {/* Drawing top vermilion editorial hairline */}
            <span
              className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#FF4D2A] transition-transform duration-500 ease-out group-hover:scale-x-100"
              aria-hidden="true"
            />
            {/* Subtle cursor-following vermilion ambient sheen */}
            <span
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), rgba(255,77,42,0.08), transparent 68%)",
              }}
              aria-hidden="true"
            />
            {/* Oversized ghost editorial index numeral */}
            <span
              className="pointer-events-none absolute right-6 top-4 hidden font-display text-[clamp(4.5rem,9vw,7.5rem)] font-bold leading-none tracking-[-0.05em] text-white/[0.03] transition-all duration-500 group-hover:-translate-y-1 group-hover:text-[#FF4D2A]/[0.12] md:block select-none"
              aria-hidden="true"
            >
              01
            </span>

            <div className="relative z-10 max-w-3xl">
              <div className="flex flex-wrap items-center gap-3 font-mono-label text-[10px] uppercase tracking-[0.2em]">
                <span className="rounded-full border border-[#FF4D2A]/40 bg-[#FF4D2A]/10 px-2.5 py-1 text-[#FF4D2A]">
                  01 / Featured
                </span>
                <span className="text-[#888888]">
                  {featured.tools.slice(0, 2).join(" · ")}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onSelectWork(featured)}
                onMouseEnter={() => setCursor("CASE", "pointer")}
                onMouseLeave={() => setCursor("", "default")}
                className="mt-5 block text-left"
              >
                <h3 className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#F5F5F5] transition-all duration-300 group-hover:translate-x-1.5 group-hover:text-[#FF4D2A]">
                  {featured.title}
                </h3>
              </button>

              <p className="mt-2 font-editorial italic text-xl text-[#C9C5BC] transition-transform duration-300 group-hover:translate-x-1">
                {featured.subtitle}
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A3A3A3] md:text-[15px]">
                {featured.challenge}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {featured.tools.slice(0, 6).map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono-label text-[10px] text-[#C9C5BC] transition-colors duration-300 group-hover:border-white/20"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative z-10 flex shrink-0 flex-wrap items-center gap-3 lg:flex-col lg:items-end">
              <button
                type="button"
                onClick={() => onSelectWork(featured)}
                onMouseEnter={() => setCursor("OPEN", "pointer")}
                onMouseLeave={() => setCursor("", "default")}
                className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F5] px-5 py-2.5 font-mono-label text-[11px] font-medium uppercase tracking-[0.16em] text-black transition-all duration-300 hover:bg-[#FF4D2A]"
              >
                <span>Open Case Study</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
              </button>
              {featured.liveUrl && featured.liveUrl !== "#" && (
                <a
                  href={featured.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  onMouseEnter={() => setCursor("LIVE", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-5 py-2.5 font-mono-label text-[11px] uppercase tracking-[0.16em] text-[#F5F5F5] transition-colors hover:border-[#FF4D2A] hover:text-[#FF4D2A]"
                >
                  <span>Live Site</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </motion.article>
        )}

        {/* Clean 2x2 Text-Only Editorial Card Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {rest.map((work, idx) => (
            <motion.article
              key={work.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{
                duration: 0.65,
                delay: (idx % 2) * 0.1,
                ease: EASE_OUT_EXPO,
              }}
              onPointerMove={trackPointerSpotlight}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0B0B0B] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF4D2A]/45"
            >
              {/* Drawing top vermilion editorial hairline */}
              <span
                className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[#FF4D2A] transition-transform duration-500 ease-out group-hover:scale-x-100"
                aria-hidden="true"
              />
              {/* Cursor-following subtle sheen */}
              <span
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), rgba(255,77,42,0.08), transparent 70%)",
                }}
                aria-hidden="true"
              />
              {/* Ghost editorial numeral */}
              <span
                className="pointer-events-none absolute right-5 top-3 font-display text-6xl font-bold leading-none tracking-[-0.05em] text-white/[0.03] transition-all duration-500 group-hover:-translate-y-1 group-hover:text-[#FF4D2A]/[0.14] select-none"
                aria-hidden="true"
              >
                {String(idx + 2).padStart(2, "0")}
              </span>

              <div className="relative z-10">
                <div className="flex items-center justify-between font-mono-label text-[10px] uppercase tracking-[0.2em]">
                  <span className="text-[#FF4D2A]">
                    {String(idx + 2).padStart(2, "0")} / Case Study
                  </span>
                  <span className="text-[#888888]">
                    {work.tools[0] ?? "Design"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectWork(work)}
                  onMouseEnter={() => setCursor("CASE", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className="mt-4 block text-left"
                >
                  <h3 className="font-display text-2xl font-medium leading-snug tracking-[-0.025em] text-[#F5F5F5] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#FF4D2A]">
                    {work.title}
                  </h3>
                </button>

                <p className="mt-2 font-editorial italic text-lg text-[#C9C5BC]">
                  {work.subtitle}
                </p>

                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#A3A3A3]">
                  {work.challenge}
                </p>
              </div>

              <div className="relative z-10 mt-6 space-y-5">
                <div className="flex flex-wrap gap-1.5">
                  {work.tools.slice(0, 4).map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono-label text-[10px] text-[#C9C5BC] transition-colors group-hover:border-white/20"
                    >
                      {tool}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.08] pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectWork(work)}
                    onMouseEnter={() => setCursor("OPEN", "pointer")}
                    onMouseLeave={() => setCursor("", "default")}
                    className="inline-flex items-center gap-1.5 font-mono-label text-[11px] uppercase tracking-[0.16em] text-[#F5F5F5] transition-colors hover:text-[#FF4D2A]"
                  >
                    <span>View Case Study</span>
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
                  </button>
                  {work.liveUrl && work.liveUrl !== "#" && (
                    <a
                      href={work.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onMouseEnter={() => setCursor("LIVE", "pointer")}
                      onMouseLeave={() => setCursor("", "default")}
                      className="inline-flex items-center gap-1 font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#888888] transition-colors hover:text-[#FF4D2A]"
                    >
                      <span>Live</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
