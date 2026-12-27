"use client";

import { useState } from "react";
import { ArrowUpRight, GraduationCap, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { EducationItem, ExperienceItem } from "@/types/portfolio";
import { EASE_OUT_EXPO } from "@/lib/motion-config";

interface ChapterJourneyProps {
  experience: ExperienceItem[];
  education: EducationItem[];
  onOpenArchive: (exp: ExperienceItem) => void;
  setCursor: (label: string, variant: "default" | "pointer" | "media") => void;
}

interface StoryChapter {
  era: string;
  title: string;
  story: string;
  isCurrent?: boolean;
  matchOrg?: string;
}

const STORY_CHAPTERS: StoryChapter[] = [
  {
    era: "2020 – 2022",
    title: "Class XII · Biology & Maths",
    story:
      "GTMO Matric HSS, Gudalur. Studied Biology and Mathematics — after finishing Class XII, the spark for technology pulled me toward CS.",
  },
  {
    era: "2022 · 1ST YEAR",
    title: "Posters & video edits",
    story:
      "Joined B.Sc. CS at Nilgiri College. Started editing videos and designing posters for department & faculty events — my first step into design.",
  },
  {
    era: "2023 · 2ND YEAR",
    title: "Certified Graphic Designer",
    story:
      "Completed Artisto Picasso E-Learning training in Photoshop, Illustrator & brand identity — officially became a Certified Graphic Designer.",
  },
  {
    era: "2024 · 3RD YEAR",
    title: "The development spark",
    story:
      "While starting my final-year project, learned basics with a friend and joined NxtWave Full Stack — frontend, databases, Python, JS, React & DSA.",
  },
  {
    era: "FROM B.SC. 3RD YEAR",
    title: "NomadsCipher LLP",
    story:
      "Started working with NomadsCipher alongside college, delivering social campaigns, ad creatives, and consistent brand visuals.",
    matchOrg: "nomadscipher",
  },
  {
    era: "2025 – 2027",
    title: "M.Sc. Computer Science",
    story:
      "Finished B.Sc. and joined United College of Arts & Science for M.Sc. Computer Science to deepen software and full-stack engineering.",
  },
  {
    era: "APR – JUN 2026",
    title: "ZyrOps LLP",
    story:
      "Worked as Graphic Designer & Digital Marketing Executive on campaigns, UI improvements, and web platforms before stepping away to level up.",
    matchOrg: "zyrops",
  },
  {
    era: "2026 · NOW",
    title: "Graphndo & ZyrOps Dev",
    story:
      "Returned to ZyrOps as a contract developer while running my own creative studio, GRAPHNDO — offering design, branding & web development.",
    isCurrent: true,
  },
];

export function ChapterJourney({
  experience,
  education,
  onOpenArchive,
  setCursor,
}: ChapterJourneyProps) {
  const [expandedEduId, setExpandedEduId] = useState<string | null>(null);

  // Match real experience archive gallery if present
  const findExp = (key?: string) =>
    key
      ? experience.find((e) =>
          e.organization.toLowerCase().includes(key.toLowerCase()),
        )
      : undefined;

  // Hierarchy buckets for Education (Tier 1: Postgraduate, Tier 2: Degree & Specializations, Tier 3: Foundation)
  const postgrad =
    education.find((e) => e.degree.toLowerCase().includes("master") || e.degree.toLowerCase().includes("m.sc")) ??
    education[0];
  const foundation =
    education.find(
      (e) =>
        e.degree.toLowerCase().includes("higher secondary") ||
        e.degree.toLowerCase().includes("class xii"),
    ) ?? null;
  const middleTier = education.filter(
    (e) => e.id !== postgrad?.id && e.id !== foundation?.id,
  );

  return (
    <div id="journey" className="mt-20 border-t border-white/[0.08] pt-16 md:mt-24 md:pt-20">
      {/* ============================================================
          PART A — Horizontal Chapter-by-Chapter Storyline (2 x 4 grid)
      ============================================================ */}
      <div className="mb-12 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono-label text-[10px] uppercase tracking-[0.22em] text-[#FF4D2A]">
            The Story / Chapter by Chapter
          </p>
          <h3 className="mt-2 font-display text-[clamp(1.9rem,3.8vw,3.1rem)] font-bold uppercase leading-[0.95] tracking-[-0.035em] text-[#F5F5F5]">
            How I got{" "}
            <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
              here.
            </span>
          </h3>
        </div>
        <p className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#888888]">
          2020 → Present · 08 Chapters
        </p>
      </div>

      <div className="grid grid-cols-1 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {STORY_CHAPTERS.map((chapter, idx) => {
          const matchedExp = findExp(chapter.matchOrg);
          return (
            <motion.article
              key={chapter.era + chapter.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.55,
                delay: (idx % 4) * 0.08,
                ease: EASE_OUT_EXPO,
              }}
              className="group relative flex flex-col pr-6"
            >
              {/* Top horizontal hairline track + node dot */}
              <div className="relative mb-5 flex items-center">
                <span
                  className={`relative z-10 inline-flex h-3 w-3 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:scale-125 ${
                    chapter.isCurrent
                      ? "bg-[#FF4D2A] shadow-[0_0_0_6px_rgba(255,77,42,0.2)]"
                      : "border border-white/35 bg-black group-hover:border-[#FF4D2A]"
                  }`}
                  aria-hidden="true"
                >
                  {chapter.isCurrent && (
                    <span className="h-3 w-3 animate-ping rounded-full bg-[#FF4D2A] opacity-60" />
                  )}
                </span>
                <div
                  className="h-px flex-1 bg-white/[0.12] transition-colors duration-300 group-hover:bg-[#FF4D2A]/45"
                  aria-hidden="true"
                />
              </div>

              {/* Chapter body */}
              <p className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                {chapter.era}
              </p>
              <h4 className="mt-2 font-display text-lg font-medium leading-snug tracking-[-0.02em] text-[#F5F5F5] transition-colors group-hover:text-white">
                {chapter.title}
              </h4>
              <p className="mt-2 text-[13px] leading-relaxed text-[#A3A3A3]">
                {chapter.story}
              </p>

              {matchedExp && matchedExp.gallery.length > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenArchive(matchedExp)}
                  onMouseEnter={() => setCursor("ARCHIVE", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className="mt-3 inline-flex w-fit items-center gap-1.5 font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#C9C5BC] transition-colors hover:text-[#FF4D2A]"
                >
                  <span>Archive ({matchedExp.gallery.length})</span>
                  <ArrowUpRight className="h-3 w-3" />
                </button>
              )}
            </motion.article>
          );
        })}
      </div>

      {/* ============================================================
          PART B — Academic Foundation (Full-Width Editorial Ledger)
          Hierarchy order: Postgraduate → Degree → Specializations → Foundation
      ============================================================ */}
      {education.length > 0 && (() => {
        const orderedEdu = [
          ...(postgrad ? [{ item: postgrad, level: "Postgrad" }] : []),
          ...middleTier.map((item) => ({
            item,
            level: item.degree.toLowerCase().includes("bachelor") || item.degree.toLowerCase().includes("b.sc")
              ? "Degree"
              : item.degree.toLowerCase().includes("graphic")
              ? "Design"
              : "Program",
          })),
          ...(foundation ? [{ item: foundation, level: "Base" }] : []),
        ];

        return (
          <div className="mt-20 border-t border-white/[0.08] pt-16">
            <div className="relative overflow-hidden rounded-2xl border border-[#FF4D2A]/30 bg-[#080808] shadow-[0_0_80px_-30px_rgba(255,77,42,0.3)]">
              {/* Top vermilion accent rule */}
              <div
                className="h-[2px] w-full bg-gradient-to-r from-[#FF4D2A] via-[#FF4D2A]/70 to-transparent"
                aria-hidden="true"
              />
              {/* Subtle internal ambient glow */}
              <div
                className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full opacity-70"
                style={{
                  background:
                    "radial-gradient(circle, rgba(255,77,42,0.12) 0%, transparent 70%)",
                }}
                aria-hidden="true"
              />

              {/* Highlighted Header */}
              <div className="relative z-10 flex flex-col gap-4 border-b border-white/[0.1] px-5 py-7 md:flex-row md:items-end md:justify-between md:px-8 md:py-8">
                <div>
                  <p className="inline-flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-[0.22em] text-[#FF4D2A]">
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>Education / Academic Hierarchy</span>
                  </p>
                  <h3 className="mt-2 font-display text-[clamp(1.75rem,3.2vw,2.6rem)] font-bold uppercase leading-[0.96] tracking-[-0.03em] text-[#F5F5F5]">
                    Academic{" "}
                    <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
                      foundation.
                    </span>
                  </h3>
                </div>
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#FF4D2A]/35 bg-[#FF4D2A]/10 px-3 py-1 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D2A]" />
                  <span>Hover to expand · {String(orderedEdu.length).padStart(2, "0")}</span>
                </span>
              </div>

              <div className="relative z-10 divide-y divide-white/[0.1]">
                {orderedEdu.map(({ item, level }, idx) => {
                  const isOpen = expandedEduId === item.id;
                  const isTop = idx === 0;
                  return (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.05,
                        ease: EASE_OUT_EXPO,
                      }}
                      onMouseEnter={() => {
                        setExpandedEduId(item.id);
                        setCursor("INFO", "pointer");
                      }}
                      onMouseLeave={() => {
                        setExpandedEduId(null);
                        setCursor("", "default");
                      }}
                      onClick={() =>
                        setExpandedEduId(isOpen ? null : item.id)
                      }
                      className={`group relative cursor-pointer px-5 py-5 transition-colors duration-300 md:px-8 md:py-6 ${
                        isOpen
                          ? "bg-[#121212]"
                          : isTop
                          ? "bg-[#FF4D2A]/[0.04] hover:bg-[#121212]"
                          : "bg-transparent hover:bg-[#101010]"
                      }`}
                    >
                      {/* Active left vermilion accent bar */}
                      <span
                        className={`absolute bottom-0 left-0 top-0 w-[3px] bg-[#FF4D2A] transition-opacity duration-300 ${
                          isOpen ? "opacity-100" : isTop ? "opacity-75" : "opacity-0"
                        }`}
                        aria-hidden="true"
                      />

                      {/* Main Compact Row: Index + Level | Title + Institution | Year + Toggle */}
                      <div className="grid grid-cols-12 items-center gap-3 md:gap-6">
                        {/* Left: Number & Level */}
                        <div className="col-span-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3 lg:col-span-2">
                          <span className="font-mono-label text-[11px] font-medium text-[#FF4D2A] tabular-nums">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={`w-fit rounded-full px-2 py-0.5 font-mono-label text-[9px] uppercase tracking-[0.14em] ${
                              isTop
                                ? "bg-[#FF4D2A] text-black font-medium"
                                : "border border-white/15 bg-white/[0.03] text-[#A3A3A3]"
                            }`}
                          >
                            {level}
                          </span>
                        </div>

                        {/* Center: Degree Title + Studied Place */}
                        <div className="col-span-8 min-w-0 lg:col-span-7">
                          <h4
                            className={`font-display text-base font-medium leading-snug tracking-[-0.02em] transition-all duration-300 md:text-xl ${
                              isOpen
                                ? "translate-x-1 text-[#FF4D2A]"
                                : "text-[#F5F5F5] group-hover:translate-x-1"
                            }`}
                          >
                            {item.degree}
                          </h4>
                          <p className="mt-0.5 truncate font-editorial italic text-sm text-[#8C8A84] md:text-[15px]">
                            {item.institution}
                          </p>
                        </div>

                        {/* Right: Year + Expand Icon */}
                        <div className="col-span-1 flex items-center justify-end gap-4 lg:col-span-3">
                          <span className="hidden font-mono-label text-[11px] uppercase tracking-[0.16em] text-[#A3A3A3] tabular-nums lg:inline">
                            {item.year}
                          </span>
                          <Plus
                            className={`h-4 w-4 shrink-0 transition-all duration-300 ${
                              isOpen
                                ? "rotate-45 text-[#FF4D2A]"
                                : "text-[#777777] group-hover:text-[#FF4D2A]"
                            }`}
                          />
                        </div>
                      </div>

                      {/* Smooth Hover/Tap Accordion Reveal */}
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                            className="overflow-hidden"
                          >
                            <div className="grid grid-cols-12 pt-4">
                              <div className="col-span-12 lg:col-span-8 lg:col-start-3">
                                <p className="mb-2 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A] lg:hidden">
                                  {item.year}
                                </p>
                                <p className="max-w-2xl text-sm leading-relaxed text-[#C9C5BC]">
                                  {item.summary}
                                </p>
                                {item.honors && (
                                  <span className="mt-3.5 inline-flex rounded-full border border-[#FF4D2A]/40 bg-[#FF4D2A]/12 px-3 py-1 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#FF4D2A]">
                                    {item.honors}
                                  </span>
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
          </div>
        );
      })()}
    </div>
  );
}
