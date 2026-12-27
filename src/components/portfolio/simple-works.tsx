"use client";

import { ArrowUpRight } from "lucide-react";
import type { FeaturedWorkItem } from "@/types/portfolio";
import { MediaThumb } from "./media-thumb";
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
            Selected design systems, campaigns, and full-stack web builds. Click
            any project to read the complete case study.
          </p>
        </div>

        {/* Wide Featured Project Card */}
        {featured && (
          <article
            data-reveal
            className="group mb-6 grid overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111111] transition-all duration-300 hover:-translate-y-1 hover:border-[#FF4D2A]/40 lg:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => onSelectWork(featured)}
              onMouseEnter={() => setCursor("CASE", "media")}
              onMouseLeave={() => setCursor("", "default")}
              className="relative block overflow-hidden bg-[#0A0A0A] text-left lg:col-span-7"
            >
              <div className="aspect-[16/10] w-full overflow-hidden">
                <MediaThumb
                  kind={featured.mediaKind}
                  url={featured.mediaUrl}
                  alt={featured.title}
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </button>

            <div className="flex flex-col justify-between p-6 md:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between font-mono-label text-[10px] uppercase tracking-[0.2em]">
                  <span className="text-[#FF4D2A]">01 / Featured</span>
                  <span className="text-[#888888]">{featured.tools[0] ?? "Project"}</span>
                </div>
                <h3 className="mt-4 font-display text-2xl font-medium leading-[1.08] tracking-[-0.025em] text-[#F5F5F5] md:text-3xl">
                  {featured.title}
                </h3>
                <p className="mt-2 font-editorial italic text-lg text-[#C9C5BC]">
                  {featured.subtitle}
                </p>
                <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#A3A3A3]">
                  {featured.challenge}
                </p>
              </div>

              <div className="mt-6 space-y-5">
                <div className="flex flex-wrap gap-1.5">
                  {featured.tools.slice(0, 5).map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono-label text-[10px] text-[#C9C5BC]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 border-t border-white/[0.08] pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectWork(featured)}
                    onMouseEnter={() => setCursor("OPEN", "pointer")}
                    onMouseLeave={() => setCursor("", "default")}
                    className="inline-flex items-center gap-1.5 font-mono-label text-[11px] uppercase tracking-[0.16em] text-[#F5F5F5] transition-colors hover:text-[#FF4D2A]"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  {featured.liveUrl && featured.liveUrl !== "#" && (
                    <a
                      href={featured.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      onMouseEnter={() => setCursor("LIVE", "pointer")}
                      onMouseLeave={() => setCursor("", "default")}
                      className="inline-flex items-center gap-1.5 font-mono-label text-[11px] uppercase tracking-[0.16em] text-[#FF4D2A] hover:underline"
                    >
                      <span>Live Site</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        )}

        {/* Clean 2x2 Grid for Remaining Projects (No Carousel!) */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {rest.map((work, idx) => (
            <article
              key={work.id}
              data-reveal
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#111111] transition-all duration-300 hover:-translate-y-1 hover:border-[#FF4D2A]/40"
            >
              <button
                type="button"
                onClick={() => onSelectWork(work)}
                onMouseEnter={() => setCursor("CASE", "media")}
                onMouseLeave={() => setCursor("", "default")}
                className="relative block overflow-hidden bg-[#0A0A0A] text-left"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <MediaThumb
                    kind={work.mediaKind}
                    url={work.mediaUrl}
                    alt={work.title}
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                </div>
              </button>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between font-mono-label text-[10px] uppercase tracking-[0.2em]">
                    <span className="text-[#FF4D2A]">
                      {String(idx + 2).padStart(2, "0")} / Case Study
                    </span>
                    <span className="text-[#888888]">{work.tools[0] ?? "Design"}</span>
                  </div>
                  <h3 className="mt-3 font-display text-xl font-medium leading-snug tracking-[-0.02em] text-[#F5F5F5] md:text-2xl">
                    {work.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A3A3A3] line-clamp-2">
                    {work.subtitle}
                  </p>
                </div>

                <div className="mt-5 space-y-4">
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

                  <div className="flex items-center justify-between border-t border-white/[0.08] pt-3.5">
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
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
