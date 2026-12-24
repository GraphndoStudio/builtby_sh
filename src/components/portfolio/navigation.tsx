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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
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
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled
            ? "bg-[#060606]/85 backdrop-blur-md border-b border-[#F4F1EA]/10 py-4"
            : "bg-transparent py-6"
        }`}
      >
        <div className="mx-auto flex max-w-[1480px] items-center justify-between px-5 md:px-10">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleNav("#hero")}
            onMouseEnter={() => setCursor("", "pointer")}
            onMouseLeave={() => setCursor("", "default")}
            className="flex items-center gap-2.5 text-left group"
          >
            <span className="h-2 w-2 bg-[#FF4D1C] transition-transform duration-300 group-hover:rotate-45" />
            <span className="font-display text-sm md:text-base font-medium uppercase tracking-[0.06em] text-[#F4F1EA]">
              {brandLabel}
            </span>
          </button>

          {/* Desktop minimal nav */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 lg:gap-8"
          >
            {["Work", "About", "Services", "Contact"].map((name) => {
              const target = NAV_LINKS.find((l) => l.label === name)!;
              return (
                <button
                  key={target.href}
                  type="button"
                  onClick={() => handleNav(target.href)}
                  onMouseEnter={() => setCursor("", "pointer")}
                  onMouseLeave={() => setCursor("", "default")}
                  className="editorial-link font-mono-label text-[11px] uppercase tracking-[0.18em] text-[#F4F1EA]/80 hover:text-[#F4F1EA] transition-colors"
                >
                  <ScrambleText text={target.label} />
                </button>
              );
            })}
          </nav>

          {/* Right availability + menu toggle */}
          <div className="flex items-center gap-4 md:gap-6">
            <div className="hidden md:flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#8C8A84]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4D1C] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4D1C]" />
              </span>
              <span>{availabilityText}</span>
            </div>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              onMouseEnter={() => setCursor(menuOpen ? "CLOSE" : "MENU", "pointer")}
              onMouseLeave={() => setCursor("", "default")}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex items-center gap-2 border border-[#F4F1EA]/20 bg-[#0E0E0E]/60 px-3.5 py-2 font-mono-label text-[11px] uppercase tracking-[0.18em] text-[#F4F1EA] transition-colors hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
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

      {/* Full-screen editorial menu overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            key="fullscreen-menu"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.65, ease: EASE_IN_OUT_QUART }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#080808] px-6 pb-10 pt-28 md:px-14 md:pt-32"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            <div className="mx-auto w-full max-w-[1480px] my-auto">
              <ul className="divide-y divide-[#F4F1EA]/10 border-y border-[#F4F1EA]/10">
                {NAV_LINKS.map((item, idx) => (
                  <li key={item.href} className="overflow-hidden">
                    <motion.button
                      type="button"
                      initial={{ y: "100%", opacity: 0 }}
                      animate={{ y: "0%", opacity: 1 }}
                      exit={{ y: "50%", opacity: 0 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.08 + idx * 0.05,
                        ease: EASE_OUT_EXPO,
                      }}
                      onClick={() => handleNav(item.href)}
                      onMouseEnter={() => setCursor("GO", "pointer")}
                      onMouseLeave={() => setCursor("", "default")}
                      className="group flex w-full items-baseline justify-between py-4 md:py-5 text-left transition-colors"
                    >
                      <div className="flex items-baseline gap-4 md:gap-8">
                        <span className="font-mono-label text-xs text-[#FF4D1C]">
                          {item.index}
                        </span>
                        <span className="font-display text-[clamp(2.2rem,6.5vw,5.4rem)] font-medium uppercase leading-none tracking-[-0.03em] text-[#F4F1EA] transition-all duration-300 group-hover:translate-x-3 group-hover:text-[#FF4D1C]">
                          {item.label}
                        </span>
                      </div>
                      <ArrowUpRight className="h-6 w-6 md:h-8 md:w-8 text-[#8C8A84] transition-all duration-300 group-hover:rotate-45 group-hover:text-[#FF4D1C]" />
                    </motion.button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-3 md:flex-row md:items-center md:justify-between font-mono-label text-[11px] uppercase tracking-[0.18em] text-[#8C8A84]">
              <span>{email}</span>
              <span>{location}</span>
              <span className="text-[#FF4D1C]">{availabilityText}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
