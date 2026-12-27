"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO } from "@/lib/motion-config";
import { ScrambleText } from "./text-effects";

interface NavigationProps {
  brandLabel: string;
  availabilityText: string;
  email: string;
  location: string;
  onNavigate: (href: string) => void;
  setCursor: (label: string, variant: "default" | "pointer" | "media") => void;
}

const NAV_LINKS = [
  { index: "01", label: "Work", href: "#selected-works" },
  { index: "02", label: "About", href: "#about" },
  { index: "03", label: "Capabilities", href: "#capabilities" },
  { index: "04", label: "Journey", href: "#journey" },
  { index: "05", label: "Services", href: "#services" },
  { index: "06", label: "Contact", href: "#contact" },
];

export function Navigation({
  brandLabel,
  availabilityText,
  email,
  location,
  onNavigate,
  setCursor,
}: NavigationProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState("#hero");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = [
      "hero",
      "about",
      "selected-works",
      "capabilities",
      "journey",
      "services",
      "contact",
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveHref(`#${entry.target.id}`);
          }
        }
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const handleNav = (href: string) => {
    setMenuOpen(false);
    onNavigate(href);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-16 w-full border-b border-white/[0.08] transition-colors duration-300 ${
          scrolled ? "bg-[#0A0A0A]/92 backdrop-blur-md" : "bg-[#0A0A0A]/95"
        }`}
      >
        <div className="mx-auto flex h-full w-full max-w-[1480px] items-center justify-between px-6 sm:px-8 md:px-14 lg:px-20">
          {/* Left: Brand mark */}
          <button
            type="button"
            onClick={() => handleNav("#hero")}
            onMouseEnter={() => setCursor("", "pointer")}
            onMouseLeave={() => setCursor("", "default")}
            className="group flex items-center gap-2.5 text-left"
          >
            <span className="h-2 w-2 bg-[#FF4D2A] transition-transform duration-300 group-hover:rotate-45" />
            <span className="font-display text-sm md:text-[15px] font-bold uppercase tracking-[0.06em] text-[#F5F5F5]">
              {brandLabel}
            </span>
          </button>

          {/* Center: Minimal inline links on desktop only */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 lg:gap-9"
          >
            {["Work", "About", "Services", "Contact"].map((name) => {
              const target = NAV_LINKS.find((l) => l.label === name)!;
              const isActive = activeHref === target.href;
              return (
                <button
                  key={target.href}
                  type="button"
                  onClick={() => handleNav(target.href)}
                  onMouseEnter={() => setCursor("", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className={`editorial-link font-mono-label text-[11px] uppercase tracking-[0.18em] transition-colors ${
                    isActive
                      ? "text-[#FF4D2A]"
                      : "text-[#888888] hover:text-[#F5F5F5]"
                  }`}
                >
                  <ScrambleText text={target.label} />
                </button>
              );
            })}
          </nav>

          {/* Right: Availability badge (desktop) / MENU button (mobile only) */}
          <div className="flex items-center">
            <div className="hidden md:flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#888888]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4D2A] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4D2A]" />
              </span>
              <span>{availabilityText}</span>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex md:hidden items-center gap-2 border border-white/[0.14] px-3 py-1.5 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#F5F5F5] transition-colors hover:border-[#FF4D2A] hover:text-[#FF4D2A]"
            >
              <span>{menuOpen ? "Close" : "Menu"}</span>
              {menuOpen ? (
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              ) : (
                <Menu className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-screen Menu Overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="fullscreen-menu"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.6, ease: EASE_IN_OUT_QUART }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#0A0A0A] px-6 pb-10 pt-24 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            <ul className="my-auto divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {NAV_LINKS.map((item, idx) => (
                <li key={item.href} className="overflow-hidden">
                  <motion.button
                    type="button"
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{ y: "40%", opacity: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.05 + idx * 0.04,
                      ease: EASE_OUT_EXPO,
                    }}
                    onClick={() => handleNav(item.href)}
                    className="group flex w-full items-baseline justify-between py-4 text-left"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono-label text-[11px] text-[#FF4D2A]">
                        {item.index}
                      </span>
                      <span className="font-display text-3xl font-medium uppercase leading-none tracking-[-0.03em] text-[#F5F5F5] group-hover:text-[#FF4D2A]">
                        {item.label}
                      </span>
                    </div>
                    <ArrowUpRight className="h-5 w-5 text-[#888888] group-hover:text-[#FF4D2A]" />
                  </motion.button>
                </li>
              ))}
            </ul>

            <div className="space-y-1.5 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#888888]">
              <p>{email}</p>
              <p>{location}</p>
              <p className="text-[#FF4D2A]">{availabilityText}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
