"use client";

import { useEffect, useRef, useState } from "react";

const A4_PX_WIDTH = 794; // 210mm at 96dpi

/**
 * Scales a fixed 210mm A4 preview sheet smoothly to fit any viewport
 * (especially narrow mobile screens) while keeping crisp full-size desktop layout.
 */
export function ResponsiveA4Scale({
  children,
}: {
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const container = containerRef.current;
    const inner = innerRef.current;
    if (!container || !inner) return;

    const recalc = () => {
      const avail = container.clientWidth;
      if (!avail) return;
      const nextScale = Math.min(1, avail / A4_PX_WIDTH);
      setScale(nextScale);
      const rawHeight = inner.scrollHeight;
      setScaledHeight(Math.ceil(rawHeight * nextScale));
    };

    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(container);
    ro.observe(inner);
    window.addEventListener("resize", recalc);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", recalc);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="flex w-full justify-center overflow-hidden"
      style={{ height: scaledHeight ? `${scaledHeight}px` : undefined }}
    >
      <div
        ref={innerRef}
        style={{
          width: `${A4_PX_WIDTH}px`,
          transform: `scale(${scale})`,
          transformOrigin: "top center",
        }}
        className="shrink-0"
      >
        {children}
      </div>
    </div>
  );
}
