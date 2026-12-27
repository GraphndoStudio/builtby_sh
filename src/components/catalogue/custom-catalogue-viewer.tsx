"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Info,
  Maximize2,
  Minimize2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { CatalogueItem } from "@/types/catalogue";
import { GraphndoMark } from "@/components/admin/graphndo-logo";

interface CustomCatalogueViewerProps {
  item: CatalogueItem;
}

function formatBytes(bytes: number) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function CustomCatalogueViewer({ item }: CustomCatalogueViewerProps) {
  const viewerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pdfView, setPdfView] = useState<"zoom=100" | "view=FitH" | "view=Fit">("zoom=100");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = viewerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback CSS fullscreen state if browser blocks Fullscreen API
      setIsFullscreen((v) => !v);
    }
  }, []);

  const copyLink = () => {
    if (typeof window === "undefined") return;
    void navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  // Hide browser PDF sidebar & toolbar with user-selectable zoom mode
  const pdfEmbedUrl = `${item.fileUrl}#toolbar=0&navpanes=0&scrollbar=1&${pdfView}`;

  return (
    <div
      ref={viewerRef}
      className={`relative flex h-screen w-full flex-col overflow-hidden bg-[#09060D] text-[#F8F5FA] ${
        isFullscreen ? "fixed inset-0 z-50" : ""
      }`}
    >
      {/* Ultra-slim edge-to-edge GRAPHNDO top bar */}
      <header className="z-30 flex h-14 w-full shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0D0714]/95 px-4 backdrop-blur-xl md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <GraphndoMark className="h-6 w-auto shrink-0" color="#F8F5FA" />
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-sm font-semibold tracking-[0.06em] text-white">
              {item.title}
            </h1>
            {item.subtitle && (
              <p className="hidden truncate text-[11px] text-[#b9a7c8] sm:block">
                {item.subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
          <button
            type="button"
            onClick={() => setInfoOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              infoOpen
                ? "border-fuchsia-400/50 bg-fuchsia-500/20 text-white"
                : "border-white/12 bg-white/[0.04] text-[#d8c8e6] hover:text-white"
            }`}
            title="Publication info"
          >
            <Info className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Info</span>
          </button>

          <button
            type="button"
            onClick={copyLink}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-[#d8c8e6] hover:text-white"
            title="Copy share link"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span>{copied ? "Copied" : "Share"}</span>
          </button>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-[#d8c8e6] hover:text-white"
            title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
            <span>{isFullscreen ? "Exit" : "Fullscreen"}</span>
          </button>

          {item.allowDownload && (
            <a
              href={item.fileUrl}
              download={item.fileName}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-fuchsia-900/30 hover:opacity-95"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Download</span>
            </a>
          )}
        </div>
      </header>

      {/* Collapsible Floating Info Drawer */}
      {infoOpen && (
        <aside className="absolute right-4 top-16 z-40 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-fuchsia-400/25 bg-[#120b18]/95 p-5 shadow-2xl backdrop-blur-xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-fuchsia-300">
                Official Publication
              </p>
              <h2 className="mt-1 text-base font-semibold text-white">
                {item.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setInfoOpen(false)}
              className="rounded-lg border border-white/10 p-1 text-[#b9a7c8] hover:text-white"
              aria-label="Close info"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {item.subtitle && (
            <p className="mt-1 text-xs text-[#c792da]">{item.subtitle}</p>
          )}
          {item.description && (
            <p className="mt-3 text-xs leading-relaxed text-[#c2b2cc]">
              {item.description}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.08] pt-3 text-[11px] text-[#9b89aa]">
            <span className="rounded-md bg-white/[0.05] px-2 py-1 uppercase">
              {item.fileKind}
            </span>
            {item.fileSizeBytes > 0 && (
              <span className="rounded-md bg-white/[0.05] px-2 py-1">
                {formatBytes(item.fileSizeBytes)}
              </span>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            <a
              href={item.fileUrl}
              target="_blank"
              rel="noreferrer"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 py-2 text-xs font-medium text-white hover:bg-white/[0.08]"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Raw File
            </a>
            <button
              type="button"
              onClick={copyLink}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#31122e] py-2 text-xs font-medium text-white hover:bg-[#491b44]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? "Copied!" : "Copy Link"}</span>
            </button>
          </div>

          <p className="mt-4 text-center text-[10px] text-[#8d7c98]">
            GRAPHNDO Design &amp; Creative Studio · studio.graphndo@gmail.com
          </p>
        </aside>
      )}

      {/* Edge-to-Edge Main Document Stage */}
      <main className="relative flex flex-1 flex-col overflow-hidden">
        {item.fileKind === "pdf" ? (
          <>
            {/* Mobile Sleek Interactive Launch Card */}
            <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 text-center md:hidden">
              <div className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-fuchsia-400/25 bg-gradient-to-br from-[#241030] via-[#150b20] to-[#0D0714] p-7 shadow-2xl">
                <div
                  className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-fuchsia-500/20 blur-2xl"
                  aria-hidden="true"
                />
                <div className="relative flex flex-col items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-fuchsia-400/30 bg-fuchsia-500/15 text-fuchsia-300">
                    <FileText className="h-8 w-8" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-fuchsia-300">
                      Official PDF Publication
                    </p>
                    <h2 className="text-xl font-bold text-white">{item.title}</h2>
                    {item.subtitle && (
                      <p className="text-xs text-[#c2b2cc]">{item.subtitle}</p>
                    )}
                    {item.description && (
                      <p className="pt-1 text-xs leading-relaxed text-[#9b89aa]">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="flex w-full flex-col gap-2.5 pt-2">
                    <a
                      href={item.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#a855f7] to-[#ec4899] py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-fuchsia-900/30"
                    >
                      <ExternalLink className="h-4 w-4" /> Open Full Catalogue
                    </a>
                    {item.allowDownload && (
                      <a
                        href={item.fileUrl}
                        download={item.fileName}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] py-3 text-xs font-semibold text-white"
                      >
                        <Download className="h-4 w-4" /> Download PDF{" "}
                        {item.fileSizeBytes > 0 && `(${formatBytes(item.fileSizeBytes)})`}
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={copyLink}
                      className="flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs text-[#c2b2cc]"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copied ? "Link Copied!" : "Copy Share Link"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop Full-Viewport Edge-to-Edge PDF Stage (zero side waste!) */}
            <div className="hidden h-full w-full flex-1 bg-[#140d1b] md:block">
              <iframe
                key={pdfView}
                src={pdfEmbedUrl}
                title={item.title}
                className="block h-full w-full border-0 bg-[#140d1b]"
              />
            </div>

            {/* Compact Floating Bottom-Right Dock (never overlaps PDF footer text!) */}
            <div className="pointer-events-none fixed bottom-4 right-5 z-30 hidden md:flex">
              <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/15 bg-[#0D0714]/92 px-2 py-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl">
                {(
                  [
                    { val: "view=Fit", label: "Fit" },
                    { val: "zoom=100", label: "100%" },
                    { val: "view=FitH", label: "Wide" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.val}
                    type="button"
                    onClick={() => setPdfView(mode.val)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      pdfView === mode.val
                        ? "bg-fuchsia-500/25 text-fuchsia-200"
                        : "text-[#b9a7c8] hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
                <span className="h-4 w-px bg-white/12 mx-0.5" />
                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-[#e6dceb] hover:bg-white/10 hover:text-white"
                  title="Fullscreen"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>
                {item.allowDownload && (
                  <a
                    href={item.fileUrl}
                    download={item.fileName}
                    className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-3 py-1 text-[11px] font-semibold text-white hover:opacity-95"
                  >
                    <Download className="h-3 w-3" /> PDF
                  </a>
                )}
              </div>
            </div>
          </>
        ) : (
          /* Interactive Image Catalogue Viewer with Zoom + Fullscreen */
          <div className="relative flex h-[calc(100vh-3.5rem)] w-full items-center justify-center overflow-auto bg-[#09060D] p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.fileUrl}
              alt={item.title}
              style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
              className="max-h-full max-w-full rounded-xl object-contain shadow-2xl transition-transform duration-200"
            />
            <div className="fixed inset-x-0 bottom-5 z-30 flex justify-center">
              <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#0D0714]/90 px-2 py-1.5 shadow-2xl backdrop-blur-xl">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                  className="rounded-full p-1.5 text-white hover:bg-white/10"
                  aria-label="Zoom out"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="min-w-[46px] text-center font-mono text-xs text-[#e6dceb]">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                  className="rounded-full p-1.5 text-white hover:bg-white/10"
                  aria-label="Zoom in"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <span className="h-4 w-px bg-white/12 mx-1" />
                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  className="rounded-full p-1.5 text-white hover:bg-white/10"
                  aria-label="Fullscreen"
                >
                  {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
