"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import type { MediaKind } from "@/types/portfolio";

interface DropzoneMediaFieldProps {
  label: string;
  helperText?: string;
  url: string;
  mediaKind?: MediaKind;
  onUrlChange: (url: string) => void;
  onKindChange?: (kind: MediaKind) => void;
  onUpload: (file: File) => Promise<void>;
  isUploading?: boolean;
  allowVideo?: boolean;
}

export function DropzoneMediaField({
  label,
  helperText,
  url,
  mediaKind = "image",
  onUrlChange,
  onKindChange,
  onUpload,
  isUploading = false,
  allowVideo = false,
}: DropzoneMediaFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorUrl, setErrorUrl] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const hasPreviewError = Boolean(url) && errorUrl === url;

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setLocalError(null);

    const isImg = file.type.startsWith("image/");
    const isVid = file.type.startsWith("video/");
    if (!isImg && !(allowVideo && isVid)) {
      setLocalError(
        allowVideo
          ? "Please select an image or video file."
          : "Please select an image file (PNG, JPG, WebP, GIF).",
      );
      return;
    }

    try {
      await onUpload(file);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : "Upload failed.");
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-white/[0.1] bg-[#0A0A0A] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F5F5]">
            {label}
          </label>
          {helperText && (
            <p className="mt-0.5 text-xs text-[#888888]">{helperText}</p>
          )}
        </div>

        {allowVideo && onKindChange && (
          <div className="flex items-center gap-1 rounded-md border border-white/10 bg-[#141414] p-0.5 text-[11px]">
            {(["image", "video"] as const).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => onKindChange(k)}
                className={`rounded px-2.5 py-1 font-medium capitalize transition-colors ${
                  mediaKind === k
                    ? "bg-[#FF4D2A] text-[#0A0A0A]"
                    : "text-[#888888] hover:text-[#F5F5F5]"
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Drag & Drop Zone + Live Preview */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          void handleFile(file);
        }}
        className={`relative grid gap-4 rounded-lg border border-dashed p-3 transition-colors sm:grid-cols-[160px_1fr] sm:items-center ${
          isDragging
            ? "border-[#FF4D2A] bg-[#FF4D2A]/10"
            : "border-white/15 bg-[#111111] hover:border-white/30"
        }`}
      >
        {/* Thumbnail Preview */}
        <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-md border border-white/10 bg-[#0A0A0A]">
          {isUploading ? (
            <div className="flex flex-col items-center gap-1.5 text-xs text-[#FF4D2A]">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Uploading...</span>
            </div>
          ) : url && !hasPreviewError ? (
            mediaKind === "video" ? (
              <video
                src={url}
                muted
                playsInline
                className="h-full w-full object-cover"
                onError={() => setErrorUrl(url)}
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={url}
                alt={label}
                className="h-full w-full object-cover"
                onError={() => setErrorUrl(url)}
              />
            )
          ) : (
            <div className="flex flex-col items-center gap-1 text-[#666666]">
              <ImagePlus className="h-5 w-5" />
              <span className="text-[11px]">No preview</span>
            </div>
          )}
        </div>

        {/* Upload Actions */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={allowVideo ? "image/*,video/*" : "image/*"}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                void handleFile(file);
              }}
            />
            <button
              type="button"
              disabled={isUploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-md bg-[#FF4D2A] px-3.5 py-2 text-xs font-semibold text-[#0A0A0A] transition-colors hover:bg-[#F5F5F5] disabled:opacity-50"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              <span>{isUploading ? "Uploading..." : "Upload from Device"}</span>
            </button>

            {url && (
              <button
                type="button"
                onClick={() => onUrlChange("")}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-2 text-xs text-[#A3A3A3] transition-colors hover:border-red-500/60 hover:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            )}
          </div>

          <p className="text-xs text-[#888888]">
            {isDragging
              ? "Drop file here to upload instantly"
              : "Drag & drop a file into this box, choose from device, or paste a URL below."}
          </p>

          <input
            type="text"
            value={url}
            onChange={(e) => {
              setLocalError(null);
              onUrlChange(e.target.value);
            }}
            placeholder="https://... or /uploads/..."
            className="w-full rounded-md border border-white/10 bg-[#0A0A0A] px-3 py-2 font-mono text-xs text-[#F5F5F5] placeholder-[#666666] focus:border-[#FF4D2A] focus:outline-none"
          />

          {localError && (
            <p className="text-xs font-medium text-red-400">{localError}</p>
          )}
        </div>
      </div>
    </div>
  );
}
