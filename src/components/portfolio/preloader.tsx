"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { EASE_IN_OUT_QUART, EASE_OUT_EXPO } from "@/lib/motion-config";

interface PreloaderProps {
  brandName: string;
  onComplete: () => void;
}

export function Preloader({ brandName, onComplete }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const finishedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (finishedRef.current) return;

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setIsLeaving(true);
      onCompleteRef.current();
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const raf = requestAnimationFrame(() => {
        setProgress(100);
        finish();
      });
      return () => cancelAnimationFrame(raf);
    }

    const duration = 950; // crisp & impressive, completes under 1s
    const start = performance.now();
    let rafId = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // easeOutExpo curve for snappy progress
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        timeoutId = setTimeout(finish, 140);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  return (
    <AnimatePresence>
      {!isLeaving && (
        <motion.div
          key="preloader"
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{
            clipPath: "inset(0% 0% 100% 0%)",
            transition: { duration: 0.72, ease: EASE_IN_OUT_QUART },
          }}
          className={`fixed inset-0 z-[200] flex flex-col justify-between bg-[#060606] px-6 py-8 md:px-12 md:py-10 ${isLeaving ? "pointer-events-none" : ""}`}
          role="status"
          aria-live="polite"
          aria-label="Loading portfolio"
        >
          {/* Top hairline metadata */}
          <div className="flex items-center justify-between font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#8C8A84]">
            <span>{brandName || "BUILT BY SH"}</span>
            <span className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#FF4D1C] animate-pulse" />
              Index 2026
            </span>
          </div>

          {/* Center oversized wordmark */}
          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
              className="font-display text-[clamp(3.2rem,14vw,13rem)] font-medium uppercase leading-[0.88] tracking-[-0.04em] text-[#F4F1EA]"
            >
              BUILT BY{" "}
              <span className="font-editorial italic font-normal text-[#FF4D1C]">
                SH
              </span>
            </motion.h1>
          </div>

          {/* Bottom progress bar & counter */}
          <div className="space-y-4">
            <div className="relative h-[1px] w-full bg-[#F4F1EA]/12 overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-[#FF4D1C]"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.08 }}
              />
            </div>
            <div className="flex items-end justify-between">
              <span className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#8C8A84]">
                Graphic Design / Creative Development
              </span>
              <span className="font-display font-numbers text-[clamp(2rem,5vw,4.5rem)] leading-none tabular-nums text-[#F4F1EA]">
                {String(progress).padStart(2, "0")}
                <span className="text-[#FF4D1C]">%</span>
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
