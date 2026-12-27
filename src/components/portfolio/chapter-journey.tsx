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
              data-no-fx
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.55,
                delay: (idx % 4) * 0.08,
                ease: EASE_OUT_EXPO,
              }}
              className="group relative flex flex-col pr-6 rounded-2xl transition-colors duration-300"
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
          PART B — Academic Foundation (Compact Asymmetric Bento Grid)
          Matches Skills & Credentials rhythm without overpowering them
      ============================================================ */}
      {education.length > 0 && (() => {
        const rightTiles = [
          ...middleTier.map((item) => ({
            item,
            tag:
              item.degree.toLowerCase().includes("bachelor") ||
              item.degree.toLowerCase().includes("b.sc")
                ? "Degree"
                : item.degree.toLowerCase().includes("graphic")
                ? "Design"
                : "Program",
          })),
          ...(foundation ? [{ item: foundation, tag: "Base" }] : []),
        ];

        return (
          <div className="mt-20 border-t border-white/[0.08] pt-16">
            <div className="mb-9 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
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
              <p className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#777777]">
                Hover any tile for details · {String(education.length).padStart(2, "0")} Milestones
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Left Featured Bento Tile — Current Postgraduate */}
              {postgrad && (
                <motion.article
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#FF4D2A]/35 bg-[#0C0C0C] p-6 transition-colors duration-300 hover:border-[#FF4D2A] lg:col-span-5"
                >
                  {/* Crisp top vermilion accent hairline */}
                  <div
                    className="absolute inset-x-0 top-0 h-[2px] bg-[#FF4D2A]"
                    aria-hidden="true"
                  />

                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono-label text-[10px] uppercase tracking-[0.16em]">
                      <span className="rounded-full bg-[#FF4D2A] px-2.5 py-0.5 font-medium text-black">
                        Postgrad
                      </span>
                      <span className="text-[#FF4D2A] tabular-nums">
                        {postgrad.year}
                      </span>
                    </div>

                    <h4 className="mt-5 font-display text-2xl font-medium leading-[1.12] tracking-[-0.025em] text-[#F5F5F5]">
                      {postgrad.degree}
                    </h4>
                    <p className="mt-1.5 font-editorial italic text-base text-[#C9C5BC]">
                      {postgrad.institution}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-[#A3A3A3]">
                      {postgrad.summary}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                    <span className="font-mono-label text-[9px] uppercase tracking-[0.16em] text-[#888888]">
                      {postgrad.honors || "Current Degree"}
                    </span>
                    <span className="inline-flex h-2 w-2 rounded-full bg-[#FF4D2A]" />
                  </div>
                </motion.article>
              )}

              {/* Right Compact 2x2 Bento Tiles (hover/tap to expand) */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {rightTiles.map(({ item, tag }, idx) => {
                  const isOpen = expandedEduId === item.id;
                  return (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.45,
                        delay: idx * 0.06,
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
                      className={`group flex cursor-pointer flex-col justify-between rounded-2xl border bg-[#0C0C0C] p-5 transition-colors duration-300 ${
                        isOpen
                          ? "border-[#FF4D2A]/70 bg-[#121212]"
                          : "border-white/[0.09] hover:border-[#FF4D2A]/50"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono-label text-[10px] uppercase tracking-[0.16em]">
                          <span className="flex items-center gap-2 text-[#888888]">
                            <span className="text-[#FF4D2A]">
                              {String(idx + 2).padStart(2, "0")}
                            </span>
                            <span>{tag}</span>
                          </span>
                          <Plus
                            className={`h-3.5 w-3.5 shrink-0 transition-all duration-300 ${
                              isOpen
                                ? "rotate-45 text-[#FF4D2A]"
                                : "text-[#666666] group-hover:text-[#FF4D2A]"
                            }`}
                          />
                        </div>

                        <h4 className="mt-3 font-display text-[17px] font-medium leading-snug tracking-[-0.02em] text-[#F5F5F5]">
                          {item.degree}
                        </h4>
                        <p className="mt-1 font-editorial italic text-sm text-[#8C8A84]">
                          {item.institution}
                        </p>
                      </div>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3.5 border-t border-white/[0.08] pt-3">
                              <p className="mb-1.5 font-mono-label text-[9px] uppercase tracking-[0.16em] text-[#FF4D2A]">
                                {item.year}
                              </p>
                              <p className="text-[12.5px] leading-relaxed text-[#A3A3A3]">
                                {item.summary}
                              </p>
                              {item.honors && (
                                <span className="mt-2.5 inline-flex rounded-full border border-[#FF4D2A]/30 bg-[#FF4D2A]/10 px-2.5 py-0.5 font-mono-label text-[9px] uppercase tracking-[0.12em] text-[#FF4D2A]">
                                  {item.honors}
                                </span>
                              )}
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
