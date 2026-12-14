"use client";

import Image, { type ImageProps } from "next/image";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import type { FeaturedWorkItem, PortfolioContent } from "@/types/portfolio";

interface PortfolioPageProps {
  content: PortfolioContent;
}

function MediaThumb({
  kind,
  url,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 75vw, 1200px",
  quality = 78,
  loading,
  priority = false,
}: {
  kind: "image" | "video";
  url?: string;
  alt: string;
  className?: string;
  sizes?: string;
  quality?: number;
  loading?: ImageProps["loading"];
  priority?: boolean;
}) {
  const [hasError, setHasError] = useState(false);

  if (!url || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-zinc-900/80 p-4 text-center text-xs text-brand-muted ${className ?? "h-48 w-full"}`}
      >
        <svg
          className="mb-1.5 h-6 w-6 text-brand-muted/60"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <span className="line-clamp-1">{alt || "Preview image"}</span>
      </div>
    );
  }

  if (kind === "video") {
    return (
      <video
        className={className}
        src={url}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onError={() => setHasError(true)}
      />
    );
  }

  const resolvedLoading = priority ? undefined : (loading ?? "lazy");

  return (
    <Image
      className={className}
      src={url}
      alt={alt || "Media thumbnail"}
      width={1400}
      height={900}
      sizes={sizes}
      quality={quality}
      loading={resolvedLoading}
      priority={priority}
      decoding="async"
      onError={() => setHasError(true)}
    />
  );
}

function NumberCard({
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
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!inView) {
      return;
    }

    let frame = 0;
    const frames = 42;
    const increment = value / frames;
    const timer = setInterval(() => {
      frame += 1;
      const next = Math.min(value, Math.round(increment * frame));
      setDisplayValue(next);
      if (frame >= frames) {
        clearInterval(timer);
      }
    }, 28);

    return () => clearInterval(timer);
  }, [inView, value]);

  return (
    <div
      ref={ref}
      className="rounded-3xl border border-brand-border bg-brand-bg-secondary/70 p-6 backdrop-blur-xl"
    >
      <p className="font-display font-numbers text-5xl text-brand-text md:text-6xl">
        {displayValue}
        {suffix ?? ""}
      </p>
      <p className="mt-2 text-sm uppercase tracking-[0.16em] text-brand-muted">{label}</p>
    </div>
  );
}

const PHILOSOPHY_PILLARS = [
  {
    index: "01",
    label: "Visual Systems",
    title: "Design that commands attention.",
    description:
      "Brand identity, high-impact posters, social campaigns, and UI systems crafted with typographic discipline and editorial balance.",
  },
  {
    index: "02",
    label: "Frontend Craft",
    title: "Code that feels effortless.",
    description:
      "Production-grade React, Next.js, and TypeScript interfaces engineered for speed, responsiveness, and pixel-accurate execution.",
  },
  {
    index: "03",
    label: "Motion & Feel",
    title: "Details people remember.",
    description:
      "Intentional GSAP and Framer Motion choreography that guides focus, rewards interaction, and elevates every scroll.",
  },
] as const;

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Discover",
    duration: "Week 1",
    description:
      "Align on brand voice, audience goals, references, and technical scope before a single pixel or line of code is written.",
  },
  {
    step: "02",
    title: "Design",
    duration: "Week 2–3",
    description:
      "Shape wireframes, typographic hierarchy, color systems, and interactive prototypes in Figma with rapid feedback loops.",
  },
  {
    step: "03",
    title: "Build",
    duration: "Week 4–5",
    description:
      "Translate every visual detail into clean, responsive Next.js & TypeScript code with fluid motion and optimized assets.",
  },
  {
    step: "04",
    title: "Launch & Elevate",
    duration: "Week 6",
    description:
      "Audit performance, SEO, and cross-device polish, then ship to production with ongoing creative and technical support.",
  },
] as const;

const FAQ_ITEMS = [
  {
    question: "What kind of projects do you take on?",
    answer:
      "I partner with founders, startups, and creative brands on end-to-end web experiences, interactive portfolios, landing pages, brand identity systems, and high-converting campaign creatives.",
  },
  {
    question: "Do you handle both design and development?",
    answer:
      "Yes. My strength is bridging graphic/UI design with modern frontend engineering (React, Next.js, TypeScript, Tailwind CSS, and GSAP)—so nothing gets lost in translation between concept and launch.",
  },
  {
    question: "How long does a typical website or brand project take?",
    answer:
      "Focused landing pages and campaign suites typically ship in 1–2 weeks. Full custom websites or multi-section brand experiences usually take 3–6 weeks from discovery to production launch.",
  },
  {
    question: "Can we collaborate on design-only or frontend-only work?",
    answer:
      "Absolutely. Whether you need a complete visual identity & Figma prototype, or a dedicated frontend developer to bring your existing designs to life with smooth motion, we can scope it to fit.",
  },
  {
    question: "How do we start a project together?",
    answer:
      "Send a short email or message on WhatsApp/LinkedIn with what you're building, your timeline, and any references you love. I'll reply within 24 hours with next steps.",
  },
] as const;

export function PortfolioPage({ content }: PortfolioPageProps) {
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingDone, setLoadingDone] = useState(false);
  const [mockupIndex, setMockupIndex] = useState(0);
  const [isMockupHovered, setIsMockupHovered] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeFaqIndex, setActiveFaqIndex] = useState<number | null>(0);
  const [activeServiceIndex, setActiveServiceIndex] = useState<number>(0);

  const [cursorActive, setCursorActive] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(false);
  const [activeExperienceId, setActiveExperienceId] = useState<string | null>(null);
  const [activeExperienceMediaIndex, setActiveExperienceMediaIndex] = useState(0);
  const [experienceCategoryFilter, setExperienceCategoryFilter] = useState<string>("All");
  const [activeFeaturedWork, setActiveFeaturedWork] = useState<FeaturedWorkItem | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [hasFinePointer, setHasFinePointer] = useState(false);
  const [experienceActiveTab, setExperienceActiveTab] = useState<"work" | "education">("work");
  const [activeCertificateId, setActiveCertificateId] = useState<string | null>(null);
  const [activeFullImage, setActiveFullImage] = useState<{
    url: string;
    alt: string;
    title: string;
    subtitle?: string;
    mediaKind?: "image" | "video";
  } | null>(null);

  const lenisRef = useRef<Lenis | null>(null);
  const heroRef = useRef<HTMLElement>(null);
  const experienceTimelineRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Mouse tracking
  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const ringX = useSpring(cursorX, { stiffness: 240, damping: 30 });
  const ringY = useSpring(cursorY, { stiffness: 240, damping: 30 });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 80, damping: 20, mass: 0.8 });
  const smoothY = useSpring(mouseY, { stiffness: 80, damping: 20, mass: 0.8 });
  const orbAX = useTransform(smoothX, [0, 1], [-35, 35]);
  const orbAY = useTransform(smoothY, [0, 1], [-20, 20]);
  const orbBX = useTransform(smoothX, [0, 1], [30, -25]);
  const orbBY = useTransform(smoothY, [0, 1], [15, -18]);

  // Subtle 3D tilt for showcase card
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 180, damping: 24 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 180, damping: 24 });

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current || !hasFinePointer || prefersReducedMotion) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    tiltX.set((y - 0.5) * -10);
    tiltY.set((x - 0.5) * 10);
  };

  const handleCardMouseLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const handlePrevMockup = () => {
    setMockupIndex((prev) =>
      prev > 0 ? prev - 1 : content.hero.mockupMedia.length - 1,
    );
  };

  const handleNextMockup = () => {
    setMockupIndex((prev) =>
      prev < content.hero.mockupMedia.length - 1 ? prev + 1 : 0,
    );
  };

  const handleCopyEmail = () => {
    if (!content.contact.email) return;
    void navigator.clipboard.writeText(content.contact.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2400);
  };


  const { scrollYProgress: experienceScrollYProgress } = useScroll({
    target: experienceTimelineRef,
    offset: ["start 85%", "end 20%"],
  });
  const experienceGlowTop = useTransform(
    experienceScrollYProgress,
    [0, 1],
    ["0%", "92%"],
  );
  const experienceGlowOpacity = useTransform(
    experienceScrollYProgress,
    [0, 0.08, 0.92, 1],
    [0.75, 1, 1, 0.45],
  );

  const enableInteractiveMotion = hasFinePointer && !prefersReducedMotion;

  const activeExperience = useMemo(
    () => content.experience.find((item) => item.id === activeExperienceId) ?? null,
    [content.experience, activeExperienceId],
  );

  const parsedExperienceGallery = useMemo(() => {
    if (!activeExperience?.gallery) return [];
    return activeExperience.gallery.map((item) => {
      let category = (item.category || "").trim();
      let caption = item.caption.trim();

      // If no explicit category was set, auto-parse "Category | Title" pattern from caption
      if (!category && caption.includes("|")) {
        const parts = caption.split("|");
        category = parts[0].trim();
        caption = parts.slice(1).join("|").trim() || parts[0].trim();
      }

      return {
        ...item,
        resolvedCategory: category,
        displayCaption: caption,
      };
    });
  }, [activeExperience]);

  const experienceCategories = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of parsedExperienceGallery) {
      if (item.resolvedCategory) {
        map.set(item.resolvedCategory, (map.get(item.resolvedCategory) || 0) + 1);
      }
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [parsedExperienceGallery]);

  const filteredExperienceGallery = useMemo(() => {
    if (experienceCategoryFilter === "All") {
      return parsedExperienceGallery;
    }
    return parsedExperienceGallery.filter(
      (item) => item.resolvedCategory.toLowerCase() === experienceCategoryFilter.toLowerCase(),
    );
  }, [parsedExperienceGallery, experienceCategoryFilter]);

  const activeExperienceMedia =
    filteredExperienceGallery[activeExperienceMediaIndex] ?? filteredExperienceGallery[0];

  const activeCertificate = useMemo(
    () => content.certifications?.find((item) => item.id === activeCertificateId) ?? null,
    [content.certifications, activeCertificateId],
  );

  const isAnyModalOpen = Boolean(
    activeExperience ||
    activeFeaturedWork ||
    activeCertificate ||
    activeFullImage,
  );

  // Freeze Lenis, lock body scroll, and listen to Escape key when any modal is open
  useEffect(() => {
    if (isAnyModalOpen) {
      lenisRef.current?.stop();
      document.body.style.overflow = "hidden";
    } else {
      lenisRef.current?.start();
      document.body.style.overflow = "";
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isAnyModalOpen) {
        if (activeFullImage) {
          setActiveFullImage(null);
        } else {
          setActiveExperienceId(null);
          setActiveFeaturedWork(null);
          setActiveCertificateId(null);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      lenisRef.current?.start();
      document.body.style.overflow = "";
    };
  }, [isAnyModalOpen, activeFullImage]);

  function openExperienceGallery(experienceId: string) {
    setActiveExperienceId(experienceId);
    setActiveExperienceMediaIndex(0);
    setExperienceCategoryFilter("All");
  }

  function handleFeaturedWorkClick(work: FeaturedWorkItem) {
    if (work.caseStudyUrl && work.caseStudyUrl !== "#" && !work.caseStudyUrl.startsWith("#")) {
      window.open(work.caseStudyUrl, "_blank", "noopener,noreferrer");
      return;
    }
    setActiveFeaturedWork(work);
  }

  const bottomShowcaseItems = useMemo(() => {
    const fromExperience = content.experience.flatMap((item) =>
      item.gallery.map((galleryItem) => ({
        key: `${item.id}-${galleryItem.id}`,
        title: item.title,
        subtitle: galleryItem.caption,
        mediaKind: galleryItem.mediaKind,
        mediaUrl: galleryItem.mediaUrl,
      })),
    );

    // Curate top 8 highlight works to avoid rendering 200+ images in an infinite marquee loop
    const items = fromExperience.length > 0
      ? fromExperience.slice(0, 8)
      : content.featuredWorks.map((work) => ({
          key: work.id,
          title: work.title,
          subtitle: work.subtitle,
          mediaKind: work.mediaKind,
          mediaUrl: work.mediaUrl,
        }));

    return items;
  }, [content.experience, content.featuredWorks]);

  // Seamless 2x repetition (16 items total) for butter-smooth 60fps infinite marquee
  const marqueeItems = useMemo(() => {
    if (bottomShowcaseItems.length === 0) return [];
    return [...bottomShowcaseItems, ...bottomShowcaseItems];
  }, [bottomShowcaseItems]);

  const scrollToAnchor = useCallback((href: string) => {
    if (!href.startsWith("#")) {
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target as HTMLElement, { offset: -50, duration: 1.1 });
      } else {
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, []);

  const handleNavClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (href.startsWith("#")) {
        event.preventDefault();
        setMobileNavOpen(false);
        setTimeout(() => {
          scrollToAnchor(href);
        }, 80);
      }
    },
    [scrollToAnchor],
  );

  // Viewport detection
  useEffect(() => {
    const updateViewportState = () => {
      setHasFinePointer(window.matchMedia("(pointer:fine)").matches);
    };

    updateViewportState();
    window.addEventListener("resize", updateViewportState);
    return () => window.removeEventListener("resize", updateViewportState);
  }, []);

  // Studio live clock (India time)
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        }),
      );
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Loading screen progression
  useEffect(() => {
    let progress = 0;
    const timer = setInterval(() => {
      progress = Math.min(100, progress + Math.max(4, 15 - Math.floor(progress / 9)));
      setLoadingProgress(progress);
      if (progress >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          setLoadingDone(true);
        }, 360);
      }
    }, 70);

    return () => clearInterval(timer);
  }, []);

  // Manage body overflow during loading screen
  useEffect(() => {
    if (!loadingDone) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [loadingDone]);

  // Smooth carousel auto-cycle
  useEffect(() => {
    if (prefersReducedMotion || content.hero.mockupMedia.length <= 1 || isMockupHovered) {
      return;
    }

    const timer = setInterval(() => {
      setMockupIndex((prev) => (prev + 1) % content.hero.mockupMedia.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [content.hero.mockupMedia.length, prefersReducedMotion, isMockupHovered]);

  // Preload hero mockup images
  useEffect(() => {
    content.hero.mockupMedia.forEach((item) => {
      if (item.mediaKind !== "image" || !item.mediaUrl) {
        return;
      }

      const img = new window.Image();
      img.decoding = "async";
      img.fetchPriority = item.id === content.hero.mockupMedia[0]?.id ? "high" : "auto";
      img.src = item.mediaUrl;
      void img.decode?.().catch(() => undefined);
    });
  }, [content.hero.mockupMedia]);

  // Lenis & GSAP ScrollTrigger Integration
  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Prevent mobile address-bar resize triggers from creating jank/stutter
    ScrollTrigger.config({
      ignoreMobileResize: true,
      autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
    });

    const lenis = new Lenis({
      duration: 1.0,
      smoothWheel: true,
      syncTouch: false, // Keep native 120Hz/60Hz touch momentum on mobile screens
      gestureOrientation: "vertical",
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const blocks = gsap.utils.toArray<HTMLElement>(".reveal-up");
      blocks.forEach((block) => {
        gsap.fromTo(
          block,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: block,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          },
        );
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, [prefersReducedMotion]);

  // Custom cursor tracking
  useEffect(() => {
    if (!hasFinePointer || prefersReducedMotion) {
      return;
    }

    const onMouseMove = (event: MouseEvent) => {
      if (!cursorVisible) {
        setCursorVisible(true);
      }
      cursorX.set(event.clientX);
      cursorY.set(event.clientY);
      mouseX.set(event.clientX / window.innerWidth);
      mouseY.set(event.clientY / window.innerHeight);

      const target = event.target as HTMLElement | null;
      if (target) {
        const interactive = Boolean(target.closest("a,button,[data-cursor='interactive'],input,textarea"));
        setCursorActive((prev) => (prev !== interactive ? interactive : prev));
      }
    };

    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, [cursorX, cursorY, mouseX, mouseY, hasFinePointer, prefersReducedMotion, cursorVisible]);

  // Modal keyboard & scroll lock handling (Experience)
  useEffect(() => {
    if (!activeExperience || filteredExperienceGallery.length === 0) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveExperienceId(null);
      } else if (event.key === "ArrowLeft") {
        setActiveExperienceMediaIndex((prev) =>
          prev > 0 ? prev - 1 : filteredExperienceGallery.length - 1,
        );
      } else if (event.key === "ArrowRight") {
        setActiveExperienceMediaIndex((prev) =>
          prev < filteredExperienceGallery.length - 1 ? prev + 1 : 0,
        );
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenisRef.current?.stop();
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      lenisRef.current?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeExperience, filteredExperienceGallery.length]);

  // Modal keyboard & scroll lock handling (Featured Work)
  useEffect(() => {
    if (!activeFeaturedWork) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveFeaturedWork(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenisRef.current?.stop();
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      lenisRef.current?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeFeaturedWork]);

  // Modal keyboard & scroll lock handling (Certificate)
  useEffect(() => {
    if (!activeCertificateId) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveCertificateId(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenisRef.current?.stop();
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      lenisRef.current?.start();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [activeCertificateId]);

  // Mobile nav overflow lock
  useEffect(() => {
    if (!mobileNavOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onResize = () => {
      if (window.innerWidth >= 768) {
        setMobileNavOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
      }
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileNavOpen]);

  const activeMockup =
    content.hero.mockupMedia[mockupIndex] ?? content.hero.mockupMedia[0];
  const loadingFilledBlocks = Math.floor(loadingProgress / 10);

  return (
    <div className="relative overflow-x-clip bg-brand-bg text-brand-text">
      {/* Custom interactive cursor */}
      {cursorVisible && hasFinePointer && !prefersReducedMotion ? (
        <>
          <motion.div
            className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-2 w-2 rounded-full bg-brand-accent md:block"
            style={{ x: cursorX, y: cursorY, translateX: "-50%", translateY: "-50%" }}
          />
          <motion.div
            className="pointer-events-none fixed left-0 top-0 z-[69] hidden h-9 w-9 rounded-full border border-brand-accent/65 md:block"
            style={{
              x: ringX,
              y: ringY,
              translateX: "-50%",
              translateY: "-50%",
              scale: cursorActive ? 1.45 : 1,
            }}
          />
        </>
      ) : null}

      {/* Loading Screen */}
      {!loadingDone ? (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: loadingProgress >= 100 ? 0 : 1 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#110C17]"
        >
          <p className="font-display text-4xl tracking-[0.08em]">{content.loading.displayName}</p>
          <p className="mt-2 text-sm tracking-[0.18em] text-brand-muted">{content.loading.statusText}</p>
          <div className="mt-8 flex gap-1.5">
            {Array.from({ length: 10 }).map((_, index) => (
              <span
                key={`loading-${index}`}
                className={`h-4 w-5 border border-brand-border transition-colors duration-150 ${
                  index < loadingFilledBlocks ? "bg-brand-accent shadow-[0_0_14px_rgba(144,86,162,0.85)]" : "bg-transparent"
                }`}
              />
            ))}
          </div>
        </motion.div>
      ) : null}

      {/* Experience Gallery Modal */}
      {activeExperience ? (
        <div
          role="dialog"
          aria-modal="true"
          data-lenis-prevent
          className="fixed inset-0 z-[95] overflow-y-auto overscroll-contain bg-black/85 p-3 sm:p-6 py-6 sm:py-10 backdrop-blur-md"
          onClick={() => setActiveExperienceId(null)}
        >
          <div className="flex min-h-full items-center justify-center">
            <div
              className="w-full max-w-5xl rounded-2xl sm:rounded-3xl border border-brand-border bg-brand-bg-secondary p-4 sm:p-6 md:p-8 shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-numbers text-xs uppercase tracking-[0.18em] text-brand-accent">
                    {activeExperience.year}
                  </p>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                    {activeExperience.title}
                  </h3>
                  <p className="mt-1 text-sm text-brand-muted">{activeExperience.organization}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveExperienceId(null)}
                  className="rounded-full border border-brand-border px-4 py-2 text-xs uppercase tracking-[0.14em] text-brand-text transition hover:border-brand-accent/70 hover:text-brand-accent"
                >
                  Close
                </button>
              </div>

              <p className="mt-4 max-w-[70ch] text-sm leading-7 text-brand-muted">
                {activeExperience.summary}
              </p>

              {/* Category / Section Tabs */}
              {experienceCategories.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-brand-border/40 pb-3">
                  <div className="flex items-center gap-1.5 text-xs text-brand-muted/70 font-mono mr-1">
                    <svg className="w-3.5 h-3.5 text-[#FF77B8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                    </svg>
                    <span>SECTIONS:</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setExperienceCategoryFilter("All");
                      setActiveExperienceMediaIndex(0);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                      experienceCategoryFilter === "All"
                        ? "bg-[#FF77B8] text-black font-semibold shadow-[0_0_12px_rgba(255,119,184,0.35)]"
                        : "border border-white/10 bg-white/5 text-brand-muted hover:border-white/20 hover:text-white"
                    }`}
                  >
                    All Works
                    <span
                      className={`ml-1.5 text-[10px] ${
                        experienceCategoryFilter === "All" ? "text-black/80 font-bold" : "text-brand-muted/60"
                      }`}
                    >
                      {parsedExperienceGallery.length}
                    </span>
                  </button>
                  {experienceCategories.map((cat) => {
                    const isSelected = experienceCategoryFilter.toLowerCase() === cat.name.toLowerCase();
                    return (
                      <button
                        key={cat.name}
                        type="button"
                        onClick={() => {
                          setExperienceCategoryFilter(cat.name);
                          setActiveExperienceMediaIndex(0);
                        }}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                          isSelected
                            ? "bg-[#FF77B8] text-black font-semibold shadow-[0_0_12px_rgba(255,119,184,0.35)]"
                            : "border border-white/10 bg-white/5 text-brand-muted hover:border-white/20 hover:text-white"
                        }`}
                      >
                        {cat.name}
                        <span
                          className={`ml-1.5 text-[10px] ${
                            isSelected ? "text-black/80 font-bold" : "text-brand-muted/60"
                          }`}
                        >
                          {cat.count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_0.35fr]">
                <div className="relative overflow-hidden rounded-2xl border border-brand-border bg-black/60 flex flex-col justify-between">
                  {activeExperienceMedia ? (
                    <div className="relative min-h-[300px] sm:min-h-[460px] max-h-[65vh] w-full bg-black/85 flex items-center justify-center p-2 sm:p-4">
                      <MediaThumb
                        kind={activeExperienceMedia.mediaKind}
                        url={activeExperienceMedia.mediaUrl}
                        alt={activeExperienceMedia.displayCaption}
                        className="max-h-[290px] sm:max-h-[440px] w-full object-contain mx-auto"
                        sizes="(max-width: 1024px) 94vw, 64vw"
                        priority
                      />

                      {filteredExperienceGallery.length > 1 ? (
                        <>
                          <button
                            type="button"
                            aria-label="Previous gallery image"
                            onClick={() =>
                              setActiveExperienceMediaIndex((prev) =>
                                prev > 0 ? prev - 1 : filteredExperienceGallery.length - 1,
                              )
                            }
                            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-brand-border bg-black/80 p-2.5 sm:p-3 text-white backdrop-blur transition hover:border-[#FF77B8] hover:bg-[#FF77B8]/20 hover:text-[#FF77B8] shadow-lg"
                          >
                            {"<"}
                          </button>
                          <button
                            type="button"
                            aria-label="Next gallery image"
                            onClick={() =>
                              setActiveExperienceMediaIndex((prev) =>
                                prev < filteredExperienceGallery.length - 1 ? prev + 1 : 0,
                              )
                            }
                            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-brand-border bg-black/80 p-2.5 sm:p-3 text-white backdrop-blur transition hover:border-[#FF77B8] hover:bg-[#FF77B8]/20 hover:text-[#FF77B8] shadow-lg"
                          >
                            {">"}
                          </button>
                        </>
                      ) : null}
                    </div>
                  ) : (
                    <div className="flex h-[300px] sm:h-[420px] items-center justify-center p-6 text-sm text-brand-muted">
                      No preview media available.
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-brand-border/60 bg-black/60 px-4 py-3 text-sm text-brand-text/90">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                      {activeExperienceMedia?.resolvedCategory ? (
                        <span className="inline-flex items-center gap-1 rounded-md border border-[#FF77B8]/30 bg-[#FF77B8]/10 px-2 py-0.5 text-[11px] font-medium text-[#FF77B8]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FF77B8]" />
                          {activeExperienceMedia.resolvedCategory}
                        </span>
                      ) : null}
                      <span className="font-medium text-xs sm:text-sm text-white">
                        {activeExperienceMedia?.displayCaption || activeExperienceMedia?.caption}
                      </span>
                      {activeExperienceMedia?.mediaUrl ? (
                        <a
                          href={activeExperienceMedia.mediaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-[#FF77B8] hover:bg-[#FF77B8]/15 hover:underline"
                          title="Open original image in full resolution"
                        >
                          <span>Full View</span>
                          <span>↗</span>
                        </a>
                      ) : null}
                    </div>
                    {filteredExperienceGallery.length > 1 ? (
                      <span className="font-numbers text-xs text-brand-muted">
                        {activeExperienceMediaIndex + 1} / {filteredExperienceGallery.length}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div
                  data-lenis-prevent
                  className="max-h-[300px] lg:max-h-[460px] space-y-3 overflow-y-auto overscroll-contain pr-1"
                >
                  {filteredExperienceGallery.length > 0 ? (
                    filteredExperienceGallery.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveExperienceMediaIndex(index)}
                        className={`group relative w-full overflow-hidden rounded-xl border text-left transition ${
                          index === activeExperienceMediaIndex
                            ? "border-brand-accent shadow-[0_0_12px_rgba(42,250,223,0.3)] bg-white/5"
                            : "border-brand-border bg-black/40 hover:border-brand-accent/50"
                        }`}
                      >
                        <div className="relative">
                          <MediaThumb
                            kind={item.mediaKind}
                            url={item.mediaUrl}
                            alt={item.displayCaption}
                            className="h-20 sm:h-24 w-full object-cover"
                            sizes="(max-width: 1024px) 36vw, 220px"
                          />
                          {item.resolvedCategory ? (
                            <span className="absolute top-1.5 left-1.5 rounded bg-black/80 backdrop-blur-xs border border-white/15 px-1.5 py-0.5 text-[9px] font-medium text-[#FF77B8]">
                              {item.resolvedCategory}
                            </span>
                          ) : null}
                        </div>
                        <div className="p-2 sm:px-3 sm:py-2">
                          <p className="line-clamp-1 text-xs text-brand-muted group-hover:text-white transition">
                            {item.displayCaption}
                          </p>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="rounded-xl border border-brand-border bg-black/35 p-4 text-xs text-brand-muted">
                      No items found in this section.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Featured Works - Dedicated Case Study Modal */}
      {activeFeaturedWork ? (
        <div
          role="dialog"
          aria-modal="true"
          data-lenis-prevent
          className="fixed inset-0 z-[95] overflow-y-auto overscroll-contain bg-black/85 p-3 sm:p-6 py-6 sm:py-10 backdrop-blur-md"
          onClick={() => setActiveFeaturedWork(null)}
        >
          <div className="flex min-h-full items-center justify-center">
            <div
              className="w-full max-w-4xl rounded-2xl sm:rounded-3xl border border-brand-border bg-brand-bg-secondary p-4 sm:p-6 md:p-8 shadow-2xl"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-brand-accent">
                    {activeFeaturedWork.subtitle}
                  </p>
                  <h3 className="mt-1 font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white">
                    {activeFeaturedWork.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveFeaturedWork(null)}
                  className="rounded-full border border-brand-border px-4 py-2 text-xs uppercase tracking-[0.14em] text-brand-text transition hover:border-brand-accent/70 hover:text-brand-accent"
                >
                  Close
                </button>
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() =>
                  setActiveFullImage({
                    url: activeFeaturedWork.mediaUrl,
                    alt: activeFeaturedWork.title,
                    title: activeFeaturedWork.title,
                    subtitle: activeFeaturedWork.subtitle,
                    mediaKind: activeFeaturedWork.mediaKind,
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveFullImage({
                      url: activeFeaturedWork.mediaUrl,
                      alt: activeFeaturedWork.title,
                      title: activeFeaturedWork.title,
                      subtitle: activeFeaturedWork.subtitle,
                      mediaKind: activeFeaturedWork.mediaKind,
                    });
                  }
                }}
                data-cursor="interactive"
                aria-label={`Click to view full image of ${activeFeaturedWork.title}`}
                className="group/studyimg mt-5 sm:mt-6 cursor-zoom-in relative overflow-hidden rounded-2xl border border-brand-border bg-black/75 flex items-center justify-center p-2 sm:p-4 hover:border-[#FF77B8]/60 transition"
              >
                <MediaThumb
                  kind={activeFeaturedWork.mediaKind}
                  url={activeFeaturedWork.mediaUrl}
                  alt={activeFeaturedWork.title}
                  className="max-h-[340px] sm:max-h-[500px] w-full object-contain mx-auto transition-transform duration-500 group-hover/studyimg:scale-[1.02]"
                  sizes="(max-width: 1024px) 94vw, 896px"
                />
                <div className="pointer-events-none absolute bottom-3 right-3 opacity-0 group-hover/studyimg:opacity-100 transition-opacity rounded-full border border-white/20 bg-black/85 px-3 py-1 font-mono text-[10px] text-white backdrop-blur shadow-lg flex items-center gap-1.5">
                  <span className="text-[#FF77B8]">🔍</span> Click to Expand Full Screen
                </div>
              </div>

              <div className="mt-5 sm:mt-6 grid gap-4 rounded-2xl border border-brand-border bg-black/40 p-4 sm:p-5 text-xs sm:text-sm leading-6 sm:leading-7 text-brand-muted">
                <div>
                  <span className="font-semibold text-brand-text">The Challenge: </span>
                  {activeFeaturedWork.challenge}
                </div>
                <div>
                  <span className="font-semibold text-brand-text">Research & Strategy: </span>
                  {activeFeaturedWork.research}
                </div>
                <div>
                  <span className="font-semibold text-brand-text">Design Execution: </span>
                  {activeFeaturedWork.design}
                </div>
                <div>
                  <span className="font-semibold text-brand-text">Outcome & Impact: </span>
                  {activeFeaturedWork.result}
                </div>
              </div>

              <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-brand-border pt-4 sm:pt-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-brand-accent font-semibold">Tools Applied</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {activeFeaturedWork.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-brand-border bg-brand-bg px-3 py-1 text-xs text-brand-text"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                {activeFeaturedWork.caseStudyUrl && activeFeaturedWork.caseStudyUrl !== "#" ? (
                  <a
                    href={activeFeaturedWork.caseStudyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-accent px-5 py-2.5 text-xs font-semibold text-black transition hover:brightness-110"
                  >
                    Visit Project Link
                    <span>{"->"}</span>
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Certificate Lightbox Popup Modal */}
      <AnimatePresence>
        {activeCertificate ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Certificate: ${activeCertificate.name}`}
            data-lenis-prevent
            className="fixed inset-0 z-[96] overflow-y-auto overscroll-contain bg-black/90 p-3 sm:p-6 py-6 sm:py-10 backdrop-blur-md"
            onClick={() => setActiveCertificateId(null)}
          >
            <div className="flex min-h-full items-center justify-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 14 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="w-full max-w-4xl rounded-2xl sm:rounded-3xl border border-[#FF77B8]/30 bg-gradient-to-b from-[#1E0922] via-[#120516] to-[#0B0610] p-4 sm:p-7 shadow-[0_30px_90px_rgba(0,0,0,0.95)]"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Top Header Bar */}
                <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3 sm:pb-4">
                  <div className="pr-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#FF77B8]">
                        {activeCertificate.year}
                      </span>
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                        ✓ Verified Credential
                      </span>
                    </div>
                    <h3 className="mt-1 font-display text-xl sm:text-2xl md:text-3xl font-bold text-white leading-tight">
                      {activeCertificate.name}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm font-medium text-[#D8CCE0]">
                      Issued by <span className="text-white font-semibold">{activeCertificate.issuer}</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveCertificateId(null)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-300 transition hover:border-[#FF77B8] hover:bg-[#FF77B8]/10 hover:text-white"
                    aria-label="Close certificate popup"
                  >
                    ✕
                  </button>
                </div>

                {/* Certificate Image Display */}
                <div className="mt-4 sm:mt-5 overflow-hidden rounded-xl sm:rounded-2xl border border-white/10 bg-black/60 shadow-inner">
                  {activeCertificate.imageUrl ? (
                    <div className="relative aspect-[16/10] sm:aspect-[16/11] max-h-[48vh] sm:max-h-[62vh] w-full overflow-hidden bg-black flex items-center justify-center">
                      <MediaThumb
                        kind="image"
                        url={activeCertificate.imageUrl}
                        alt={`${activeCertificate.name} - ${activeCertificate.issuer}`}
                        className="h-full w-full object-contain"
                        sizes="(max-width: 768px) 100vw, 900px"
                        priority
                      />
                    </div>
                  ) : (
                    /* Fallback preview card if no image uploaded yet */
                    <div className="relative flex flex-col items-center justify-center p-6 sm:p-14 text-center">
                      <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl border border-[#FF77B8]/40 bg-[#FF77B8]/10 text-2xl shadow-[0_0_30px_rgba(255,119,184,0.3)]">
                        🎓
                      </div>
                      <h4 className="mt-4 font-display text-xl sm:text-2xl font-bold text-white">
                        {activeCertificate.name}
                      </h4>
                      <p className="mt-2 text-xs sm:text-sm text-[#D8CCE0]">
                        {activeCertificate.issuer} · {activeCertificate.year}
                      </p>
                      <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-1 font-mono text-[11px] sm:text-xs text-emerald-400">
                        <span>✓ Official Credential Record</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="mt-4 sm:mt-5 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 pt-3 border-t border-white/10">
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    {activeCertificate.imageUrl ? (
                      <a
                        href={activeCertificate.imageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 sm:py-2 font-mono text-xs text-white transition hover:border-[#FF77B8] hover:bg-white/10 text-center"
                      >
                        <span>Open Full Size</span>
                        <span>↗</span>
                      </a>
                    ) : null}
                    {activeCertificate.credentialUrl ? (
                      <a
                        href={activeCertificate.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-full border border-[#FF77B8]/40 bg-[#FF77B8]/10 px-4 py-2.5 sm:py-2 font-mono text-xs font-semibold text-[#FF77B8] transition hover:bg-[#FF77B8]/20 text-center"
                      >
                        <span>Verify Online</span>
                        <span>↗</span>
                      </a>
                    ) : null}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveCertificateId(null)}
                    className="w-full sm:w-auto rounded-full border border-white/20 bg-white/10 px-5 py-2.5 sm:py-2 font-mono text-xs font-semibold text-white transition hover:bg-white/20 text-center"
                  >
                    Close Window
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Full-Screen Image Lightbox Modal */}
      <AnimatePresence>
        {activeFullImage ? (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Full image: ${activeFullImage.title}`}
            data-lenis-prevent
            className="fixed inset-0 z-[100] flex flex-col justify-between overflow-y-auto overscroll-contain bg-black/95 p-3 sm:p-6 backdrop-blur-xl"
            onClick={() => setActiveFullImage(null)}
          >
            {/* Top Bar with Title, Subtitle, Full Size link, and Close Button */}
            <div
              className="relative z-10 flex items-center justify-between gap-4 border-b border-white/10 pb-3 sm:pb-4 max-w-7xl mx-auto w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="min-w-0 pr-3">
                {activeFullImage.subtitle && (
                  <p className="font-mono text-[10px] sm:text-xs uppercase tracking-widest text-[#FF77B8] font-bold">
                    {activeFullImage.subtitle}
                  </p>
                )}
                <h3 className="font-display text-lg sm:text-2xl font-bold text-white truncate">
                  {activeFullImage.title}
                </h3>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                <a
                  href={activeFullImage.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2 font-mono text-xs text-white transition hover:border-[#FF77B8] hover:bg-white/10"
                  aria-label="Open original image in new tab"
                >
                  <span>Open Full Size</span>
                  <span>↗</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActiveFullImage(null)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-[#FF77B8] hover:bg-[#FF77B8]/20 hover:text-[#FF77B8] shadow-lg active:scale-95"
                  aria-label="Close image popup"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Central Stage: Full Uncropped Image */}
            <div
              className="relative my-auto flex items-center justify-center w-full max-w-7xl mx-auto py-3 sm:py-5"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="relative max-h-[75vh] sm:max-h-[82vh] w-full flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#0B0610]/80 shadow-[0_30px_90px_rgba(0,0,0,0.95)] p-2 sm:p-4"
              >
                <MediaThumb
                  kind={activeFullImage.mediaKind || "image"}
                  url={activeFullImage.url}
                  alt={activeFullImage.alt || activeFullImage.title}
                  className="max-h-[72vh] sm:max-h-[78vh] w-auto max-w-full object-contain mx-auto rounded-xl"
                  sizes="(max-width: 1280px) 100vw, 1920px"
                  quality={95}
                  priority
                />
              </motion.div>
            </div>

            {/* Bottom Bar: Quick close helper & mobile action */}
            <div
              className="relative z-10 flex items-center justify-between text-xs text-[#D8CCE0]/70 border-t border-white/10 pt-3 max-w-7xl mx-auto w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="font-mono text-[11px]">
                Click outside or press <kbd className="rounded border border-white/20 bg-white/10 px-1 py-0.5 text-[10px] text-white">ESC</kbd> to close
              </span>
              <a
                href={activeFullImage.url}
                target="_blank"
                rel="noopener noreferrer"
                className="sm:hidden inline-flex items-center gap-1 font-mono text-[11px] text-[#FF77B8]"
              >
                <span>Full Size ↗</span>
              </a>
            </div>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Editorial architectural background: Deep Purple & Black Combo */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[#0B0610]" />
        {/* Deep purple atmospheric wash for top region */}
        <div className="absolute inset-x-0 top-0 h-[100vh] bg-gradient-to-b from-[#380E35]/90 via-[#20081E]/80 to-transparent" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_85%_65%_at_50%_-15%,rgba(65,18,62,0.7),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_90%_100%,rgba(49,18,46,0.6),transparent_70%)]" />
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,119,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,119,184,0.05) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(ellipse at 50% 35%, black 45%, transparent 80%)",
          }}
        />
        <motion.div
          className="absolute left-[8%] top-[15%] h-80 w-80 rounded-full bg-[#380E35]/70 blur-[130px]"
          style={{ x: orbAX, y: orbAY }}
        />
        <motion.div
          className="absolute right-[10%] top-[25%] h-96 w-96 rounded-full bg-[#250823]/90 blur-[140px]"
          style={{ x: orbBX, y: orbBY }}
        />
      </div>

      {/* Floating navigation header */}
      <header className="fixed left-1/2 top-5 z-50 w-[min(900px,92vw)] -translate-x-1/2">
        <div className="relative rounded-full border border-white/10 bg-[#140718]/90 px-5 py-2.5 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.7)]">
          <div className="flex items-center justify-between gap-4">
            <a
              href="#hero"
              onClick={(e) => handleNavClick(e, "#hero")}
              className="text-left transition hover:opacity-85"
            >
              <p className="font-display text-sm font-semibold tracking-wide text-white">
                {content.brand.shortName || content.brand.name || "BuiltBy.sh"}
              </p>
            </a>

            <div className="hidden items-center gap-6 md:flex">
              <nav className="flex items-center gap-6">
                {content.navigation.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className="text-xs font-medium text-[#D8CCE0] transition hover:text-[#FF77B8]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <a
                href={content.brand.navCtaHref || "#contact"}
                onClick={(e) => handleNavClick(e, content.brand.navCtaHref || "#contact")}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#FF77B8]/30 bg-[#FF77B8]/10 px-3.5 py-1 text-xs font-semibold text-[#FF77B8] transition hover:bg-[#FF77B8] hover:text-[#0A050E]"
              >
                <span>{content.brand.navCtaLabel || "Say Hello"}</span>
                <span>↗</span>
              </a>
            </div>

            <button
              type="button"
              aria-label={mobileNavOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileNavOpen}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#FF77B8]/30 bg-[#250823]/60 text-white transition hover:border-[#FF77B8] md:hidden"
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              <span className="relative block h-3 w-4">
                <span
                  className={`absolute left-0 top-0 block h-[1.5px] w-4 rounded-full bg-white transition-transform duration-300 ${
                    mobileNavOpen ? "translate-y-[5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`absolute left-0 top-[5px] block h-[1.5px] w-4 rounded-full bg-white transition-opacity duration-300 ${
                    mobileNavOpen ? "opacity-0" : "opacity-100"
                  }`}
                />
                <span
                  className={`absolute left-0 top-[10px] block h-[1.5px] w-4 rounded-full bg-white transition-transform duration-300 ${
                    mobileNavOpen ? "-translate-y-[5px] -rotate-45" : ""
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile nav drawer */}
      <AnimatePresence>
        {mobileNavOpen ? (
          <div className="fixed inset-0 z-[58] md:hidden">
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setMobileNavOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            <motion.nav
              initial={{ opacity: 0, y: -16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.97 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-4 top-20 rounded-3xl border border-[#9056A2]/30 bg-[#1C1326] p-5 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#FF77B8] font-semibold font-mono">
                  Navigation
                </p>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-xs text-zinc-400"
                >
                  ✕
                </button>
              </div>

              <div className="grid gap-1.5">
                {content.navigation.map((item) => (
                  <a
                    key={`mobile-${item.href}`}
                    href={item.href}
                    className="rounded-xl px-4 py-3 font-display text-lg text-white transition hover:bg-white/5 hover:text-[#FF77B8]"
                    onClick={(e) => handleNavClick(e, item.href)}
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </motion.nav>
          </div>
        ) : null}
      </AnimatePresence>

      <main className="w-full px-4 pb-20 pt-32 sm:pt-36 md:pt-40 lg:pt-44 md:px-8 lg:px-12 max-w-7xl mx-auto">
        {/* HERO SECTION - ASYMMETRIC 68/32 EDITORIAL BENTO STAGE */}
        <section
          id="hero"
          ref={heroRef}
          className="relative pt-2 pb-10 sm:pb-14"
        >
          <div className="grid gap-5 lg:grid-cols-[1.85fr_1fr] lg:items-stretch">
            {/* LEFT PANEL (65%): Deep Plum & Orchid Poster Stage */}
            <div className="relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-[#FF77B8]/25 bg-[radial-gradient(110%_90%_at_20%_10%,rgba(255,119,184,0.22),transparent_55%),radial-gradient(90%_80%_at_85%_85%,rgba(144,86,162,0.32),transparent_60%),linear-gradient(160deg,#250A24_0%,#140718_55%,#0B0610_100%)] p-6 sm:p-8 md:p-10 shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
              {/* Subtle architectural grid overlay */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.14]"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,119,184,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,119,184,0.14) 1px, transparent 1px)",
                  backgroundSize: "56px 56px",
                }}
              />

              {/* Top Bar inside Poster Stage */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 backdrop-blur-md">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF77B8] text-[10px] font-bold text-[#0B0610]">
                    SH
                  </span>
                  <span className="font-display text-xs font-bold tracking-wide text-white">
                    {content.brand.shortName || "BuiltBy.sh"}
                  </span>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-black/45 px-3.5 py-1.5 backdrop-blur-md">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  <span className="font-mono text-[11px] font-medium text-white">
                    {content.hero.availabilityText || "Available for Select Projects"}
                  </span>
                </div>
              </div>

              {/* Centerpiece: Giant Poster Display Name + Overlapping Portrait */}
              <div className="relative z-10 my-8 sm:my-10 flex flex-col items-center lg:items-start">
                <div className="flex items-center gap-3 font-mono text-[11px] text-[#FF77B8]/80 mb-2">
                  <span>&lt;h1&gt;</span>
                  <span className="h-px w-10 bg-[#FF77B8]/40" />
                  <span className="uppercase tracking-[0.2em] text-[#D8CCE0]">
                    {content.brand.name || "THE CREATIVE ENGINE"}
                  </span>
                </div>

                <div className="relative w-full">
                  <h1 className="font-display text-5xl xs:text-6xl sm:text-7xl md:text-8xl xl:text-[7.2rem] font-extrabold uppercase tracking-[0.12em] text-white leading-[0.95] drop-shadow-2xl select-none">
                    {content.hero.displayName || "SHARUKH"}
                  </h1>
                  <span className="mt-1 inline-block font-mono text-[11px] text-[#FF77B8]/80">
                    &lt;/h1&gt;
                  </span>
                </div>

                {/* Overlapping Portrait + Role Card */}
                <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-end gap-5 w-full">
                  <div className="group relative h-[210px] w-[175px] sm:h-[235px] sm:w-[195px] shrink-0 overflow-hidden rounded-2xl border border-[#FF77B8]/40 bg-[#0B0610] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
                    <div className="relative h-full w-full overflow-hidden rounded-xl">
                      <MediaThumb
                        kind="image"
                        url={content.hero.portraitUrl || content.about.imageUrl}
                        alt={`${content.hero.displayName} - ${content.hero.rolePrimary}`}
                        className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                        priority
                        loading="eager"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0B0610] to-transparent" />
                    </div>
                  </div>

                  <div className="space-y-3 pb-1">
                    <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF77B8] font-semibold">
                      {content.hero.rolePrimary} &amp; {content.hero.roleSecondary}
                    </p>
                    <p className="max-w-[34ch] font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                      {content.hero.headline ||
                        "Designing products that shape experiences. Engineering code that connects."}
                    </p>
                    <p className="font-mono text-xs text-[#D8CCE0]/80">
                      {content.hero.locationText || "India · Worldwide"} · {content.hero.roleMorph || "Creative Problem Solver"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Bar: CTAs + Trust Metrics */}
              <div className="relative z-10 flex flex-col gap-5 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={content.hero.primaryCtaHref || "#featured-works"}
                    onClick={(e) => handleNavClick(e, content.hero.primaryCtaHref || "#featured-works")}
                    data-cursor="interactive"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#0B0610] shadow-xl transition-all duration-300 hover:bg-[#FF77B8] hover:scale-[1.02]"
                  >
                    <span>{content.hero.primaryCtaLabel || "See My Work"}</span>
                    <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
                  </a>
                  <a
                    href={content.hero.secondaryCtaHref || "#contact"}
                    onClick={(e) => handleNavClick(e, content.hero.secondaryCtaHref || "#contact")}
                    data-cursor="interactive"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md transition hover:border-[#FF77B8] hover:text-[#FF77B8]"
                  >
                    <span>Get in touch</span>
                    <span className="text-[#FF77B8]">↗</span>
                  </a>
                </div>

                {/* Compact Metrics Strip */}
                <div className="flex flex-wrap items-center gap-4 sm:gap-5">
                  {(content.numbers && content.numbers.length > 0 ? content.numbers.slice(0, 3) : [
                    { id: "def-1", value: 1, suffix: "+", label: "Years" },
                    { id: "def-2", value: 100, suffix: "+", label: "Designs" },
                    { id: "def-3", value: 20, suffix: "+", label: "Projects" },
                  ]).map((metric, idx) => (
                    <div key={metric.id || idx} className="flex items-baseline gap-1.5">
                      <span className={`font-display text-lg font-bold ${idx === 1 ? "text-[#FF77B8]" : "text-white"}`}>
                        {metric.value}{metric.suffix}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#D8CCE0]/75">
                        {metric.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT PANEL (35%): Velvet Plum Studio Utility & Live Archive Sidebar */}
            <aside className="flex flex-col justify-between gap-5 rounded-[2rem] border border-white/15 bg-[#140718]/90 p-6 sm:p-7 backdrop-blur-2xl shadow-[0_25px_70px_rgba(0,0,0,0.55)]">
              {/* Top Quick Bio + Spec Bullets */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#FF77B8] font-bold">
                    Studio Brief
                  </span>
                  <span className="font-mono text-[10px] text-[#D8CCE0]/70">
                    {currentTime || "IST"}
                  </span>
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[#D8CCE0]">
                  {content.hero.story ||
                    "From concept to creation. I combine intentional graphic design with modern frontend engineering (React, Next.js, TypeScript) to craft digital products that blend form, function, and emotion."}
                </p>

                <ul className="space-y-2 border-y border-white/10 py-3.5 font-mono text-[11px] uppercase tracking-wider text-white/90">
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF77B8]" />
                    <span>Design-to-code execution</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF77B8]" />
                    <span>Clean, responsive Next.js</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF77B8]" />
                    <span>Brand systems &amp; GSAP motion</span>
                  </li>
                </ul>
              </div>

              {/* Live Auto-Cycling Studio Archive Card */}
              <div
                onMouseEnter={() => setIsMockupHovered(true)}
                onMouseLeave={() => setIsMockupHovered(false)}
                className="group relative overflow-hidden rounded-2xl border border-white/15 bg-[#0B0610] p-2.5"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setActiveFullImage({
                      url: activeMockup.mediaUrl,
                      alt: activeMockup.caption,
                      title: activeMockup.caption,
                      subtitle: activeMockup.category || "Studio Archive",
                      mediaKind: activeMockup.mediaKind,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveFullImage({
                        url: activeMockup.mediaUrl,
                        alt: activeMockup.caption,
                        title: activeMockup.caption,
                        subtitle: activeMockup.category || "Studio Archive",
                        mediaKind: activeMockup.mediaKind,
                      });
                    }
                  }}
                  data-cursor="interactive"
                  className="relative h-[180px] sm:h-[200px] w-full cursor-zoom-in overflow-hidden rounded-xl bg-black"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeMockup.id || mockupIndex}
                      initial={{ opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45 }}
                      className="relative h-full w-full"
                    >
                      <Image
                        src={activeMockup.mediaUrl || content.about.posterImageUrl || "/uploads/1781775293542-artboard-1-300x.png"}
                        alt={activeMockup.caption || "Studio Archive"}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 1024px) 90vw, 400px"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    </motion.div>
                  </AnimatePresence>

                  {/* Dots */}
                  {content.hero.mockupMedia.length > 1 && (
                    <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1 rounded-full bg-black/65 px-2 py-1 backdrop-blur-md">
                      {content.hero.mockupMedia.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          aria-label={`Slide ${idx + 1}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setMockupIndex(idx);
                          }}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === mockupIndex ? "w-3.5 bg-[#FF77B8]" : "w-1.5 bg-white/40"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] uppercase tracking-widest text-[#FF77B8] font-bold">
                      {activeMockup.category || "Studio Archive"}
                    </p>
                    <p className="truncate text-xs font-semibold text-white">
                      {activeMockup.caption}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={handlePrevMockup}
                      aria-label="Previous archive"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-xs text-white hover:border-[#FF77B8] hover:text-[#FF77B8]"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={handleNextMockup}
                      aria-label="Next archive"
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-xs text-white hover:border-[#FF77B8] hover:text-[#FF77B8]"
                    >
                      ›
                    </button>
                  </div>
                </div>
              </div>

              {/* Bottom Utility Bar: One-click Copy Email */}
              <button
                type="button"
                onClick={handleCopyEmail}
                data-cursor="interactive"
                className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-left transition hover:border-[#FF77B8]/60 hover:bg-[#FF77B8]/10"
              >
                <div className="min-w-0 pr-2">
                  <span className="block font-mono text-[9px] uppercase tracking-widest text-[#FF77B8]">
                    Direct Email
                  </span>
                  <span className="block truncate font-mono text-xs text-white">
                    {copiedEmail ? "Copied to clipboard!" : content.contact.email || "studio.graphndo@gmail.com"}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 font-mono text-[10px] text-white">
                  {copiedEmail ? "✓" : "Copy"}
                </span>
              </button>
            </aside>
          </div>
        </section>

        {/* 01 // PHILOSOPHY STRIP - EDITORIAL POSITIONING */}
        <section
          aria-label="Design & Engineering Philosophy"
          className="reveal-up mt-12 border-y border-white/10 py-10 sm:py-14"
        >
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-[#FF77B8] font-semibold">
                01 // The Creative Engine
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white tracking-tight">
                A digital product is your brand&apos;s first impression.{" "}
                <span className="text-[#D8CCE0] font-normal">I make sure it lands.</span>
              </h2>
            </div>
            <p className="font-mono text-xs text-[#D8CCE0]/75 shrink-0">
              Design Systems × Frontend Engineering
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3 md:gap-0 md:divide-x md:divide-white/10">
            {PHILOSOPHY_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="group md:px-7 md:first:pl-0 md:last:pr-0 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold tracking-widest text-[#FF77B8]">
                    {pillar.index}
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#D8CCE0]/70">
                    {pillar.label}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-xl sm:text-2xl font-bold text-white group-hover:text-[#FF77B8] transition-colors">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#D8CCE0]/85">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ABOUT SECTION - THE STORY: VISUAL HERITAGE TO CODE CRAFT */}
        <section
          id="about"
          className="reveal-up mt-24 grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]"
        >
          {/* Visual Showcase Card: Sharukh's Graphndo Studio Artboard & Carousel */}
          <div
            ref={cardRef}
            onMouseMove={handleCardMouseMove}
            onMouseLeave={() => {
              handleCardMouseLeave();
              setIsMockupHovered(false);
            }}
            onMouseEnter={() => setIsMockupHovered(true)}
            className="group relative mx-auto w-full max-w-[480px] overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-[#220926]/80 to-[#120516]/90 p-3 sm:p-4 shadow-2xl backdrop-blur-xl"
          >
            <div className="relative h-[380px] sm:h-[460px] w-full overflow-hidden rounded-2xl bg-[#0B0610]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMockup.id || mockupIndex}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={activeMockup.mediaUrl || content.about.posterImageUrl || "/uploads/1781775293542-artboard-1-300x.png"}
                    alt={activeMockup.caption || content.about.posterTag || "Visual Archive"}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 94vw, 480px"
                    priority={mockupIndex === 0}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#110C17] via-transparent to-transparent opacity-60" />
                </motion.div>
              </AnimatePresence>

              {/* Prev / Next controls on hover */}
              {content.hero.mockupMedia.length > 1 && (
                <div className="pointer-events-none absolute inset-x-2.5 top-1/2 -translate-y-1/2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10">
                  <button
                    type="button"
                    aria-label="Previous showcase work"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrevMockup();
                    }}
                    className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white backdrop-blur transition hover:border-[#FF77B8] hover:bg-[#FF77B8]/20 hover:text-[#FF77B8] shadow-lg active:scale-95"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    aria-label="Next showcase work"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNextMockup();
                    }}
                    className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/75 text-white backdrop-blur transition hover:border-[#FF77B8] hover:bg-[#FF77B8]/20 hover:text-[#FF77B8] shadow-lg active:scale-95"
                  >
                    ›
                  </button>
                </div>
              )}

              {/* Progress Indicator Dots inside image */}
              {content.hero.mockupMedia.length > 1 && (
                <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 backdrop-blur-md">
                  {content.hero.mockupMedia.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`Jump to slide ${idx + 1}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setMockupIndex(idx);
                      }}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === mockupIndex
                          ? "w-4 bg-[#FF77B8]"
                          : "w-1.5 bg-white/40 hover:bg-white/80"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between px-2 pt-1 text-xs">
              <div className="flex flex-col pr-2 min-w-0">
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#FF77B8] font-semibold truncate">
                  {activeMockup.category || content.about.posterTag || "Visual Archive"}
                </span>
                <span className="font-display text-xs text-white font-medium truncate mt-0.5">
                  {activeMockup.caption || content.about.posterCredit || "Studio Project"}
                </span>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-[#D8CCE0]/80">
                {String(mockupIndex + 1).padStart(2, "0")} / {String(content.hero.mockupMedia.length).padStart(2, "0")}
              </span>
            </div>
          </div>

          {/* Editorial Narrative */}
          <div className="rounded-3xl border border-white/10 bg-[#16081A]/70 p-7 sm:p-9 backdrop-blur-xl shadow-xl">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#FF77B8] font-semibold">
              {content.about.title || "The Evolution / From Visual Craft to Living Code"}
            </p>
            <h2 className="mt-3 font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight">
              {content.about.heading}
            </h2>
            <div className="mt-5 space-y-4 text-sm sm:text-base leading-relaxed text-[#D8CCE0]">
              <p>{content.about.description}</p>
              {content.about.storyParagraphTwo ? (
                <p>{content.about.storyParagraphTwo}</p>
              ) : (
                <p>
                  To bring those designs to life, I expanded into modern frontend engineering. Today, I build responsive, production-ready web applications using React, Next.js, TypeScript, and fluid GSAP motion—delivering products where aesthetic finesse and technical performance work seamlessly together.
                </p>
              )}
            </div>

            {/* 3 Pillars */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-white/10 pt-6">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#FF77B8] font-bold">
                  {content.about.pillarOneTitle || "01 / Visual Heritage"}
                </span>
                <p className="mt-1 text-xs font-semibold text-white">
                  {content.about.pillarOneDesc || "Brand & Typography"}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#FF77B8] font-bold">
                  {content.about.pillarTwoTitle || "02 / Technical Craft"}
                </span>
                <p className="mt-1 text-xs font-semibold text-white">
                  {content.about.pillarTwoDesc || "Next.js & TypeScript"}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#FF77B8] font-bold">
                  {content.about.pillarThreeTitle || "03 / Fluid Motion"}
                </span>
                <p className="mt-1 text-xs font-semibold text-white">
                  {content.about.pillarThreeDesc || "GSAP & Interaction"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* EXPERIENCE & EDUCATION SECTION */}
        <section id="experience" className="mt-24 space-y-8">
          <div className="reveal-up flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-white/10 pb-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF77B8] font-semibold">
                Trajectory &amp; Foundation
              </p>
              <h2 className="mt-1 font-display text-4xl md:text-5xl font-bold text-white">
                Experience &amp; Education
              </h2>
            </div>

            {/* Segmented Switcher */}
            <div className="flex w-full sm:w-auto rounded-2xl sm:rounded-full border border-white/15 bg-[#140718]/90 p-1 backdrop-blur-xl shadow-lg">
              <button
                type="button"
                onClick={() => setExperienceActiveTab("work")}
                className={`flex-1 sm:flex-initial text-center rounded-xl sm:rounded-full px-3.5 sm:px-5 py-2.5 sm:py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                  experienceActiveTab === "work"
                    ? "bg-[#FF77B8] text-[#0B0610] shadow-md"
                    : "text-[#D8CCE0] hover:text-white"
                }`}
              >
                <span>Work Experience ({content.experience.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setExperienceActiveTab("education")}
                className={`flex-1 sm:flex-initial text-center rounded-xl sm:rounded-full px-3.5 sm:px-5 py-2.5 sm:py-2 text-[11px] sm:text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                  experienceActiveTab === "education"
                    ? "bg-[#FF77B8] text-[#0B0610] shadow-md"
                    : "text-[#D8CCE0] hover:text-white"
                }`}
              >
                <span className="sm:hidden">Education ({(content.education?.length ?? 0) + (content.certifications?.length ?? 0)})</span>
                <span className="hidden sm:inline">Education &amp; Credentials ({(content.education?.length ?? 0) + (content.certifications?.length ?? 0)})</span>
              </button>
            </div>
          </div>

          {/* TAB 1: WORK EXPERIENCE */}
          {experienceActiveTab === "work" ? (
            <div ref={experienceTimelineRef} className="relative pl-6 sm:pl-8 md:pl-10">
              <div className="pointer-events-none absolute bottom-8 left-0 top-8">
                <div className="absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-brand-border to-transparent" />
                <motion.div
                  className="absolute left-0 -translate-x-[1px] w-[3px] rounded-full bg-gradient-to-b from-transparent via-brand-accent to-transparent blur-[0.4px]"
                  style={{
                    top: experienceGlowTop,
                    opacity: experienceGlowOpacity,
                    height: "6.5rem",
                    boxShadow: "0 0 24px rgba(144,86,162,0.92)",
                    maskImage:
                      "linear-gradient(to bottom, transparent 0%, black 20%, black 80%, transparent 100%)",
                  }}
                />
              </div>

              <div className="space-y-4">
                {content.experience.map((item, index) => (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, x: -35 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.55, delay: index * 0.06 }}
                    className="relative rounded-2xl border border-brand-border bg-brand-bg-secondary/70 p-4 sm:p-5 md:p-6 backdrop-blur-xl shadow-lg transition-all duration-300 hover:border-[#FF77B8]/40"
                  >
                    <motion.span
                      className="absolute -left-[1.85rem] sm:-left-[2.35rem] md:-left-[2.85rem] top-8 h-3 w-3 rounded-full bg-brand-accent"
                      animate={{
                        opacity: 0.28,
                        scale: 0.72,
                        boxShadow: "0 0 8px rgba(144,86,162,0.4)",
                      }}
                      whileInView={{
                        opacity: 1,
                        scale: 1,
                        boxShadow: "0 0 22px rgba(144,86,162,0.95)",
                      }}
                      viewport={{ amount: 0.7 }}
                      transition={{
                        duration: 0.28,
                        ease: "easeOut",
                        delay: index * 0.1,
                      }}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#FF77B8] font-bold">
                        {item.year}
                      </p>
                      <span className="font-mono text-[10px] text-zinc-400">
                        {item.organization}
                      </span>
                    </div>

                    <h3 className="mt-1 font-display text-2xl font-bold text-white">{item.title}</h3>
                    <p className="mt-1 text-sm text-[#FF77B8]/80 font-medium">{item.organization}</p>
                    <p className="mt-3 max-w-[70ch] text-sm leading-relaxed text-[#D8CCE0]">{item.summary}</p>

                    {item.gallery && item.gallery.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => openExperienceGallery(item.id)}
                        data-cursor="interactive"
                        className="mt-4 inline-flex items-center gap-2 rounded-full border border-brand-border bg-black/40 px-4 py-2 text-xs uppercase tracking-[0.14em] text-white transition hover:border-[#FF77B8] hover:text-[#FF77B8] hover:bg-[#FF77B8]/10"
                      >
                        <span>Show Work ({item.gallery.length})</span>
                        <span>→</span>
                      </button>
                    ) : null}
                  </motion.article>
                ))}
              </div>
            </div>
          ) : (
            /* TAB 2: EDUCATION & CREDENTIALS */
            <div className="space-y-10">
              {/* Academic Programs Timeline */}
              <div className="grid gap-4 sm:grid-cols-2">
                {(content.education && content.education.length > 0
                  ? content.education
                  : [
                      {
                        id: "edu-1",
                        year: "2025 – 2027",
                        degree: "Master of Science in Computer Science (M.Sc.)",
                        institution: "United College of Arts and Science, Tamil Nadu",
                        summary: "Advanced computer science, software architecture, algorithm design, and distributed systems.",
                        honors: "Postgraduate Degree · Advanced CS",
                      },
                      {
                        id: "edu-2",
                        year: "2022 – 2025",
                        degree: "Bachelor of Science in Computer Science (B.Sc.)",
                        institution: "Nilgiri College of Arts and Science, Tamil Nadu",
                        summary: "Rigorous academic foundation in software development, data structures, and web technologies. Awarded Media Supporter Award.",
                        honors: "Media Supporter Award Winner",
                      },
                      {
                        id: "edu-3",
                        year: "2024 – Present",
                        degree: "Advanced Frontend Development Program (CCBP 4.0)",
                        institution: "NxtWave CCBP 4.0 Academy",
                        summary: "Comprehensive training in React.js, Next.js, JavaScript, Responsive Web Design, Git, and REST APIs.",
                        honors: "Official NxtWave Hall of Fame Member",
                      },
                      {
                        id: "edu-4",
                        year: "2023 – 2024",
                        degree: "Professional Graphic Design Training",
                        institution: "Artisto Picasso E-Learning Pvt. Ltd.",
                        summary: "Certified training in Adobe Photoshop, Illustrator, Adobe XD, layout hierarchy, and brand systems.",
                        honors: "Certified Graphic Designer (2023)",
                      },
                      {
                        id: "edu-5",
                        year: "2020 – 2022",
                        degree: "Higher Secondary Certificate (Class XII)",
                        institution: "GTMO Matric Higher Secondary School, Gudalur",
                        summary: "Tamil Nadu State Board secondary education with focus on foundational computer science and mathematics.",
                        honors: "Tamil Nadu State Board",
                      },
                    ]
                ).map((edu, idx) => (
                  <motion.div
                    key={edu.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.05 }}
                    className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#16081A]/70 p-5 sm:p-6 backdrop-blur-xl shadow-lg transition-all duration-300 hover:border-[#FF77B8]/40 hover:bg-[#1E0922]/80"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#FF77B8]">
                          {edu.year}
                        </span>
                        {edu.honors ? (
                          <span className="inline-flex rounded-full border border-[#FF77B8]/30 bg-[#FF77B8]/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#FF77B8]">
                            {edu.honors}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="mt-2 font-display text-xl font-bold text-white group-hover:text-[#FF77B8] transition-colors">
                        {edu.degree}
                      </h3>
                      <p className="mt-1 text-xs sm:text-sm font-medium text-[#D8CCE0]">
                        {edu.institution}
                      </p>
                      <p className="mt-3 text-xs sm:text-sm leading-relaxed text-zinc-400">
                        {edu.summary}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Verified Certifications & Accolades Grid */}
              <div className="rounded-2xl sm:rounded-3xl border border-white/10 bg-[#120516]/80 p-4 sm:p-6 md:p-8 backdrop-blur-xl shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                      Certifications &amp; Accolades
                    </h3>
                    <p className="text-xs text-[#D8CCE0] mt-0.5">
                      Verified professional credentials, workshops, and recognition
                    </p>
                  </div>
                  <span className="font-mono text-xs text-[#FF77B8]">
                    {content.certifications?.length ?? 5} Verified Credentials
                  </span>
                </div>

                <div className="mt-5 sm:mt-6 grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                  {(content.certifications && content.certifications.length > 0
                    ? content.certifications
                    : [
                        {
                          id: "cert-1",
                          name: "Certified Graphic Designer",
                          issuer: "Artisto Picasso E-Learning Pvt. Ltd.",
                          year: "2023",
                          imageUrl: "https://images.unsplash.com/photo-1589330694653-dad6bc0140ad?auto=format&fit=crop&w=1600&q=80",
                        },
                        {
                          id: "cert-2",
                          name: "Web Development Internship Certificate",
                          issuer: "Skypark IT Tech, Coimbatore",
                          year: "2024",
                          imageUrl: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?auto=format&fit=crop&w=1600&q=80",
                        },
                        {
                          id: "cert-3",
                          name: "Frontend Development Program (CCBP 4.0)",
                          issuer: "NxtWave CCBP 4.0 Academy",
                          year: "2024",
                          imageUrl: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=1600&q=80",
                        },
                        {
                          id: "cert-4",
                          name: "AWS Mega Workshop on Cloud Applications",
                          issuer: "NxtWave CCBP 4.0 Academy",
                          year: "2024",
                          imageUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1600&q=80",
                        },
                        {
                          id: "cert-5",
                          name: "XPM 4.0 Fundamentals",
                          issuer: "NxtWave CCBP 4.0 Academy",
                          year: "2024",
                          imageUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1600&q=80",
                        },
                      ]
                  ).map((cert, index) => (
                    <div
                      key={cert.id || index}
                      role="button"
                      tabIndex={0}
                      onClick={() => setActiveCertificateId(cert.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveCertificateId(cert.id);
                        }
                      }}
                      data-cursor="interactive"
                      className="group relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#16081A]/70 p-4 sm:p-5 backdrop-blur-xl text-left cursor-pointer transition-all duration-300 hover:border-[#FF77B8]/60 hover:bg-[#200A25]/90 hover:shadow-[0_0_24px_rgba(255,119,184,0.18)] hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#FF77B8]/50"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#FF77B8] font-bold">
                            {cert.year}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-400">
                            <span>✓</span> Certified
                          </span>
                        </div>

                        <h4 className="mt-2.5 text-sm sm:text-base font-bold text-white group-hover:text-[#FF77B8] transition-colors leading-snug">
                          {cert.name}
                        </h4>
                        <p className="mt-1 text-xs text-[#D8CCE0]">{cert.issuer}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                        <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#FF77B8] group-hover:underline">
                          <span>View Certificate</span>
                          <span className="transition-transform duration-300 group-hover:translate-x-0.5">↗</span>
                        </span>

                        {cert.credentialUrl ? (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="font-mono text-[10px] text-zinc-400 hover:text-white hover:underline"
                            title="Verify credential online"
                          >
                            Verify Link ↗
                          </a>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* FEATURED WORKS SECTION */}
        <section id="featured-works" className="mt-24 space-y-10">
          <div className="reveal-up flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-white/10 pb-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF77B8] font-semibold">
                02 // Selected Works
              </p>
              <h2 className="mt-1 font-display text-4xl md:text-5xl font-bold text-white">
                Featured Works{" "}
                <span className="font-mono text-lg sm:text-xl font-normal text-[#FF77B8]/80 align-super">
                  ({String(content.featuredWorks.length).padStart(2, "0")})
                </span>
              </h2>
            </div>
            <p className="max-w-[44ch] text-sm leading-relaxed text-[#D8CCE0]">
              Click any visual to inspect full-screen, or open the case study for strategy and execution details.
            </p>
          </div>

          <div className="space-y-10">
            {content.featuredWorks.map((work, workIndex) => (
              <article
                key={work.id}
                className="reveal-up group grid gap-5 rounded-[2rem] border border-white/10 bg-[#140718]/75 p-4 md:gap-7 md:p-6 lg:grid-cols-[1.22fr_0.78fr] shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-colors duration-300 hover:border-[#FF77B8]/35"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setActiveFullImage({
                      url: work.mediaUrl,
                      alt: work.title,
                      title: work.title,
                      subtitle: work.subtitle,
                      mediaKind: work.mediaKind,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveFullImage({
                        url: work.mediaUrl,
                        alt: work.title,
                        title: work.title,
                        subtitle: work.subtitle,
                        mediaKind: work.mediaKind,
                      });
                    }
                  }}
                  data-cursor="interactive"
                  aria-label={`Click to view full image of ${work.title}`}
                  className="group/img relative cursor-zoom-in overflow-hidden rounded-[1.45rem] border border-white/10 bg-[#0B0610] focus:outline-none focus:ring-2 focus:ring-[#FF77B8]"
                >
                  <div className="absolute left-3.5 top-3.5 z-10 rounded-full border border-white/15 bg-black/70 px-3 py-1 font-mono text-[10px] font-bold tracking-widest text-[#FF77B8] backdrop-blur-md">
                    {String(workIndex + 1).padStart(2, "0")}
                  </div>
                  <MediaThumb
                    kind={work.mediaKind}
                    url={work.mediaUrl}
                    alt={work.title}
                    className="h-[290px] w-full object-cover transition duration-700 group-hover/img:scale-105 sm:h-[380px] md:h-[440px] lg:h-full lg:min-h-[460px]"
                    sizes="(max-width: 768px) 94vw, (max-width: 1280px) 80vw, 58vw"
                    quality={82}
                    priority={workIndex === 0}
                    loading={workIndex === 0 ? undefined : "lazy"}
                  />
                  <div className="absolute inset-0 bg-black/45 opacity-0 backdrop-blur-[2px] transition duration-300 group-hover/img:opacity-100 flex items-center justify-center p-4">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/80 px-4 py-2 font-mono text-xs font-semibold text-white shadow-2xl backdrop-blur-md transition-transform duration-300 group-hover/img:scale-105">
                      <svg className="h-4 w-4 text-[#FF77B8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v6m3-3H7" />
                      </svg>
                      <span>Click to View Full Image</span>
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-[1.45rem] border border-white/10 bg-[#0B0610]/70 p-6 sm:p-7">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF77B8] font-semibold">
                      {work.subtitle}
                    </p>
                    <h3 className="mt-2 font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-tight">
                      {work.title}
                    </h3>

                    <div className="mt-5 grid gap-3.5 border-t border-white/10 pt-5 text-sm leading-relaxed text-[#D8CCE0]">
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#FF77B8] block mb-0.5">
                          Challenge
                        </span>
                        <p className="line-clamp-3">{work.challenge}</p>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#FF77B8] block mb-0.5">
                          Design &amp; Execution
                        </span>
                        <p className="line-clamp-3">{work.design}</p>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-400 block mb-0.5">
                          Impact
                        </span>
                        <p className="line-clamp-2 text-white/90">{work.result}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <div className="flex flex-wrap gap-1.5">
                      {work.tools.map((tool) => (
                        <span
                          key={tool}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#D8CCE0]"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setActiveFullImage({
                            url: work.mediaUrl,
                            alt: work.title,
                            title: work.title,
                            subtitle: work.subtitle,
                            mediaKind: work.mediaKind,
                          })
                        }
                        data-cursor="interactive"
                        className="font-mono text-xs text-[#D8CCE0] hover:text-[#FF77B8] transition"
                      >
                        Expand Visual ↗
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFeaturedWorkClick(work)}
                        data-cursor="interactive"
                        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-[#0B0610] transition hover:bg-[#FF77B8] hover:scale-[1.02]"
                      >
                        <span>View Case Study</span>
                        <span>→</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* SERVICES SECTION - INTERACTIVE SPLIT CAPABILITIES + LIVE PREVIEW */}
        <section id="services" className="mt-24">
          <div className="reveal-up flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-white/10 pb-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF77B8] font-semibold">
                03 // Capabilities
              </p>
              <h2 className="mt-1 font-display text-4xl md:text-5xl font-bold text-white">
                What I Do Best
              </h2>
            </div>
            <p className="max-w-[50ch] text-sm leading-relaxed text-[#D8CCE0]">
              From visual systems to responsive frontends, select any discipline to explore how I deliver.
            </p>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            {/* Left: Numbered Interactive List */}
            <div className="divide-y divide-white/10 border-y border-white/10">
              {content.services.map((service, index) => {
                const isActive = activeServiceIndex === index;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onMouseEnter={() => setActiveServiceIndex(index)}
                    onClick={() => setActiveServiceIndex(index)}
                    data-cursor="interactive"
                    className={`group flex w-full items-center justify-between gap-4 py-6 sm:py-7 px-3 sm:px-5 text-left transition-all duration-300 ${
                      isActive ? "bg-white/[0.04]" : "hover:bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span
                        className={`font-mono text-xs font-bold tracking-widest transition-colors ${
                          isActive ? "text-[#FF77B8]" : "text-[#D8CCE0]/60 group-hover:text-[#FF77B8]"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3
                        className={`font-display text-2xl sm:text-3xl font-bold transition-colors ${
                          isActive ? "text-white" : "text-white/75 group-hover:text-white"
                        }`}
                      >
                        {service.title}
                      </h3>
                    </div>
                    <span
                      className={`font-mono text-sm transition-all duration-300 ${
                        isActive
                          ? "text-[#FF77B8] translate-x-0 opacity-100"
                          : "text-white/40 -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                      }`}
                    >
                      →
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right: Live Framed Service Preview Card */}
            {content.services[activeServiceIndex] && (
              <div className="reveal-up lg:sticky lg:top-28 rounded-[2rem] border border-[#FF77B8]/30 bg-[radial-gradient(120%_100%_at_100%_0%,rgba(255,119,184,0.16),transparent_60%),linear-gradient(180deg,#1A091E_0%,#0B0610_100%)] p-7 sm:p-9 shadow-[0_25px_70px_rgba(0,0,0,0.6)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={content.services[activeServiceIndex].id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-6"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-4">
                      <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF77B8] font-bold">
                        Service {String(activeServiceIndex + 1).padStart(2, "0")} /{" "}
                        {String(content.services.length).padStart(2, "0")}
                      </span>
                      <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] text-[#D8CCE0]">
                        BuiltBy.sh Studio
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
                        {content.services[activeServiceIndex].title}
                      </h3>
                      <p className="mt-4 text-base leading-relaxed text-[#D8CCE0]">
                        {content.services[activeServiceIndex].description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                      <span className="font-mono text-xs text-[#D8CCE0]/75">
                        Custom scoped · Direct collaboration
                      </span>
                      <a
                        href="#contact"
                        onClick={(e) => handleNavClick(e, "#contact")}
                        data-cursor="interactive"
                        className="inline-flex items-center gap-2 rounded-full bg-[#FF77B8] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0610] transition hover:brightness-110"
                      >
                        <span>Start a Project</span>
                        <span>→</span>
                      </a>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>
        </section>

        {/* PROCESS SECTION - 4-STEP STUDIO WORKFLOW */}
        <section id="process" className="mt-24">
          <div className="reveal-up flex flex-col gap-3 md:flex-row md:items-end md:justify-between border-b border-white/10 pb-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF77B8] font-semibold">
                04 // Process
              </p>
              <h2 className="mt-1 font-display text-4xl md:text-5xl font-bold text-white">
                Concept to Launch
              </h2>
            </div>
            <p className="max-w-[48ch] text-sm leading-relaxed text-[#D8CCE0]">
              A transparent, milestone-driven workflow so every project ships on time with zero guesswork.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="reveal-up group relative flex flex-col justify-between rounded-3xl border border-white/10 bg-[#140718]/75 p-6 backdrop-blur-xl transition-all duration-300 hover:border-[#FF77B8]/50 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold tracking-widest text-[#FF77B8]">
                      STEP {item.step}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-[#D8CCE0]">
                      {item.duration}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold text-white group-hover:text-[#FF77B8] transition-colors">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#D8CCE0]/85">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 h-[2px] w-10 rounded-full bg-[#FF77B8]/40 transition-all duration-300 group-hover:w-full group-hover:bg-[#FF77B8]" />
              </div>
            ))}
          </div>
        </section>

        {/* TOOLBOX SECTION */}
        <section
          id="toolbox"
          className="mt-24 rounded-[2rem] border border-brand-border bg-[radial-gradient(100%_120%_at_100%_0%,rgba(144,86,162,0.2),transparent_55%),linear-gradient(180deg,rgba(28,19,38,0.86),rgba(17,12,23,0.95))] p-6 md:p-8"
        >
          <div className="reveal-up flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-brand-accent">Stack & Software</p>
              <h2 className="mt-2 font-display text-4xl md:text-5xl">Toolbox</h2>
            </div>
            <p className="max-w-[52ch] text-sm leading-7 text-brand-muted">
              A practical mix of design, development, and next-step tools that power full
              creative-to-code execution.
            </p>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            <div className="reveal-up rounded-3xl border border-brand-border bg-black/45 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-brand-accent">Design</p>
              <div className="mt-4 h-px bg-gradient-to-r from-brand-accent/70 to-transparent" />
              <div className="mt-4 flex flex-wrap gap-2">
                {content.toolbox.design.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-brand-accent/30 bg-brand-bg-secondary/80 px-3 py-1 text-xs text-brand-text"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="reveal-up rounded-3xl border border-brand-border bg-black/45 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-brand-accent">Development</p>
              <div className="mt-4 h-px bg-gradient-to-r from-brand-accent/70 to-transparent" />
              <div className="mt-4 flex flex-wrap gap-2">
                {content.toolbox.development.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-brand-accent/30 bg-brand-bg-secondary/80 px-3 py-1 text-xs text-brand-text"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="reveal-up rounded-3xl border border-brand-border bg-black/45 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              <p className="text-xs uppercase tracking-[0.2em] text-brand-accent">Learning</p>
              <div className="mt-4 h-px bg-gradient-to-r from-brand-accent/70 to-transparent" />
              <div className="mt-4 flex flex-wrap gap-2">
                {content.toolbox.learning.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-brand-accent/30 bg-brand-bg-secondary/80 px-3 py-1 text-xs text-brand-text"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* WHY WORK WITH ME */}
        <section className="mt-24 rounded-[2rem] border border-brand-border bg-[radial-gradient(120%_120%_at_50%_0%,rgba(144,86,162,0.18),transparent_56%),linear-gradient(180deg,rgba(28,19,38,0.88),rgba(17,12,23,0.95))] p-6 md:p-8">
          <div className="reveal-up flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-brand-accent">Core Values</p>
              <h2 className="mt-2 font-display text-4xl md:text-5xl">Why Work With Me</h2>
            </div>
            <p className="max-w-[52ch] text-sm leading-7 text-brand-muted">
              Creative thinking, detail-level precision, and performance-first execution on every
              deliverable.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {content.whyWorkWithMe.map((item) => (
              <motion.article
                key={item.id}
                whileHover={enableInteractiveMotion ? { y: -6 } : undefined}
                transition={enableInteractiveMotion ? { duration: 0.2 } : undefined}
                className="reveal-up rounded-3xl border border-brand-border bg-black/45 p-6 shadow-[0_14px_40px_rgba(0,0,0,0.35)]"
              >
                <h3 className="font-display text-[1.9rem] leading-tight">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-brand-text/78">{item.description}</p>
              </motion.article>
            ))}
          </div>
        </section>

        {/* NUMBERS SECTION */}
        <section className="mt-24">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {content.numbers.map((stat) => (
              <NumberCard
                key={stat.id}
                value={stat.value}
                suffix={stat.suffix}
                label={stat.label}
              />
            ))}
          </div>
        </section>

        {/* FAQ SECTION - QUESTIONS, ANSWERED */}
        <section id="faq" className="mt-24">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div className="reveal-up lg:sticky lg:top-28">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF77B8] font-semibold">
                05 // Clarity First
              </p>
              <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold text-white leading-tight">
                Questions, answered.
              </h2>
              <p className="mt-4 max-w-[38ch] text-sm sm:text-base leading-relaxed text-[#D8CCE0]">
                Everything you might want to know about working together, timelines, and deliverables.
              </p>
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {FAQ_ITEMS.map((faq, idx) => {
                const isOpen = activeFaqIndex === idx;
                return (
                  <div key={faq.question} className="py-5 sm:py-6">
                    <button
                      type="button"
                      onClick={() => setActiveFaqIndex(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      data-cursor="interactive"
                      className="flex w-full items-center justify-between gap-4 text-left group"
                    >
                      <span className="font-display text-lg sm:text-xl font-semibold text-white group-hover:text-[#FF77B8] transition-colors">
                        {faq.question}
                      </span>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-sm font-mono transition-all duration-300 ${
                          isOpen
                            ? "border-[#FF77B8] bg-[#FF77B8] text-[#0B0610] rotate-45"
                            : "border-white/15 bg-white/5 text-white group-hover:border-[#FF77B8]/60"
                        }`}
                      >
                        +
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <p className="pt-3.5 pr-8 text-sm sm:text-base leading-relaxed text-[#D8CCE0]/85">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* QUICK SHOWCASE INFINITE MARQUEE */}
        <section className="mt-24 space-y-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-white/10 pb-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF77B8] font-semibold">
                06 // Visual Stream
              </p>
              <h2 className="mt-1 font-display text-3xl md:text-4xl font-bold text-white">Quick Showcase</h2>
            </div>
            <p className="text-sm text-[#D8CCE0]">Click any snapshot to view full-screen</p>
          </div>
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#140718]/65 py-5 [contain:paint]">
            <motion.div
              className="flex w-max gap-4 px-4 md:px-6 will-change-transform"
              style={{ transform: "translateZ(0)" }}
              animate={prefersReducedMotion ? { x: "0%" } : { x: ["0%", "-50%"] }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 32, repeat: Infinity, ease: "linear" }
              }
            >
              {marqueeItems.map((item, index) => (
                <article
                  key={`${item.key}-${index}`}
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    setActiveFullImage({
                      url: item.mediaUrl,
                      alt: item.title,
                      title: item.title,
                      subtitle: item.subtitle,
                      mediaKind: item.mediaKind,
                    })
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setActiveFullImage({
                        url: item.mediaUrl,
                        alt: item.title,
                        title: item.title,
                        subtitle: item.subtitle,
                        mediaKind: item.mediaKind,
                      });
                    }
                  }}
                  data-cursor="interactive"
                  className="group w-[260px] shrink-0 cursor-zoom-in overflow-hidden rounded-2xl border border-white/10 bg-black/45 md:w-[320px] transition hover:border-[#FF77B8]/50"
                >
                  <MediaThumb
                    kind={item.mediaKind}
                    url={item.mediaUrl}
                    alt={item.title}
                    className="h-44 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 260px, 320px"
                    quality={70}
                  />
                  <div className="space-y-1 p-3.5">
                    <h3 className="line-clamp-1 text-sm font-semibold text-white group-hover:text-[#FF77B8] transition-colors">
                      {item.title}
                    </h3>
                    <p className="line-clamp-1 text-xs text-[#D8CCE0]/80">{item.subtitle}</p>
                  </div>
                </article>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CONTACT SECTION - CLOSING EDITORIAL INVITATION */}
        <section
          id="contact"
          className="reveal-up mt-24 rounded-[2rem] border border-[#FF77B8]/25 bg-[radial-gradient(120%_120%_at_0%_0%,rgba(255,119,184,0.14),transparent_55%),linear-gradient(180deg,rgba(26,9,30,0.9),rgba(11,6,16,0.98))] p-7 sm:p-10 md:p-12 backdrop-blur-xl shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF77B8] font-semibold">
              07 // Let&apos;s Build Together
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>{content.hero.availabilityText || "Available for Select Projects"}</span>
            </div>
          </div>

          <h2 className="mt-6 max-w-[18ch] font-display text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.08] text-white">
            {content.contact.title}
          </h2>
          <p className="mt-5 max-w-[60ch] text-base leading-relaxed text-[#D8CCE0]">
            {content.contact.description}
          </p>

          <div className="mt-8 grid gap-3 text-sm md:grid-cols-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              data-cursor="interactive"
              className="group rounded-2xl border border-white/10 bg-[#0B0610]/80 px-5 py-4 text-left text-white transition hover:border-[#FF77B8]/60"
            >
              <span className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF77B8] mb-1.5">
                <span>Email (Click to Copy)</span>
                <span>{copiedEmail ? "✓ Copied" : "Copy ↗"}</span>
              </span>
              <span className="font-medium break-all">{content.contact.email}</span>
            </button>
            <a
              href={`tel:${content.contact.phone}`}
              data-cursor="interactive"
              className="rounded-2xl border border-white/10 bg-[#0B0610]/80 px-5 py-4 text-white transition hover:border-[#FF77B8]/60"
            >
              <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF77B8] mb-1.5">
                Phone
              </span>
              <span className="font-medium">{content.contact.phone}</span>
            </a>
            <div className="rounded-2xl border border-white/10 bg-[#0B0610]/80 px-5 py-4 text-white">
              <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF77B8] mb-1.5">
                Location
              </span>
              <span className="font-medium">{content.contact.location}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-t border-white/10 pt-6">
            <div className="flex flex-wrap gap-2.5">
              {content.contact.instagramUrl ? (
                <a
                  href={content.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="interactive"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.14em] text-white transition hover:border-[#FF77B8] hover:text-[#FF77B8]"
                >
                  <span className="font-semibold text-[#FF77B8]">IG</span>
                  Instagram
                </a>
              ) : null}
              {content.contact.linkedinUrl ? (
                <a
                  href={content.contact.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="interactive"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.14em] text-white transition hover:border-[#FF77B8] hover:text-[#FF77B8]"
                >
                  <span className="font-semibold text-[#FF77B8]">IN</span>
                  LinkedIn
                </a>
              ) : null}
              {content.contact.whatsappUrl ? (
                <a
                  href={content.contact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="interactive"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.14em] text-white transition hover:border-[#FF77B8] hover:text-[#FF77B8]"
                >
                  <span className="font-semibold text-[#FF77B8]">WA</span>
                  WhatsApp
                </a>
              ) : null}
              {content.contact.githubUrl ? (
                <a
                  href={content.contact.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="interactive"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.14em] text-white transition hover:border-[#FF77B8] hover:text-[#FF77B8]"
                >
                  <span className="font-semibold text-[#FF77B8]">GH</span>
                  GitHub
                </a>
              ) : null}
              {content.contact.behanceUrl ? (
                <a
                  href={content.contact.behanceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="interactive"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.14em] text-white transition hover:border-[#FF77B8] hover:text-[#FF77B8]"
                >
                  <span className="font-semibold text-[#FF77B8]">BE</span>
                  Behance
                </a>
              ) : null}
            </div>

            <a
              href={`mailto:${content.contact.email}`}
              data-cursor="interactive"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-accent px-7 py-3.5 text-sm font-bold text-[#0B0610] shadow-[0_0_30px_rgba(255,119,184,0.35)] transition hover:brightness-110 hover:scale-[1.02] shrink-0"
            >
              {content.contact.projectCtaLabel || "Start a Conversation"}
              <span>→</span>
            </a>
          </div>
        </section>
      </main>

      <footer className="mt-16 border-t border-white/10 px-4 py-10 md:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="font-display text-xl font-bold text-white">{content.footer.lineOne}</p>
            <p className="mt-1 text-sm text-[#D8CCE0]">{content.footer.lineTwo}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="font-mono uppercase tracking-[0.2em] text-[#FF77B8]">{content.footer.credit}</span>
            <span className="text-white/20">·</span>
            <span className="font-mono text-[#D8CCE0]/70">{currentTime || "IST"}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
