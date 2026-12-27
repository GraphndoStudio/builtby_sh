"use client";

import {
  Code2,
  Database,
  Layers,
  LayoutGrid,
  Palette,
  Sparkles,
} from "lucide-react";

interface SkillsGridProps {
  setCursor: (label: string, variant: "default" | "pointer" | "media") => void;
}

const SKILL_CARDS = [
  {
    index: "01",
    title: "Brand & Identity",
    icon: Palette,
    skills: [
      "Logo Systems",
      "Visual Identity",
      "Art Direction",
      "Color Architecture",
      "Typography",
    ],
    note: "Cohesive visual languages built to scale across screen & print.",
  },
  {
    index: "02",
    title: "Editorial & Print",
    icon: LayoutGrid,
    skills: [
      "Poster Design",
      "Service Catalogues",
      "Layout Grids",
      "Adobe Illustrator",
      "Photoshop",
      "Figma",
    ],
    note: "Sharp grid discipline for publications, campaigns & pitch decks.",
  },
  {
    index: "03",
    title: "Frontend Engineering",
    icon: Code2,
    skills: [
      "Next.js",
      "React 19",
      "TypeScript",
      "Tailwind CSS",
      "JavaScript",
      "Responsive UI",
    ],
    note: "Production App Router builds with clean, maintainable architecture.",
  },
  {
    index: "04",
    title: "Motion & Interaction",
    icon: Sparkles,
    skills: [
      "GSAP",
      "ScrollTrigger",
      "Framer Motion",
      "Lenis Smooth Scroll",
      "After Effects",
    ],
    note: "Intentional choreography that responds to scroll and pointer.",
  },
  {
    index: "05",
    title: "Backend & Data",
    icon: Database,
    skills: ["PHP", "SQL", "Python", "REST APIs", "Vercel Blob", "CMS Portals"],
    note: "End-to-end systems including admin dashboards & automation.",
  },
  {
    index: "06",
    title: "Beyond the Canvas",
    icon: Layers,
    skills: [
      "AI-Assisted Workflows",
      "Rapid Prototyping",
      "Client Consulting",
      "Brand Strategy",
    ],
    note: "Blending design intuition with modern engineering speed.",
  },
];

export function SkillsGrid({ setCursor }: SkillsGridProps) {
  return (
    <section
      id="capabilities"
      className="relative border-t border-white/[0.08] bg-black px-6 sm:px-8 py-24 md:px-14 lg:px-20 md:py-32"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Section Header */}
        <div className="mb-12 md:mb-14" data-reveal>
          <span className="inline-flex items-center rounded-full border border-[#FF4D2A]/35 bg-[#FF4D2A]/10 px-2.5 py-0.5 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
            04
          </span>
          <h2 className="mt-4 font-display text-[clamp(2.4rem,5.8vw,4.6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[#F5F5F5]">
            Skills,{" "}
            <span className="font-editorial italic font-normal text-[#FF4D2A]">
              end to end.
            </span>
          </h2>
        </div>

        {/* 3x2 Clean Rounded Card Grid */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.index}
                data-reveal
                onMouseEnter={() => setCursor("", "pointer")}
                onMouseLeave={() => setCursor("", "default")}
                className="group flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#111111] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF4D2A]/45"
              >
                <div>
                  {/* Icon Badge + Index */}
                  <div className="flex items-start justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FF4D2A]/25 bg-[#FF4D2A]/10 text-[#FF4D2A] transition-colors duration-300 group-hover:bg-[#FF4D2A] group-hover:text-[#0A0A0A]">
                      <Icon className="h-5 w-5" strokeWidth={1.75} />
                    </div>
                    <span className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#666666]">
                      {card.index}
                    </span>
                  </div>

                  {/* Card Title */}
                  <h3 className="mt-6 font-display text-xl font-medium tracking-[-0.02em] text-[#F5F5F5]">
                    {card.title}
                  </h3>

                  {/* Interactive Skill Pills */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {card.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono-label text-[11px] text-[#C9C5BC] transition-colors duration-200 hover:border-[#FF4D2A] hover:bg-[#FF4D2A] hover:text-[#0A0A0A]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Subtle Bottom Note */}
                <p className="mt-6 border-t border-white/[0.07] pt-3.5 font-mono-label text-[11px] leading-relaxed text-[#7F7D77]">
                  {card.note}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
