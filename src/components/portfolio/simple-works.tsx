"use client";

import { ArrowUpRight } from "lucide-react";
import type { FeaturedWorkItem } from "@/types/portfolio";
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
  if (!works.length) return null;

  const [featured, ...rest] = works;

  return (
    <section
      id="selected-works"
      className="relative border-t border-white/[0.08] bg-[#0A0A0A] px-5 py-24 md:px-10 md:py-32"
    >
      <div className="mx-auto max-w-[1280px]">
        <EditorialRule index="02" label="Selected Works / Case Studies" />

        <div
          className="mb-12 flex flex-col gap-4 md:mb-16 md:flex-row md:items-end md:justify-between"
          data-reveal
        >
          <h2 className="font-display text-[clamp(2.4rem,5.5vw,4.8rem)] font-bold uppercase leading-[0.9] tracking-[-0.04em] text-[#F5F5F5]">
            Featured{" "}
            <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
              works
            </span>
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-[#A3A3A3]">
            Clean, text-first project index. Select any card to open the full
            case study, visuals, and technical breakdown.
          </p>
        </div>

        {/* Wide Featured Project Card — Text-Only (Images inside Case Study Modal) */}
        {featured && (
          <article
            data-reveal
            className="group mb-6 flex flex-col justify-between gap-8 rounded-2xl border border-white/[0.09] bg-[#111111] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF4D2A]/45 md:p-10 lg:flex-row lg:items-end"
          >
            <div className="max-w-3xl">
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
                <h3 className="font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.06] tracking-[-0.03em] text-[#F5F5F5] transition-colors group-hover:text-[#FF4D2A]">
                  {featured.title}
                </h3>
              </button>

              <p className="mt-2 font-editorial italic text-xl text-[#C9C5BC]">
                {featured.subtitle}
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A3A3A3] md:text-[15px]">
                {featured.challenge}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {featured.tools.slice(0, 6).map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono-label text-[10px] text-[#C9C5BC] transition-colors group-hover:border-white/20"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3 lg:flex-col lg:items-end">
              <button
                type="button"
                onClick={() => onSelectWork(featured)}
                onMouseEnter={() => setCursor("OPEN", "pointer")}
                onMouseLeave={() => setCursor("", "default")}
                className="inline-flex items-center gap-2 rounded-full bg-[#F5F5F5] px-5 py-2.5 font-mono-label text-[11px] font-medium uppercase tracking-[0.16em] text-[#0A0A0A] transition-colors duration-300 hover:bg-[#FF4D2A] hover:text-[#0A0A0A]"
              >
                <span>Open Case Study</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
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
          </article>
        )}

        {/* Clean 2x2 Text-Only Card Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {rest.map((work, idx) => (
            <article
              key={work.id}
              data-reveal
              className="group flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#111111] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF4D2A]/45"
            >
              <div>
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
                  <h3 className="font-display text-2xl font-medium leading-snug tracking-[-0.025em] text-[#F5F5F5] transition-colors group-hover:text-[#FF4D2A]">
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

              <div className="mt-6 space-y-5">
                <div className="flex flex-wrap gap-1.5">
                  {work.tools.slice(0, 4).map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono-label text-[10px] text-[#C9C5BC]"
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
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:rotate-45" />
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
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
