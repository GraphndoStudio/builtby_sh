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
  const [stageLabel, setStageLabel] = useState("INITIALIZING");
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
      setProgress(100);
      setStageLabel("READY");
      setIsLeaving(true);
      onCompleteRef.current();
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const raf = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(raf);
    }

    let fontsReady = false;
    let docReady = document.readyState === "complete";
    let displayProgress = 0;
    let rafId = 0;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const startTime = performance.now();

    const onLoad = () => {
      docReady = true;
    };
    if (!docReady) {
      window.addEventListener("load", onLoad, { once: true });
    }
    void document.fonts?.ready?.then(() => {
      fontsReady = true;
    });

    const tick = (now: number) => {
      const elapsed = now - startTime;
      // Real readiness target: 40% baseline, +30% fonts, +30% document load, min fast floor
      const realTarget =
        (fontsReady ? 45 : 20) +
        (docReady ? 55 : 25) +
        Math.min(10, elapsed / 80);
      const clampedTarget = Math.min(fontsReady && docReady ? 100 : 92, realTarget);

      displayProgress += (clampedTarget - displayProgress) * 0.14;
      const rounded = Math.round(displayProgress);
      setProgress(rounded);

      if (rounded < 45) setStageLabel("LOADING TYPOGRAPHY");
      else if (rounded < 85) setStageLabel("INITIALIZING WEBGL");
      else setStageLabel("EXPERIENCE READY");

      const doneReading = fontsReady && docReady && rounded >= 98 && elapsed >= 520;
      const safetyTimeout = elapsed >= 1650;

      if (doneReading || safetyTimeout) {
        setProgress(100);
        setStageLabel("EXPERIENCE READY");
        timeoutId = setTimeout(finish, 120);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      if (timeoutId) clearTimeout(timeoutId);
      window.removeEventListener("load", onLoad);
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
            transition: { duration: 0.78, ease: EASE_IN_OUT_QUART },
          }}
          className={`fixed inset-0 z-[200] flex flex-col justify-between bg-[#050505] px-6 py-8 md:px-12 md:py-10 ${isLeaving ? "pointer-events-none" : ""}`}
          role="status"
          aria-live="polite"
          aria-label="Loading portfolio"
        >
          {/* Top hairline metadata */}
          <div className="flex items-center justify-between font-mono-label text-[10px] md:text-[11px] uppercase tracking-[0.22em] text-[#8C8A84]">
            <span className="flex items-center gap-2.5">
              <motion.span
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                className="inline-block h-2 w-2 bg-[#FF4D1C]"
              />
              <span>{brandName || "BUILT BY SH"}</span>
            </span>
            <span className="text-[#F4F1EA]/70">{stageLabel}</span>
          </div>

          {/* Center wordmark reveal */}
          <div className="overflow-hidden">
            <motion.h1
              initial={{ y: "110%", opacity: 0.2 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.58, delay: 0.06, ease: EASE_OUT_EXPO }}
              className="font-display text-[clamp(3.2rem,14vw,13.5rem)] font-medium uppercase leading-[0.86] tracking-[-0.045em] text-[#F4F1EA]"
            >
              BUILT BY{" "}
              <span className="font-editorial italic font-normal text-[#FF4D1C]">
                SH
              </span>
            </motion.h1>
          </div>

          {/* Bottom live readiness indicator */}
          <div className="space-y-4">
            <div className="relative h-px w-full bg-[#F4F1EA]/12 overflow-hidden">
              <motion.div
                className="absolute inset-y-0 left-0 bg-[#FF4D1C]"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>
            <div className="flex items-end justify-between">
              <span className="font-mono-label text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-[#8C8A84]">
                Graphic Design / Creative Engineering / WebGL
              </span>
              <span className="font-display font-numbers text-[clamp(1.8rem,4.5vw,3.6rem)] leading-none tabular-nums text-[#F4F1EA]">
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
