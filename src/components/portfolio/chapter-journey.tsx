"use client";

import { ArrowUpRight, GraduationCap } from "lucide-react";
import { motion } from "motion/react";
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
                      : "border border-white/35 bg-[#0A0A0A] group-hover:border-[#FF4D2A]"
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
          PART B — Education Hierarchy (Animated Tiered Cards)
      ============================================================ */}
      {education.length > 0 && (
        <div className="mt-20 border-t border-white/[0.08] pt-16">
          <div className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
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
            <p className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#888888]">
              03 Tiers · Current to Base
            </p>
          </div>

          <div className="flex flex-col items-center">
            {/* TIER 1 — Postgraduate (Top Crown Card) */}
            {postgrad && (
              <motion.article
                initial={{ opacity: 0, y: 24, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ y: -4 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                className="w-full max-w-3xl rounded-2xl border border-[#FF4D2A]/45 bg-[#111111] p-7 transition-colors hover:border-[#FF4D2A] md:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-label text-[10px] uppercase tracking-[0.18em]">
                  <span className="rounded-full bg-[#FF4D2A] px-3 py-1 font-medium text-[#0A0A0A]">
                    Tier 01 · Postgraduate
                  </span>
                  <span className="text-[#FF4D2A]">{postgrad.year}</span>
                </div>
                <h4 className="mt-4 font-display text-2xl font-medium tracking-[-0.02em] text-[#F5F5F5] md:text-[26px]">
                  {postgrad.degree}
                </h4>
                <p className="mt-1 font-editorial italic text-lg text-[#C9C5BC]">
                  {postgrad.institution}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#A3A3A3]">
                  {postgrad.summary}
                </p>
                {postgrad.honors && (
                  <span className="mt-4 inline-flex rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#C9C5BC]">
                    {postgrad.honors}
                  </span>
                )}
              </motion.article>
            )}

            {/* Hierarchy Connector Stem 1 -> 2 */}
            {postgrad && middleTier.length > 0 && (
              <motion.div
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                className="h-8 w-px origin-top bg-gradient-to-b from-[#FF4D2A]/60 to-white/15"
                aria-hidden="true"
              />
            )}

            {/* TIER 2 — Undergraduate & Industry Specializations */}
            {middleTier.length > 0 && (
              <div className="relative w-full">
                {/* Subtle horizontal branch rail on desktop */}
                <div
                  className="pointer-events-none mx-auto mb-0 hidden h-px w-2/3 bg-white/[0.12] md:block"
                  aria-hidden="true"
                />
                <div className="mt-0 grid grid-cols-1 gap-4 md:mt-5 md:grid-cols-3">
                  {middleTier.map((edu, idx) => (
                    <motion.article
                      key={edu.id}
                      initial={{ opacity: 0, y: 26 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      whileHover={{ y: -4 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.55,
                        delay: idx * 0.1,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#111111] p-6 transition-colors hover:border-[#FF4D2A]/45"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono-label text-[10px] uppercase tracking-[0.16em]">
                          <span className="text-[#888888]">Tier 02</span>
                          <span className="text-[#FF4D2A]">{edu.year}</span>
                        </div>
                        <h4 className="mt-3 font-display text-lg font-medium leading-snug text-[#F5F5F5]">
                          {edu.degree}
                        </h4>
                        <p className="mt-1 font-editorial italic text-base text-[#C9C5BC]">
                          {edu.institution}
                        </p>
                        <p className="mt-3 text-[13px] leading-relaxed text-[#A3A3A3]">
                          {edu.summary}
                        </p>
                      </div>
                      {edu.honors && (
                        <span className="mt-4 inline-flex w-fit rounded-full border border-[#FF4D2A]/30 bg-[#FF4D2A]/10 px-2.5 py-1 font-mono-label text-[9px] uppercase tracking-[0.14em] text-[#FF4D2A]">
                          {edu.honors}
                        </span>
                      )}
                    </motion.article>
                  ))}
                </div>
              </div>
            )}

            {/* Hierarchy Connector Stem 2 -> 3 */}
            {foundation && (
              <motion.div
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                className="h-8 w-px origin-top bg-gradient-to-b from-white/20 to-white/10"
                aria-hidden="true"
              />
            )}

            {/* TIER 3 — Foundation Card */}
            {foundation && (
              <motion.article
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                whileHover={{ y: -3 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                className="flex w-full flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#0E0E0E] p-6 transition-colors hover:border-[#FF4D2A]/35 md:flex-row md:items-center md:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3 font-mono-label text-[10px] uppercase tracking-[0.18em]">
                    <span className="text-[#888888]">Tier 03 · Foundation</span>
                    <span className="text-[#FF4D2A]">{foundation.year}</span>
                  </div>
                  <h4 className="mt-2 font-display text-xl font-medium text-[#F5F5F5]">
                    {foundation.degree}
                  </h4>
                  <p className="mt-0.5 font-editorial italic text-base text-[#C9C5BC]">
                    {foundation.institution}
                  </p>
                </div>
                <p className="max-w-md text-[13px] leading-relaxed text-[#A3A3A3] md:text-right">
                  {foundation.summary}
                </p>
              </motion.article>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
