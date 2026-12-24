"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { SPRING_CURSOR } from "@/lib/motion-config";

interface CustomCursorProps {
  label: string;
  variant: "default" | "pointer" | "media" | "hidden";
  previewImage?: string | null;
}

export function CustomCursor({ label, variant, previewImage }: CustomCursorProps) {
  const [visible, setVisible] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const dotX = useSpring(mouseX, { stiffness: 700, damping: 45, mass: 0.15 });
  const dotY = useSpring(mouseY, { stiffness: 700, damping: 45, mass: 0.15 });
  const ringX = useSpring(mouseX, SPRING_CURSOR);
  const ringY = useSpring(mouseY, SPRING_CURSOR);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reduced) return;

    document.body.classList.add("has-custom-cursor");

    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible(true);
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [mouseX, mouseY]);

  if (!visible || variant === "hidden") return null;

  const isExpanded = variant === "pointer" || variant === "media" || Boolean(label);

  return (
    <div className="pointer-events-none fixed inset-0 z-[120] overflow-hidden" aria-hidden="true">
      {/* Inner vermilion dot */}
      <motion.div
        style={{ x: dotX, y: dotY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          scale: isExpanded ? 0 : 1,
          opacity: isExpanded ? 0 : 1,
        }}
        transition={{ duration: 0.2 }}
        className="fixed left-0 top-0 h-2 w-2 rounded-full bg-[#FF4D1C]"
      />

      {/* Outer follower ring / dynamic label pill */}
      <motion.div
        style={{ x: ringX, y: ringY, translateX: "-50%", translateY: "-50%" }}
        animate={{
          width: label ? 96 : isExpanded ? 52 : 28,
          height: label ? 96 : isExpanded ? 52 : 28,
          backgroundColor: label
            ? "rgba(255, 77, 28, 0.96)"
            : isExpanded
              ? "rgba(244, 241, 234, 0.1)"
              : "rgba(244, 241, 234, 0)",
          borderColor: label
            ? "rgba(255, 77, 28, 1)"
            : isExpanded
              ? "rgba(244, 241, 234, 0.65)"
              : "rgba(244, 241, 234, 0.35)",
        }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="fixed left-0 top-0 flex items-center justify-center rounded-full border backdrop-blur-[2px]"
      >
        <AnimatePresence mode="wait">
          {label ? (
            <motion.span
              key={label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.18 }}
              className="font-mono-label text-[10px] font-medium uppercase tracking-[0.18em] text-[#060606]"
            >
              {label}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </motion.div>

      {/* Optional floating preview thumbnail for Selected Works */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            key={previewImage}
            style={{ x: ringX, y: ringY, translateX: "22%", translateY: "-50%" }}
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.82 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-0 top-0 hidden h-44 w-64 overflow-hidden border border-[#F4F1EA]/20 bg-[#0E0E0E] shadow-2xl xl:block"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewImage}
              alt=""
              className="h-full w-full object-cover"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
