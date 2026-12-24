"use client";

import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { SCRAMBLE_CHARS, SPRING_MAGNETIC } from "@/lib/motion-config";

interface ScrambleTextProps {
  text: string;
  className?: string;
}

export function ScrambleText({ text, className = "" }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);
  const frameRef = useRef<number | null>(null);

  const runScramble = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);

    let iteration = 0;
    const totalFrames = text.length * 2.2;

    const animate = () => {
      iteration += 1;
      const revealed = Math.floor(iteration / 2.2);
      const next = text
        .split("")
        .map((char, idx) => {
          if (char === " ") return " ";
          if (idx < revealed) return text[idx];
          return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
        })
        .join("");

      setDisplay(next);

      if (iteration < totalFrames) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setDisplay(text);
      }
    };

    frameRef.current = requestAnimationFrame(animate);
  };

  return (
    <span className={className} onMouseEnter={runScramble}>
      {display}
    </span>
  );
}

interface MagneticProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

export function MagneticElement({
  children,
  strength = 0.28,
  className = "",
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, SPRING_MAGNETIC);
  const springY = useSpring(y, SPRING_MAGNETIC);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

interface TiltFrameProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
}

export function TiltFrame({
  children,
  className = "",
  maxTilt = 6,
}: TiltFrameProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothX = useSpring(rotateX, { stiffness: 180, damping: 22 });
  const smoothY = useSpring(rotateY, { stiffness: 180, damping: 22 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current || !window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rotateX.set(py * -maxTilt * 2);
    rotateY.set(px * maxTilt * 2);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        ref={ref}
        style={{ rotateX: smoothX, rotateY: smoothY, transformStyle: "preserve-3d" }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        className="h-full w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function EditorialRule({ label, index }: { label: string; index: string }) {
  return (
    <div className="mb-12 md:mb-16 flex items-center gap-4 border-t border-[#F4F1EA]/12 pt-5">
      <span className="font-mono-label text-[11px] uppercase tracking-[0.2em] text-[#FF4D1C]">
        {index}
      </span>
      <span className="h-px w-8 bg-[#F4F1EA]/25" />
      <span className="font-mono-label text-[11px] uppercase tracking-[0.22em] text-[#8C8A84]">
        {label}
      </span>
    </div>
  );
}
