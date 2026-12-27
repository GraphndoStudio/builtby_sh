"use client";

import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import type {
  CertificationItem,
  ExperienceItem,
  FeaturedWorkItem,
  PortfolioContent,
} from "@/types/portfolio";
import { EASE_OUT_EXPO, GSAP_EASE } from "@/lib/motion-config";
import { CustomCursor } from "./custom-cursor";
import { Preloader } from "./preloader";
import { Navigation } from "./navigation";
import { ImmersiveHero } from "./immersive-hero";
import { SimpleWorks } from "./simple-works";
import { MediaThumb } from "./media-thumb";
import {
  ExperienceModals,
  type FullImageState,
} from "./experience-modals";
import {
  EditorialRule,
  MagneticElement,
  TiltFrame,
} from "./text-effects";

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface PortfolioPageProps {
  content: PortfolioContent;
}

function StatCounter({
  value,
  suffix,
  label,
}: {
  value: number;
  suffix?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const raf = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(raf);
    }

    const duration = 1100;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <div
      ref={ref}
      className="border-t border-[#F4F1EA]/12 pt-5 pb-2"
    >
      <p className="font-display font-numbers text-[clamp(2.6rem,5.5vw,4.8rem)] font-medium leading-none tracking-[-0.04em] text-[#F4F1EA] tabular-nums">
        {display}
        <span className="text-[#FF4D1C]">{suffix ?? ""}</span>
      </p>
      <p className="mt-2.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8C8A84]">
        {label}
      </p>
    </div>
  );
}

export function PortfolioPage({ content }: PortfolioPageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const journeyLineRef = useRef<HTMLDivElement>(null);

  const [preloaderDone, setPreloaderDone] = useState(false);
  const [cursorState, setCursorState] = useState<{
    label: string;
    variant: "default" | "pointer" | "media" | "hidden";
    previewImage?: string | null;
  }>({ label: "", variant: "default", previewImage: null });

  const [istTime, setIstTime] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [journeyTab, setJourneyTab] = useState<"work" | "education">("work");
  const [activeServiceId, setActiveServiceId] = useState<string | null>(
    content.services[0]?.id ?? null,
  );

  // Modal state
  const [activeWork, setActiveWork] = useState<FeaturedWorkItem | null>(null);
  const [activeExperience, setActiveExperience] =
    useState<ExperienceItem | null>(null);
  const [experienceCategory, setExperienceCategory] = useState("All");
  const [experienceMediaIndex, setExperienceMediaIndex] = useState(0);
  const [activeCertificate, setActiveCertificate] =
    useState<CertificationItem | null>(null);
  const [activeFullImage, setActiveFullImage] =
    useState<FullImageState | null>(null);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const setCursor = useCallback(
    (
      label: string,
      variant: "default" | "pointer" | "media" | "hidden",
      previewImage: string | null = null,
    ) => {
      setCursorState({ label, variant, previewImage });
    },
    [],
  );

  // Live IST clock for editorial studio metadata
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime("IND");
      }
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  // Initialize Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause Lenis when a modal is open
  useEffect(() => {
    const modalOpen = Boolean(
      activeWork || activeExperience || activeCertificate || activeFullImage,
    );
    if (modalOpen) {
      lenisRef.current?.stop();
      document.body.style.overflow = "hidden";
    } else {
      lenisRef.current?.start();
      document.body.style.overflow = "";
    }
  }, [activeWork, activeExperience, activeCertificate, activeFullImage]);

  const handleNavigate = useCallback((href: string) => {
    const id = href.replace(/^#/, "");
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -72, duration: 1.1 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleCopyEmail = useCallback(() => {
    if (!content.contact.email) return;
    void navigator.clipboard.writeText(content.contact.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2400);
  }, [content.contact.email]);

  // GSAP ScrollTrigger Choreography
  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Top hairline scroll progress bar
      if (progressBarRef.current) {
        gsap.to(progressBarRef.current, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: rootRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.15,
          },
        });
      }

      // Generic staggered reveals per section
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 42, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
            ease: GSAP_EASE.editorial,
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      // Parallax image frames
      gsap.utils.toArray<HTMLElement>("[data-parallax-img]").forEach((wrap) => {
        const inner = wrap.querySelector("img, video");
        if (!inner) return;
        gsap.fromTo(
          inner,
          { yPercent: -6, scale: 1.1 },
          {
            yPercent: 6,
            scale: 1.1,
            ease: "none",
            scrollTrigger: {
              trigger: wrap,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          },
        );
      });

      // Vertical Journey timeline progress bar
      if (journeyLineRef.current) {
        gsap.fromTo(
          journeyLineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "#journey-timeline",
              start: "top 80%",
              end: "bottom 40%",
              scrub: 0.4,
            },
          },
        );
      }

      // Selected works card scale-in
      gsap.utils.toArray<HTMLElement>("[data-work-card]").forEach((card) => {
        gsap.fromTo(
          card,
          { y: 64, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1.05,
            ease: GSAP_EASE.editorial,
            scrollTrigger: {
              trigger: card,
              start: "top 86%",
              once: true,
            },
          },
        );
      });

      // About portrait scrubbed rectangular mask expansion
      gsap.utils.toArray<HTMLElement>("[data-mask-expand]").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(10% 8% 10% 8%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 90%",
              end: "top 35%",
              scrub: 0.6,
            },
          },
        );
      });

      // Kinetic horizontal typography drift bands
      gsap.utils.toArray<HTMLElement>("[data-kinetic-row]").forEach((row) => {
        const dir = row.dataset.kineticRow === "right" ? 1 : -1;
        gsap.fromTo(
          row,
          { xPercent: dir === -1 ? 4 : -14 },
          {
            xPercent: dir === -1 ? -14 : 4,
            ease: "none",
            scrollTrigger: {
              trigger: row,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.5,
            },
          },
        );
      });
    },
    { scope: rootRef, dependencies: [journeyTab] },
  );

  // Social links
  const socials = [
    { label: "Instagram", href: content.contact.instagramUrl },
    { label: "LinkedIn", href: content.contact.linkedinUrl },
    { label: "WhatsApp", href: content.contact.whatsappUrl },
    { label: "GitHub", href: content.contact.githubUrl },
    { label: "Behance", href: content.contact.behanceUrl },
  ].filter((s) => Boolean(s.href));

  // Exact high-signal horizontal editorial disciplines
  const capabilities = [
    {
      index: "01",
      title: "Visual Design",
      subtitle: "IDENTITY, EDITORIAL & ART DIRECTION",
      description:
        "Crafting distinctive brand identities, typographic systems, and editorial layouts designed to stand out across digital and print.",
      items: [
        "Brand Identity",
        "Art Direction",
        "Typography",
        "Editorial Layout",
        "Adobe Illustrator",
        "Photoshop",
        "Figma",
      ],
    },
    {
      index: "02",
      title: "Development",
      subtitle: "RESPONSIVE FRONTENDS & UI SYSTEMS",
      description:
        "Building fast, scalable web applications and component-driven interfaces with clean architecture and pixel-level precision.",
      items: [
        "Next.js (App Router)",
        "React 19",
        "TypeScript",
        "Tailwind CSS v4",
        "JavaScript (ES6+)",
        "PHP",
        "SQL",
        "Python",
      ],
    },
    {
      index: "03",
      title: "Creative Technology",
      subtitle: "MOTION, INTERACTION & MODERN STACK",
      description:
        "Elevating digital products with fluid scroll choreography, interactive micro-animations, and AI-accelerated creative workflows.",
      items: [
        "GSAP & ScrollTrigger",
        "Motion (Framer Motion)",
        "Lenis Smooth Scroll",
        "Three.js / WebGL",
        "After Effects",
        "AI-Assisted Workflows",
      ],
    },
  ];

  const availability =
    content.hero.availabilityText || "Available for Select Projects";
  const aboutHeroImg =
    content.about.imageUrl || content.hero.portraitUrl || content.about.posterImageUrl || "";

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen bg-[#060606] text-[#F4F1EA] overflow-x-clip"
    >
      {/* Film grain & architectural guide rails */}
      <div className="film-grain" aria-hidden="true" />
      <div
        className="editorial-grid-bg pointer-events-none fixed inset-0 z-0 opacity-60"
        aria-hidden="true"
      />

      {/* Top vermilion scroll progress hairline */}
      <div
        ref={progressBarRef}
        className="fixed left-0 top-0 z-[70] h-[2px] w-full origin-left scale-x-0 bg-[#FF4D1C]"
        aria-hidden="true"
      />

      {/* Custom Magnetic Cursor (desktop fine pointer only) */}
      <CustomCursor
        label={cursorState.label}
        variant={cursorState.variant}
        previewImage={cursorState.previewImage}
      />

      {/* Cinematic Preloader */}
      <Preloader
        brandName="BUILT BY SH"
        onComplete={handlePreloaderComplete}
      />

      {/* Navigation */}
      <Navigation
        brandLabel="BUILTBYSH"
        availabilityText={availability}
        email={content.contact.email}
        location={content.contact.location}
        onNavigate={handleNavigate}
        setCursor={setCursor}
      />

      <main className="relative z-10">
        {/* ============================================================
            02. HERO — Swiss-Grid Full-Width Editorial Typography
        ============================================================ */}
        <ImmersiveHero
          preloaderDone={preloaderDone}
          location={content.contact.location}
          istTime={istTime}
          onNavigate={handleNavigate}
          setCursor={setCursor}
        />

        {/* ============================================================
            03. INTRODUCTION / ABOUT — Asymmetric Editorial Profile
        ============================================================ */}
        <section
          id="about"
          className="relative px-5 py-24 md:px-10 md:py-36"
        >
          <div className="mx-auto max-w-[1480px]">
            <EditorialRule index="01" label="Introduction / About" />

            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16 items-start">
              {/* Left Portrait / Visual Poster with GSAP Parallax */}
              <div className="lg:col-span-5">
                <TiltFrame maxTilt={4}>
                  <div
                    data-mask-expand
                    data-parallax-img
                    className="relative aspect-[4/5] w-full overflow-hidden border border-[#F4F1EA]/12 bg-[#0E0E0E]"
                    onMouseEnter={() => setCursor("VIEW", "media")}
                    onMouseLeave={() => setCursor("", "default")}
                    onClick={() =>
                      setActiveFullImage({
                        url: aboutHeroImg,
                        alt: content.about.heading,
                        title: content.hero.displayName || "SHARUKH",
                        subtitle: "Graphic Designer / Creative Developer",
                      })
                    }
                  >
                    <MediaThumb
                      kind="image"
                      url={aboutHeroImg}
                      alt={content.about.heading}
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex items-center justify-between border-x border-b border-[#F4F1EA]/12 bg-[#0B0B0B] px-4 py-3 font-mono-label text-[10px] uppercase tracking-[0.18em]">
                    <span className="text-[#FF4D1C]">
                      {content.hero.displayName || "SHARUKH"} / Portrait
                    </span>
                    <span className="text-[#8C8A84]">
                      {content.contact.location}
                    </span>
                  </div>
                </TiltFrame>
              </div>

              {/* Right Editorial Philosophy */}
              <div className="lg:col-span-7 lg:pl-6" data-reveal>
                <h2 className="font-display text-[clamp(2.2rem,4.6vw,4.3rem)] font-medium leading-[0.98] tracking-[-0.03em] text-[#F4F1EA]">
                  {content.about.heading.split(" ").slice(0, 3).join(" ")}{" "}
                  <span className="font-editorial italic font-normal text-[#FF4D1C]">
                    {content.about.heading.split(" ").slice(3).join(" ")}
                  </span>
                </h2>

                <div className="mt-8 space-y-6 text-base md:text-lg leading-relaxed text-[#C9C5BC] max-w-[62ch]">
                  <p>{content.about.description}</p>
                  {content.about.storyParagraphTwo && (
                    <p>{content.about.storyParagraphTwo}</p>
                  )}
                </div>

                {/* 3 Editorial Pillars */}
                <div className="mt-12 grid gap-4 sm:grid-cols-3 pt-4">
                  {[
                    {
                      title: content.about.pillarOneTitle || "01 / Visual Heritage",
                      desc: content.about.pillarOneDesc || "Brand & Typography",
                    },
                    {
                      title: content.about.pillarTwoTitle || "02 / Technical Craft",
                      desc: content.about.pillarTwoDesc || "Next.js & TypeScript",
                    },
                    {
                      title: content.about.pillarThreeTitle || "03 / Fluid Motion",
                      desc: content.about.pillarThreeDesc || "GSAP & Interaction",
                    },
                  ].map((pillar) => (
                    <div
                      key={pillar.title}
                      className="rounded-2xl border border-white/[0.09] bg-[#111111] p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FF4D2A]/40"
                    >
                      <p className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                        {pillar.title}
                      </p>
                      <p className="mt-2 font-display text-lg text-[#F5F5F5]">
                        {pillar.desc}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Stats Row */}
                <div className="mt-14 grid grid-cols-2 gap-6 sm:grid-cols-4">
                  {content.numbers.map((stat) => (
                    <StatCounter
                      key={stat.id}
                      value={stat.value}
                      suffix={stat.suffix}
                      label={stat.label}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Integrated Journey Timeline inside About */}
            <div id="journey" className="mt-24 border-t border-white/[0.08] pt-16 md:mt-28 md:pt-20">
              <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div>
                  <p className="font-mono-label text-[10px] uppercase tracking-[0.22em] text-[#FF4D2A]">
                    Journey / Experience &amp; Credentials
                  </p>
                  <h3 className="mt-2 font-display text-[clamp(1.9rem,4vw,3.2rem)] font-bold uppercase leading-[0.95] tracking-[-0.035em] text-[#F5F5F5]">
                    The{" "}
                    <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
                      journey
                    </span>
                  </h3>
                </div>

                {/* Minimal Rounded Tab Switcher */}
                <div className="flex w-fit rounded-full border border-white/[0.12] bg-[#111111] p-1">
                  <button
                    type="button"
                    onClick={() => setJourneyTab("work")}
                    onMouseEnter={() => setCursor("", "pointer")}
                    onMouseLeave={() => setCursor("", "default")}
                    className={`rounded-full px-5 py-2 font-mono-label text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      journeyTab === "work"
                        ? "bg-[#FF4D2A] text-[#0A0A0A] font-medium"
                        : "text-[#888888] hover:text-[#F5F5F5]"
                    }`}
                  >
                    Experience ({content.experience.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setJourneyTab("education")}
                    onMouseEnter={() => setCursor("", "pointer")}
                    onMouseLeave={() => setCursor("", "default")}
                    className={`rounded-full px-5 py-2 font-mono-label text-[11px] uppercase tracking-[0.16em] transition-colors ${
                      journeyTab === "education"
                        ? "bg-[#FF4D2A] text-[#0A0A0A] font-medium"
                        : "text-[#888888] hover:text-[#F5F5F5]"
                    }`}
                  >
                    Education ({content.education.length + content.certifications.length})
                  </button>
                </div>
              </div>

              <div id="journey-timeline" className="relative pl-7 md:pl-12">
                {/* Background vertical track */}
                <div
                  className="absolute bottom-0 left-[5px] top-0 w-px bg-white/[0.1] md:left-[7px]"
                  aria-hidden="true"
                />
                {/* Animated vermilion progress line */}
                <div
                  ref={journeyLineRef}
                  className="absolute bottom-0 left-[5px] top-0 w-px origin-top bg-[#FF4D2A] md:left-[7px]"
                  aria-hidden="true"
                />

                <AnimatePresence mode="wait">
                  {journeyTab === "work" ? (
                    <motion.div
                      key="work-tab"
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                      className="space-y-4"
                    >
                      {content.experience.map((exp) => (
                        <article
                          key={exp.id}
                          className="relative grid gap-4 rounded-2xl border border-white/[0.09] bg-[#111111] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FF4D2A]/45 md:grid-cols-12 md:gap-8 md:p-7"
                        >
                          <span
                            className="absolute -left-[27px] top-7 h-2.5 w-2.5 rounded-full border border-[#FF4D2A] bg-[#0A0A0A] md:-left-[45px]"
                            aria-hidden="true"
                          />

                          <div className="md:col-span-3">
                            <p className="font-mono-label text-[11px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                              {exp.year}
                            </p>
                            <p className="mt-1.5 font-mono-label text-[11px] uppercase tracking-[0.14em] text-[#888888]">
                              {exp.organization}
                            </p>
                          </div>

                          <div className="md:col-span-9">
                            <h4 className="font-display text-xl md:text-2xl font-medium text-[#F5F5F5]">
                              {exp.title}
                            </h4>
                            <p className="mt-2.5 text-sm md:text-[15px] leading-relaxed text-[#A3A3A3] max-w-[68ch]">
                              {exp.summary}
                            </p>

                            {exp.gallery.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveExperience(exp);
                                  setExperienceCategory("All");
                                  setExperienceMediaIndex(0);
                                }}
                                onMouseEnter={() => setCursor("GALLERY", "pointer")}
                                onMouseLeave={() => setCursor("", "default")}
                                className="group mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#F5F5F5] transition-colors hover:border-[#FF4D2A] hover:text-[#FF4D2A]"
                              >
                                <span>View Archive ({exp.gallery.length})</span>
                                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:rotate-45" />
                              </button>
                            )}
                          </div>
                        </article>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="education-tab"
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                      className="space-y-6"
                    >
                      <div className="space-y-4">
                        {content.education.map((edu) => (
                          <article
                            key={edu.id}
                            className="relative grid gap-4 rounded-2xl border border-white/[0.09] bg-[#111111] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FF4D2A]/45 md:grid-cols-12 md:gap-8 md:p-7"
                          >
                            <span
                              className="absolute -left-[27px] top-7 h-2.5 w-2.5 rounded-full border border-[#FF4D2A] bg-[#0A0A0A] md:-left-[45px]"
                              aria-hidden="true"
                            />
                            <div className="md:col-span-3">
                              <p className="font-mono-label text-[11px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                                {edu.year}
                              </p>
                              {edu.honors && (
                                <p className="mt-1.5 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#888888]">
                                  {edu.honors}
                                </p>
                              )}
                            </div>
                            <div className="md:col-span-9">
                              <h4 className="font-display text-xl md:text-2xl font-medium text-[#F5F5F5]">
                                {edu.degree}
                              </h4>
                              <p className="mt-1 font-editorial italic text-xl text-[#C9C5BC]">
                                {edu.institution}
                              </p>
                              <p className="mt-2.5 text-sm md:text-[15px] leading-relaxed text-[#A3A3A3] max-w-[68ch]">
                                {edu.summary}
                              </p>
                            </div>
                          </article>
                        ))}
                      </div>

                      {/* Certifications grid */}
                      {content.certifications.length > 0 && (
                        <div className="pt-4">
                          <p className="mb-5 font-mono-label text-[11px] uppercase tracking-[0.22em] text-[#FF4D2A]">
                            Verified Certifications ({content.certifications.length})
                          </p>
                          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {content.certifications.map((cert) => (
                              <button
                                key={cert.id}
                                type="button"
                                onClick={() => setActiveCertificate(cert)}
                                onMouseEnter={() => setCursor("VIEW", "pointer")}
                                onMouseLeave={() => setCursor("", "default")}
                                className="group flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#111111] p-5 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FF4D2A]/45"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <Award className="h-4 w-4 text-[#FF4D2A] shrink-0 mt-0.5" />
                                  <span className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#888888]">
                                    {cert.year}
                                  </span>
                                </div>
                                <div className="mt-5">
                                  <h5 className="font-display text-lg leading-snug text-[#F5F5F5] group-hover:text-[#FF4D2A] transition-colors">
                                    {cert.name}
                                  </h5>
                                  <p className="mt-1 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#888888]">
                                    {cert.issuer}
                                  </p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            04. SELECTED WORKS — Clean Featured + Grid (No Carousel)
        ============================================================ */}
        <SimpleWorks
          works={content.featuredWorks}
          onSelectWork={setActiveWork}
          setCursor={setCursor}
        />

        {/* ============================================================
            04b. PROCESS — Clean 4-Step Editorial Cards
        ============================================================ */}
        <section
          id="process"
          className="relative border-t border-white/[0.08] bg-[#0A0A0A] px-5 py-24 md:px-10 md:py-28"
        >
          <div className="mx-auto max-w-[1280px]">
            <EditorialRule index="03" label="Process / How I Work" />

            <div
              className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
              data-reveal
            >
              <h2 className="font-display text-[clamp(2.2rem,5vw,4.2rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-[#F5F5F5]">
                How it comes{" "}
                <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
                  together
                </span>
              </h2>
              <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#888888]">
                04 Steps / Concept to Launch
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  step: "01",
                  title: "Discover",
                  desc: "Clarifying goals, audience, and constraints before opening a single design file.",
                },
                {
                  step: "02",
                  title: "Design",
                  desc: "Typographic hierarchy, brand systems, and responsive layouts built with intent.",
                },
                {
                  step: "03",
                  title: "Engineer",
                  desc: "Fast Next.js & TypeScript builds with crisp interactions and clean architecture.",
                },
                {
                  step: "04",
                  title: "Launch",
                  desc: "Testing across devices, optimizing performance, and shipping ready for real users.",
                },
              ].map((item) => (
                <article
                  key={item.step}
                  data-reveal
                  className="group flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#111111] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#FF4D2A]/45"
                >
                  <span className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#FF4D2A]">
                    {item.step}
                  </span>
                  <div className="mt-10">
                    <h3 className="font-display text-2xl font-medium tracking-[-0.02em] text-[#F5F5F5]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#A3A3A3]">
                      {item.desc}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            05. DISCIPLINES & EXPERTISE — Full-Width Horizontal Rows
        ============================================================ */}
        <section
          id="capabilities"
          className="relative bg-[#0A0A0A] px-5 py-24 md:px-10 md:py-32 border-y border-white/[0.08]"
        >
          <div className="mx-auto max-w-[1480px]">
            <div
              className="flex flex-col gap-4 border-b border-white/[0.08] pb-8 md:flex-row md:items-end md:justify-between"
              data-reveal
            >
              <h2 className="font-display text-[clamp(2.4rem,6vw,5.2rem)] font-bold uppercase leading-[0.9] tracking-[-0.04em] text-[#F5F5F5]">
                Disciplines &amp;{" "}
                <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
                  expertise
                </span>
              </h2>
              <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#888888]">
                03 Core Areas / Full-Stack Creative
              </p>
            </div>

            <div className="divide-y divide-white/[0.08] border-b border-white/[0.08]">
              {capabilities.map((cap) => (
                <article
                  key={cap.index}
                  data-reveal
                  onMouseEnter={() => setCursor("", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className="group grid grid-cols-1 gap-6 px-4 py-10 transition-colors duration-300 hover:bg-[#111111] lg:grid-cols-12 lg:items-center"
                >
                  {/* Left (Cols 1–3): Index, Title & Subtitle */}
                  <div className="lg:col-span-3">
                    <span className="font-mono-label text-xs uppercase tracking-[0.2em] text-[#FF4D2A]">
                      {cap.index}
                    </span>
                    <h3 className="mt-2 font-display text-2xl md:text-3xl font-medium tracking-[-0.02em] text-[#F5F5F5] transition-transform duration-300 group-hover:translate-x-1">
                      {cap.title}
                    </h3>
                    <p className="mt-1.5 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#888888]">
                      {cap.subtitle}
                    </p>
                  </div>

                  {/* Center (Cols 4–8): Centered Skill Sets */}
                  <div className="flex flex-wrap gap-2 lg:col-span-5 lg:justify-center">
                    {cap.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-[#FF4D2A] bg-[#FF4D2A] px-3 py-1.5 font-mono-label text-xs font-medium text-[#0A0A0A] transition-colors duration-300 hover:border-[#FF4D2A] hover:bg-[#0A0A0A] hover:text-[#F5F5F5]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Right (Cols 9–12): Description */}
                  <div className="lg:col-span-4 lg:text-right">
                    <p className="max-w-md text-sm md:text-[15px] leading-relaxed text-[#A3A3A3] lg:ml-auto">
                      {cap.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            06. SERVICES — Interactive Editorial Index
        ============================================================ */}
        <section
          id="services"
          className="relative bg-[#0B0B0B] px-5 py-24 md:px-10 md:py-36 border-y border-[#F4F1EA]/10"
        >
          <div className="mx-auto max-w-[1480px]">
            <EditorialRule index="05" label="Services / What I Offer" />

            <div className="mb-12 md:mb-16" data-reveal>
              <h2 className="font-display text-[clamp(2.4rem,6vw,5.4rem)] font-medium uppercase leading-[0.92] tracking-[-0.04em]">
                Creative{" "}
                <span className="font-editorial italic font-normal lowercase text-[#FF4D1C]">
                  services
                </span>
              </h2>
            </div>

            <div className="divide-y divide-[#F4F1EA]/12 border-y border-[#F4F1EA]/12">
              {content.services.map((service, idx) => {
                const isOpen = activeServiceId === service.id;
                return (
                  <div key={service.id}>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveServiceId(isOpen ? null : service.id)
                      }
                      onMouseEnter={() => {
                        setActiveServiceId(service.id);
                        setCursor("", "pointer");
                      }}
                      onMouseLeave={() => setCursor("", "default")}
                      aria-expanded={isOpen}
                      className="group flex w-full items-center justify-between py-7 md:py-9 text-left transition-colors"
                    >
                      <div className="flex items-baseline gap-5 md:gap-12">
                        <span className="font-mono-label text-xs text-[#FF4D1C]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-display text-[clamp(1.6rem,4vw,3.4rem)] font-medium leading-none tracking-[-0.03em] transition-all duration-300 ${
                            isOpen
                              ? "translate-x-2 text-[#FF4D1C]"
                              : "text-[#F4F1EA] group-hover:translate-x-2"
                          }`}
                        >
                          {service.title}
                        </span>
                      </div>
                      <ArrowUpRight
                        className={`h-6 w-6 md:h-7 md:w-7 shrink-0 transition-transform duration-400 ${
                          isOpen
                            ? "rotate-45 text-[#FF4D1C]"
                            : "text-[#8C8A84] group-hover:text-[#F4F1EA]"
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                          className="overflow-hidden"
                        >
                          <div className="pb-8 pl-10 md:pl-20 pr-6 max-w-2xl">
                            <p className="text-base md:text-lg leading-relaxed text-[#C9C5BC]">
                              {service.description}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            08. CONNECT / ONLINE HUB — Inverting Hover Cards
        ============================================================ */}
        {socials.length > 0 && (
          <section
            id="hub"
            className="relative border-t border-white/[0.08] bg-[#0A0A0A] px-5 py-24 md:px-10 md:py-28"
          >
            <div className="mx-auto max-w-[1280px]">
              <EditorialRule index="06" label="Connect / Find Me Online" />

              <div
                className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
                data-reveal
              >
                <h2 className="font-display text-[clamp(2.2rem,5vw,4.2rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-[#F5F5F5]">
                  Elsewhere{" "}
                  <span className="font-editorial italic font-normal lowercase text-[#FF4D2A]">
                    online
                  </span>
                </h2>
                <p className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#888888]">
                  Selected Channels &amp; Code
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {socials.slice(0, 4).map((social, idx) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    data-reveal
                    onMouseEnter={() => setCursor("OPEN", "pointer")}
                    onMouseLeave={() => setCursor("", "default")}
                    className="group flex min-h-[168px] flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#111111] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#F5F5F5] hover:bg-[#F5F5F5]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#FF4D2A]">
                        0{idx + 1}
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-[#888888] transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0A0A0A]" />
                    </div>
                    <div>
                      <p className="font-display text-2xl font-medium tracking-[-0.02em] text-[#F5F5F5] transition-colors duration-300 group-hover:text-[#0A0A0A]">
                        {social.label}
                      </p>
                      <p className="mt-1 font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#888888] transition-colors duration-300 group-hover:text-[#555555]">
                        Visit Profile
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ============================================================
            09. CONTACT & MONUMENTAL FOOTER
        ============================================================ */}
        <section
          id="contact"
          className="relative px-5 pb-12 pt-24 md:px-10 md:pb-14 md:pt-36 border-t border-[#F4F1EA]/12 bg-[#060606]"
        >
          <div className="mx-auto max-w-[1480px]">
            <EditorialRule index="07" label="Contact / Start a Conversation" />

            <div className="grid gap-12 lg:grid-cols-12 lg:items-end" data-reveal>
              <div className="lg:col-span-8">
                <h2 className="font-display text-[clamp(2.5rem,6.8vw,6.2rem)] font-medium leading-[0.92] tracking-[-0.04em] text-[#F4F1EA]">
                  Let&apos;s build something people{" "}
                  <span className="font-editorial italic font-normal text-[#FF4D1C]">
                    remember.
                  </span>
                </h2>
                <p className="mt-6 max-w-xl text-base md:text-lg leading-relaxed text-[#C9C5BC]">
                  {content.contact.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-4 lg:col-span-4 lg:justify-end">
                <MagneticElement>
                  <a
                    href={`mailto:${content.contact.email}`}
                    onMouseEnter={() => setCursor("MAIL", "pointer")}
                    onMouseLeave={() => setCursor("", "default")}
                    className="inline-flex items-center gap-3 bg-[#FF4D1C] px-7 py-4 font-mono-label text-[11px] font-medium uppercase tracking-[0.2em] text-[#060606] transition-colors hover:bg-[#F4F1EA]"
                  >
                    <Mail className="h-4 w-4" />
                    <span>Email Me</span>
                  </a>
                </MagneticElement>

                <MagneticElement>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    onMouseEnter={() =>
                      setCursor(copiedEmail ? "COPIED" : "COPY", "pointer")
                    }
                    onMouseLeave={() => setCursor("", "default")}
                    className="inline-flex items-center gap-2.5 border border-[#F4F1EA]/25 px-6 py-4 font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#F4F1EA] transition-colors hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-4 w-4 text-[#FF4D1C]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </MagneticElement>
              </div>
            </div>

            {/* Direct Info Grid */}
            <div className="mt-16 grid gap-8 border-y border-[#F4F1EA]/12 py-10 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8C8A84]">
                  <Mail className="h-3.5 w-3.5 text-[#FF4D1C]" /> Email
                </p>
                <a
                  href={`mailto:${content.contact.email}`}
                  className="mt-2 block text-sm md:text-base text-[#F4F1EA] hover:text-[#FF4D1C] transition-colors break-all"
                >
                  {content.contact.email}
                </a>
              </div>

              <div>
                <p className="flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8C8A84]">
                  <Phone className="h-3.5 w-3.5 text-[#FF4D1C]" /> Phone
                </p>
                <a
                  href={`tel:${content.contact.phone.replace(/\s+/g, "")}`}
                  className="mt-2 block text-sm md:text-base text-[#F4F1EA] hover:text-[#FF4D1C] transition-colors"
                >
                  {content.contact.phone}
                </a>
              </div>

              <div>
                <p className="flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8C8A84]">
                  <MapPin className="h-3.5 w-3.5 text-[#FF4D1C]" /> Location
                </p>
                <p className="mt-2 text-sm md:text-base text-[#F4F1EA]">
                  {content.contact.location}
                </p>
              </div>

              <div>
                <p className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8C8A84]">
                  Social
                </p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      onMouseEnter={() => setCursor("OPEN", "pointer")}
                      onMouseLeave={() => setCursor("", "default")}
                      className="editorial-link font-mono-label text-[11px] uppercase tracking-[0.14em] text-[#F4F1EA] hover:text-[#FF4D1C]"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Monumental Wordmark Footer */}
            <div className="pt-14 pb-6 overflow-hidden">
              <p className="font-display text-[clamp(3rem,13.6vw,13.5rem)] font-medium uppercase leading-[0.84] tracking-[-0.045em] text-[#F4F1EA]/95 select-none">
                BUILT BY{" "}
                <span className="font-editorial italic font-normal text-[#FF4D1C]">
                  SH
                </span>
              </p>
            </div>

            <footer className="flex flex-col gap-3 border-t border-[#F4F1EA]/12 pt-6 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8C8A84] md:flex-row md:items-center md:justify-between">
              <span>{content.footer.lineOne}</span>
              <span>{content.footer.lineTwo}</span>
              <span className="text-[#FF4D1C]">{availability}</span>
            </footer>
          </div>
        </section>
      </main>

      {/* Modals & Lightbox */}
      <ExperienceModals
        activeWork={activeWork}
        onCloseWork={() => setActiveWork(null)}
        activeExperience={activeExperience}
        experienceCategory={experienceCategory}
        onChangeCategory={setExperienceCategory}
        experienceMediaIndex={experienceMediaIndex}
        onChangeMediaIndex={setExperienceMediaIndex}
        onCloseExperience={() => setActiveExperience(null)}
        activeCertificate={activeCertificate}
        onCloseCertificate={() => setActiveCertificate(null)}
        activeFullImage={activeFullImage}
        onOpenFullImage={setActiveFullImage}
        onCloseFullImage={() => setActiveFullImage(null)}
      />
    </div>
  );
}
