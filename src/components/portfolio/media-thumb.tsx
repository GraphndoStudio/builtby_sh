"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";

interface MediaThumbProps {
  kind: "image" | "video";
  url?: string;
  alt: string;
  className?: string;
  sizes?: string;
  quality?: number;
  loading?: ImageProps["loading"];
  priority?: boolean;
}

export function MediaThumb({
  kind,
  url,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 75vw, 1200px",
  quality = 80,
  loading,
  priority = false,
}: MediaThumbProps) {
  const [hasError, setHasError] = useState(false);

  if (!url || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#101010] border border-[#F4F1EA]/10 p-6 text-center text-xs font-mono-label uppercase tracking-widest text-[#8C8A84] ${className ?? "h-48 w-full"}`}
      >
        <ImageOff className="mb-2 h-5 w-5 text-[#8C8A84]/70" strokeWidth={1.5} />
        <span className="line-clamp-2 max-w-[22ch]">{alt || "Archive Asset"}</span>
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

  return (
    <Image
      className={className}
      src={url}
      alt={alt || "Portfolio visual"}
      width={1400}
      height={900}
      sizes={sizes}
      quality={quality}
      loading={priority ? undefined : (loading ?? "lazy")}
      priority={priority}
      decoding="async"
      onError={() => setHasError(true)}
    />
  );
}
