"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { EducationItem, ExperienceItem } from "@/types/portfolio";
import { EASE_OUT_EXPO } from "@/lib/motion-config";

interface ChapterJourneyProps {
  experience: ExperienceItem[];
  education: EducationItem[];
  onOpenArchive: (exp: ExperienceItem) => void;
  setCursor: (label: string, variant: "default" | "pointer" | "media") => void;
}

interface ChapterNode {
  id: string;
  era: string;
  title: string;
  subtitle?: string;
  story: string;
  isCurrent?: boolean;
  exp?: ExperienceItem;
}

export function ChapterJourney({
  experience,
  education,
  onOpenArchive,
  setCursor,
}: ChapterJourneyProps) {
  const [tab, setTab] = useState<"chapters" | "education">("chapters");

  // Build chronological story chapters directly from real experience entries
  const chapters: ChapterNode[] = experience.map((exp, idx) => ({
    id: exp.id,
    era: exp.year,
    title: exp.title,
    subtitle: exp.organization,
    story: exp.summary,
    isCurrent: idx === experience.length - 1,
    exp,
  }));

  const eduChapters: ChapterNode[] = education.map((edu, idx) => ({
    id: edu.id,
    era: edu.year,
    title: edu.degree,
    subtitle: edu.institution,
    story: edu.summary,
    isCurrent: idx === education.length - 1,
  }));

  const activeList = tab === "chapters" ? chapters : eduChapters;

  return (
    <div id="journey" className="mt-20 border-t border-white/[0.08] pt-14 md:mt-24 md:pt-16">
      {/* Header Row */}
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono-label text-[10px] uppercase tracking-[0.22em] text-[#FF4D2A]">
            The Story / Chapter Timeline
          </p>
          <h3 className="mt-2 font-display text-[clamp(1.85rem,3.6vw,2.9rem)] font-bold uppercase leading-[0.95] tracking-[-0.035em] text-[#F5F5F5]">
            Journey,{" "}
            <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
              chapter by chapter.
            </span>
          </h3>
        </div>

        {/* Pill Toggle */}
        <div className="flex w-fit rounded-full border border-white/[0.12] bg-[#111111] p-1">
          <button
            type="button"
            onClick={() => setTab("chapters")}
            onMouseEnter={() => setCursor("", "pointer")}
            onMouseLeave={() => setCursor("", "default")}
            className={`rounded-full px-4 py-1.5 font-mono-label text-[10px] uppercase tracking-[0.16em] transition-colors ${
              tab === "chapters"
                ? "bg-[#FF4D2A] text-[#0A0A0A] font-medium"
                : "text-[#888888] hover:text-[#F5F5F5]"
            }`}
          >
            Experience ({chapters.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("education")}
            onMouseEnter={() => setCursor("", "pointer")}
            onMouseLeave={() => setCursor("", "default")}
            className={`rounded-full px-4 py-1.5 font-mono-label text-[10px] uppercase tracking-[0.16em] transition-colors ${
              tab === "education"
                ? "bg-[#FF4D2A] text-[#0A0A0A] font-medium"
                : "text-[#888888] hover:text-[#F5F5F5]"
            }`}
          >
            Education ({eduChapters.length})
          </button>
        </div>
      </div>

      {/* Horizontal Chapter Track (wraps cleanly into 4-col rows on desktop) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="grid grid-cols-1 gap-y-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {activeList.map((node, idx) => (
            <article key={node.id} className="group relative flex flex-col pr-6">
              {/* Top horizontal hairline connector + circle node */}
              <div className="relative mb-5 flex items-center">
                <span
                  className={`relative z-10 inline-flex h-3 w-3 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-125 ${
                    node.isCurrent
                      ? "bg-[#FF4D2A] shadow-[0_0_0_5px_rgba(255,77,42,0.18)]"
                      : "border border-white/35 bg-[#0A0A0A] group-hover:border-[#FF4D2A]"
                  }`}
                  aria-hidden="true"
                />
                <div
                  className="h-px flex-1 bg-white/[0.12] transition-colors duration-300 group-hover:bg-[#FF4D2A]/40"
                  aria-hidden="true"
                />
              </div>

              {/* Chapter Story Card Body */}
              <div className="flex flex-1 flex-col justify-between rounded-2xl border border-transparent p-1 transition-all duration-300 group-hover:border-white/[0.08] group-hover:bg-[#111111]/60 group-hover:p-4 group-hover:-mx-3 group-hover:-my-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                      {node.era}
                    </p>
                    <span className="font-mono-label text-[9px] uppercase tracking-[0.18em] text-[#666666]">
                      Ch. {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h4 className="mt-2 font-display text-lg font-medium leading-snug tracking-[-0.02em] text-[#F5F5F5]">
                    {node.title}
                  </h4>

                  {node.subtitle && (
                    <p className="mt-0.5 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#888888]">
                      {node.subtitle}
                    </p>
                  )}

                  <p className="mt-2.5 line-clamp-3 text-[13px] leading-relaxed text-[#A3A3A3]">
                    {node.story}
                  </p>
                </div>

                {node.exp && node.exp.gallery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onOpenArchive(node.exp!)}
                    onMouseEnter={() => setCursor("ARCHIVE", "pointer")}
                    onMouseLeave={() => setCursor("", "default")}
                    className="mt-4 inline-flex w-fit items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#C9C5BC] transition-colors hover:text-[#FF4D2A]"
                  >
                    <span>Archive ({node.exp.gallery.length})</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </article>
          ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
