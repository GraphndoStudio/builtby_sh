"use client";

import dynamic from "next/dynamic";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  ArrowDown,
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
  HeroMockupMedia,
  PortfolioContent,
} from "@/types/portfolio";
import { EASE_OUT_EXPO, GSAP_EASE } from "@/lib/motion-config";
import { CustomCursor } from "./custom-cursor";
import { Preloader } from "./preloader";
import { Navigation } from "./navigation";
import { MediaThumb } from "./media-thumb";
import { ShowcaseMarquee } from "./showcase-marquee";
import {
  ExperienceModals,
  type FullImageState,
} from "./experience-modals";
import {
  EditorialRule,
  MagneticElement,
  ScrambleText,
  TiltFrame,
} from "./text-effects";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Client-only Three.js canvas to avoid SSR/hydration mismatches
const HeroCanvas = dynamic(
  () => import("./hero-canvas").then((mod) => mod.HeroCanvas),
  { ssr: false },
);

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

  // Curate archive items for dual-direction marquee
  const archiveItems = useMemo<HeroMockupMedia[]>(() => {
    const collected: HeroMockupMedia[] = [...content.hero.mockupMedia];
    const seen = new Set(collected.map((i) => i.mediaUrl));
    for (const exp of content.experience) {
      for (const g of exp.gallery) {
        if (g.mediaUrl && !seen.has(g.mediaUrl)) {
          seen.add(g.mediaUrl);
          collected.push(g);
        }
        if (collected.length >= 20) break;
      }
      if (collected.length >= 20) break;
    }
    return collected;
  }, [content.hero.mockupMedia, content.experience]);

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

  // Capabilities mapped from real content.toolbox
  const capabilities = [
    {
      index: "01",
      title: "Visual Design",
      subtitle: "Identity, Editorial & Art Direction",
      items: content.toolbox.design,
    },
    {
      index: "02",
      title: "Development",
      subtitle: "Responsive Frontends & UI Systems",
      items: content.toolbox.development,
    },
    {
      index: "03",
      title: "Creative Technology",
      subtitle: "Motion, Interaction & Modern Stack",
      items: content.toolbox.learning,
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
        brandLabel="BUILT BY SH"
        availabilityText={availability}
        email={content.contact.email}
        location={content.contact.location}
        onNavigate={handleNavigate}
        setCursor={setCursor}
      />

      <main className="relative z-10">
        {/* ============================================================
            02. HERO — Unforgettable Opening Sequence + Three.js Sculpture
        ============================================================ */}
        <section
          id="hero"
          className="relative flex min-h-screen flex-col justify-between px-5 pb-10 pt-28 md:px-10 md:pb-12 md:pt-32"
        >
          {/* Interactive WebGL Sculpture */}
          <HeroCanvas />

          {/* Subtle warm radial vignette so typography stays razor legible */}
          <div
            className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_72%_45%,rgba(255,77,28,0.11),transparent_48%),linear-gradient(to_bottom,rgba(6,6,6,0.25),rgba(6,6,6,0.85))]"
            aria-hidden="true"
          />

          {/* Top studio metadata bar */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1480px] flex-wrap items-center justify-between gap-4 font-mono-label text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-[#8C8A84]">
            <span>Graphic Designer / Creative Developer</span>
            <div className="flex items-center gap-6">
              <span className="hidden sm:inline">{content.contact.location}</span>
              <span className="tabular-nums text-[#F4F1EA]/80">{istTime || "IST"}</span>
            </div>
          </div>

          {/* Center Monumental Typography */}
          <div className="relative z-10 mx-auto my-auto w-full max-w-[1480px] py-10 md:py-16">
            <h1 className="font-display text-[clamp(3.3rem,11.2vw,10.8rem)] font-medium uppercase leading-[0.87] tracking-[-0.04em] text-[#F4F1EA]">
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={preloaderDone ? { y: "0%" } : { y: "105%" }}
                  transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
                  className="block"
                >
                  Designing
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={preloaderDone ? { y: "0%" } : { y: "105%" }}
                  transition={{
                    duration: 0.9,
                    delay: 0.08,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="block font-editorial italic font-normal lowercase tracking-[-0.02em] text-[#FF4D1C] pl-[0.06em]"
                >
                  digital
                </motion.span>
              </span>
              <span className="block overflow-hidden">
                <motion.span
                  initial={{ y: "105%" }}
                  animate={preloaderDone ? { y: "0%" } : { y: "105%" }}
                  transition={{
                    duration: 0.9,
                    delay: 0.16,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="block"
                >
                  Experiences<span className="text-[#FF4D1C]">.</span>
                </motion.span>
              </span>
            </h1>

            {/* Asymmetric bottom supporting row */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={preloaderDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.8, delay: 0.35, ease: EASE_OUT_EXPO }}
              className="mt-10 md:mt-14 grid gap-8 md:grid-cols-12 md:items-end"
            >
              <p className="md:col-span-6 lg:col-span-5 text-base md:text-lg leading-relaxed text-[#C9C5BC]">
                I&apos;m Sharukh — a designer and creative developer focused on
                creating distinctive visual identities and meaningful digital
                experiences.
              </p>

              <div className="flex flex-wrap items-center gap-4 md:col-span-6 lg:col-span-7 md:justify-end">
                <MagneticElement>
                  <button
                    type="button"
                    onClick={() => handleNavigate("#selected-works")}
                    onMouseEnter={() => setCursor("EXPLORE", "pointer")}
                    onMouseLeave={() => setCursor("", "default")}
                    className="group relative inline-flex items-center gap-3 bg-[#FF4D1C] px-7 py-4 font-mono-label text-[11px] font-medium uppercase tracking-[0.2em] text-[#060606] transition-colors hover:bg-[#F4F1EA]"
                  >
                    <ScrambleText text="Selected Work" />
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
                  </button>
                </MagneticElement>

                <MagneticElement>
                  <button
                    type="button"
                    onClick={() => handleNavigate("#contact")}
                    onMouseEnter={() => setCursor("HELLO", "pointer")}
                    onMouseLeave={() => setCursor("", "default")}
                    className="inline-flex items-center gap-3 border border-[#F4F1EA]/25 bg-[#060606]/40 px-7 py-4 font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#F4F1EA] backdrop-blur-sm transition-colors hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                  >
                    <span>Start a Project</span>
                  </button>
                </MagneticElement>
              </div>
            </motion.div>
          </div>

          {/* Bottom Scroll Indicator */}
          <div className="relative z-10 mx-auto flex w-full max-w-[1480px] items-center justify-between border-t border-[#F4F1EA]/12 pt-5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#8C8A84]">
            <span>{content.hero.locationText || "India · Worldwide"}</span>
            <button
              type="button"
              onClick={() => handleNavigate("#about")}
              onMouseEnter={() => setCursor("SCROLL", "pointer")}
              onMouseLeave={() => setCursor("", "default")}
              className="group flex items-center gap-2 text-[#F4F1EA] hover:text-[#FF4D1C] transition-colors"
            >
              <span>Scroll to Explore</span>
              <motion.span
                animate={{ y: [0, 4, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </motion.span>
            </button>
          </div>
        </section>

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
                <div className="mt-12 grid gap-6 sm:grid-cols-3 border-t border-[#F4F1EA]/12 pt-8">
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
                    <div key={pillar.title}>
                      <p className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#FF4D1C]">
                        {pillar.title}
                      </p>
                      <p className="mt-2 font-display text-lg text-[#F4F1EA]">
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
          </div>
        </section>

        {/* ============================================================
            04. SELECTED WORKS — Asymmetric Case Study Showcase
        ============================================================ */}
        <section
          id="selected-works"
          className="relative px-5 py-24 md:px-10 md:py-36"
        >
          <div className="mx-auto max-w-[1480px]">
            <EditorialRule index="02" label="Selected Works / Case Studies" />

            <div className="mb-16 md:mb-24 flex flex-col gap-6 md:flex-row md:items-end md:justify-between" data-reveal>
              <h2 className="font-display text-[clamp(2.6rem,6.5vw,6rem)] font-medium uppercase leading-[0.9] tracking-[-0.04em]">
                Featured{" "}
                <span className="font-editorial italic font-normal lowercase text-[#FF4D1C]">
                  works
                </span>
              </h2>
              <p className="max-w-md font-mono-label text-[11px] uppercase tracking-[0.16em] leading-relaxed text-[#8C8A84]">
                Curated brand systems, digital campaigns, and frontend interfaces. Click any piece for the complete case study.
              </p>
            </div>

            <div className="space-y-24 md:space-y-36">
              {content.featuredWorks.map((work, idx) => {
                const reverse = idx % 2 === 1;
                return (
                  <article
                    key={work.id}
                    data-work-card
                    className="grid gap-8 lg:grid-cols-12 lg:gap-12 items-center border-t border-[#F4F1EA]/12 pt-10 md:pt-14"
                  >
                    {/* Visual Frame */}
                    <div
                      className={`lg:col-span-7 ${reverse ? "lg:order-2" : "lg:order-1"}`}
                    >
                      <TiltFrame maxTilt={5}>
                        <button
                          type="button"
                          onClick={() => setActiveWork(work)}
                          onMouseEnter={() =>
                            setCursor("CASE", "media", null)
                          }
                          onMouseLeave={() => setCursor("", "default")}
                          className="group relative block w-full overflow-hidden border border-[#F4F1EA]/12 bg-[#0E0E0E] text-left"
                        >
                          <div
                            data-parallax-img
                            className="aspect-[16/10] w-full overflow-hidden"
                          >
                            <MediaThumb
                              kind={work.mediaKind}
                              url={work.mediaUrl}
                              alt={work.title}
                              sizes="(max-width: 1024px) 100vw, 58vw"
                              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                            />
                          </div>
                          <div className="pointer-events-none absolute inset-0 bg-[#060606]/10 transition-colors duration-500 group-hover:bg-transparent" />
                        </button>
                      </TiltFrame>
                    </div>

                    {/* Editorial Copy */}
                    <div
                      className={`lg:col-span-5 ${reverse ? "lg:order-1 lg:pr-6" : "lg:order-2 lg:pl-6"}`}
                    >
                      <div className="flex items-center justify-between font-mono-label text-[11px] uppercase tracking-[0.2em]">
                        <span className="text-[#FF4D1C]">
                          {String(idx + 1).padStart(2, "0")} / Case Study
                        </span>
                        <span className="text-[#8C8A84]">
                          {work.tools[0] ?? "Design"}
                        </span>
                      </div>

                      <h3 className="mt-5 font-display text-[clamp(1.9rem,3.4vw,3.2rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[#F4F1EA]">
                        {work.title}
                      </h3>
                      <p className="mt-3 font-editorial italic text-xl md:text-2xl text-[#C9C5BC]">
                        {work.subtitle}
                      </p>

                      <p className="mt-5 text-sm md:text-base leading-relaxed text-[#8C8A84]">
                        {work.challenge}
                      </p>

                      <div className="mt-6 flex flex-wrap gap-2">
                        {work.tools.slice(0, 4).map((tool) => (
                          <span
                            key={tool}
                            className="border border-[#F4F1EA]/12 px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#C9C5BC]"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveWork(work)}
                        onMouseEnter={() => setCursor("OPEN", "pointer")}
                        onMouseLeave={() => setCursor("", "default")}
                        className="group mt-8 inline-flex items-center gap-3 border-b border-[#F4F1EA]/30 pb-2 font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#F4F1EA] transition-colors hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                      >
                        <ScrambleText text="View Case Study" />
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ============================================================
            05. SKILLS & CAPABILITIES — Architectural Matrix (No Bars)
        ============================================================ */}
        <section
          id="capabilities"
          className="relative bg-[#0B0B0B] px-5 py-24 md:px-10 md:py-36 border-y border-[#F4F1EA]/10"
        >
          <div className="mx-auto max-w-[1480px]">
            <EditorialRule index="03" label="Capabilities / Craft & Stack" />

            <div className="mb-14 md:mb-20" data-reveal>
              <h2 className="font-display text-[clamp(2.4rem,6vw,5.4rem)] font-medium uppercase leading-[0.92] tracking-[-0.04em]">
                Disciplines &{" "}
                <span className="font-editorial italic font-normal lowercase text-[#FF4D1C]">
                  expertise
                </span>
              </h2>
            </div>

            <div className="grid gap-10 md:grid-cols-3">
              {capabilities.map((cap) => (
                <div
                  key={cap.index}
                  data-reveal
                  className="group border-t border-[#F4F1EA]/15 pt-7"
                >
                  <span className="font-mono-label text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
                    {cap.index}
                  </span>
                  <h3 className="mt-3 font-display text-2xl md:text-3xl font-medium text-[#F4F1EA]">
                    {cap.title}
                  </h3>
                  <p className="mt-1.5 font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#8C8A84]">
                    {cap.subtitle}
                  </p>

                  <ul className="mt-7 divide-y divide-[#F4F1EA]/8 border-y border-[#F4F1EA]/8">
                    {cap.items.map((skill) => (
                      <li
                        key={skill}
                        onMouseEnter={() => setCursor("", "pointer")}
                        onMouseLeave={() => setCursor("", "default")}
                        className="flex items-center justify-between py-3 text-sm md:text-base text-[#C9C5BC] transition-all duration-300 hover:translate-x-1.5 hover:text-[#F4F1EA]"
                      >
                        <span>{skill}</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D1C]/40 transition-colors group-hover:bg-[#FF4D1C]" />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            06. EXPERIENCE / JOURNEY — Scroll-Linked Editorial Timeline
        ============================================================ */}
        <section
          id="journey"
          className="relative px-5 py-24 md:px-10 md:py-36"
        >
          <div className="mx-auto max-w-[1480px]">
            <EditorialRule index="04" label="Journey / Experience & Credentials" />

            <div className="mb-14 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <h2 className="font-display text-[clamp(2.4rem,6vw,5.4rem)] font-medium uppercase leading-[0.92] tracking-[-0.04em]">
                The{" "}
                <span className="font-editorial italic font-normal lowercase text-[#FF4D1C]">
                  journey
                </span>
              </h2>

              {/* Minimal Tab Switcher */}
              <div className="flex border border-[#F4F1EA]/15 bg-[#0E0E0E] p-1 w-fit">
                <button
                  type="button"
                  onClick={() => setJourneyTab("work")}
                  onMouseEnter={() => setCursor("", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className={`px-5 py-2.5 font-mono-label text-[11px] uppercase tracking-[0.18em] transition-colors ${
                    journeyTab === "work"
                      ? "bg-[#FF4D1C] text-[#060606] font-medium"
                      : "text-[#8C8A84] hover:text-[#F4F1EA]"
                  }`}
                >
                  Experience ({content.experience.length})
                </button>
                <button
                  type="button"
                  onClick={() => setJourneyTab("education")}
                  onMouseEnter={() => setCursor("", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className={`px-5 py-2.5 font-mono-label text-[11px] uppercase tracking-[0.18em] transition-colors ${
                    journeyTab === "education"
                      ? "bg-[#FF4D1C] text-[#060606] font-medium"
                      : "text-[#8C8A84] hover:text-[#F4F1EA]"
                  }`}
                >
                  Education ({content.education.length + content.certifications.length})
                </button>
              </div>
            </div>

            <div id="journey-timeline" className="relative pl-7 md:pl-12">
              {/* Background vertical track */}
              <div
                className="absolute bottom-0 left-[5px] top-0 w-px bg-[#F4F1EA]/12 md:left-[7px]"
                aria-hidden="true"
              />
              {/* Animated vermilion progress line */}
              <div
                ref={journeyLineRef}
                className="absolute bottom-0 left-[5px] top-0 w-px origin-top bg-[#FF4D1C] md:left-[7px]"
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
                    className="space-y-12 md:space-y-16"
                  >
                    {content.experience.map((exp) => (
                      <article
                        key={exp.id}
                        className="relative grid gap-4 border-b border-[#F4F1EA]/10 pb-10 md:grid-cols-12 md:gap-8"
                      >
                        {/* Timeline node dot */}
                        <span
                          className="absolute -left-[27px] top-2 h-2.5 w-2.5 border border-[#FF4D1C] bg-[#060606] md:-left-[45px]"
                          aria-hidden="true"
                        />

                        <div className="md:col-span-3">
                          <p className="font-mono-label text-[11px] uppercase tracking-[0.18em] text-[#FF4D1C]">
                            {exp.year}
                          </p>
                          <p className="mt-1.5 font-mono-label text-[11px] uppercase tracking-[0.14em] text-[#8C8A84]">
                            {exp.organization}
                          </p>
                        </div>

                        <div className="md:col-span-9">
                          <h3 className="font-display text-2xl md:text-3xl font-medium text-[#F4F1EA]">
                            {exp.title}
                          </h3>
                          <p className="mt-3 text-sm md:text-base leading-relaxed text-[#C9C5BC] max-w-[68ch]">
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
                              className="group mt-5 inline-flex items-center gap-2 border border-[#F4F1EA]/20 px-4 py-2 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#F4F1EA] transition-colors hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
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
                    className="space-y-12"
                  >
                    {content.education.map((edu) => (
                      <article
                        key={edu.id}
                        className="relative grid gap-4 border-b border-[#F4F1EA]/10 pb-10 md:grid-cols-12 md:gap-8"
                      >
                        <span
                          className="absolute -left-[27px] top-2 h-2.5 w-2.5 border border-[#FF4D1C] bg-[#060606] md:-left-[45px]"
                          aria-hidden="true"
                        />
                        <div className="md:col-span-3">
                          <p className="font-mono-label text-[11px] uppercase tracking-[0.18em] text-[#FF4D1C]">
                            {edu.year}
                          </p>
                          {edu.honors && (
                            <p className="mt-1.5 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#8C8A84]">
                              {edu.honors}
                            </p>
                          )}
                        </div>
                        <div className="md:col-span-9">
                          <h3 className="font-display text-2xl md:text-3xl font-medium text-[#F4F1EA]">
                            {edu.degree}
                          </h3>
                          <p className="mt-1 font-editorial italic text-xl text-[#C9C5BC]">
                            {edu.institution}
                          </p>
                          <p className="mt-3 text-sm md:text-base leading-relaxed text-[#8C8A84] max-w-[68ch]">
                            {edu.summary}
                          </p>
                        </div>
                      </article>
                    ))}

                    {/* Certifications grid */}
                    {content.certifications.length > 0 && (
                      <div className="pt-4">
                        <p className="mb-6 font-mono-label text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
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
                              className="group flex flex-col justify-between border border-[#F4F1EA]/12 bg-[#0E0E0E] p-5 text-left transition-colors hover:border-[#FF4D1C]"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <Award className="h-4 w-4 text-[#FF4D1C] shrink-0 mt-0.5" />
                                <span className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#8C8A84]">
                                  {cert.year}
                                </span>
                              </div>
                              <div className="mt-5">
                                <h4 className="font-display text-lg leading-snug text-[#F4F1EA] group-hover:text-[#FF4D1C] transition-colors">
                                  {cert.name}
                                </h4>
                                <p className="mt-1 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#8C8A84]">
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
        </section>

        {/* ============================================================
            07. SERVICES — Interactive Editorial Index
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
            08. VISUAL ARCHIVE MARQUEE — Dual-Direction Motion Wall
        ============================================================ */}
        <section className="relative py-20 md:py-28 overflow-hidden">
          <div className="mx-auto max-w-[1480px] px-5 md:px-10 mb-8 flex items-center justify-between font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#8C8A84]">
            <span>Visual Archive / Live Index</span>
            <span className="text-[#FF4D1C]">{archiveItems.length} Selected Plates</span>
          </div>

          <ShowcaseMarquee
            items={archiveItems}
            onSelect={(item) =>
              setActiveFullImage({
                url: item.mediaUrl,
                alt: item.caption,
                title: item.caption,
                subtitle: item.category,
                mediaKind: item.mediaKind,
              })
            }
            setCursor={setCursor}
          />
        </section>

        {/* ============================================================
            09. CONTACT & MONUMENTAL FOOTER
        ============================================================ */}
        <section
          id="contact"
          className="relative px-5 pb-12 pt-24 md:px-10 md:pb-14 md:pt-36 border-t border-[#F4F1EA]/12 bg-[#060606]"
        >
          <div className="mx-auto max-w-[1480px]">
            <EditorialRule index="06" label="Contact / Start a Conversation" />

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
