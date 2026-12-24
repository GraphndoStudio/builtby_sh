"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Maximize2,
  X,
} from "lucide-react";
import type {
  CertificationItem,
  ExperienceItem,
  FeaturedWorkItem,
} from "@/types/portfolio";
import { EASE_OUT_EXPO } from "@/lib/motion-config";
import { MediaThumb } from "./media-thumb";

export interface FullImageState {
  url: string;
  alt: string;
  title: string;
  subtitle?: string;
  mediaKind?: "image" | "video";
}

interface ExperienceModalsProps {
  activeWork: FeaturedWorkItem | null;
  onCloseWork: () => void;
  activeExperience: ExperienceItem | null;
  experienceCategory: string;
  onChangeCategory: (cat: string) => void;
  experienceMediaIndex: number;
  onChangeMediaIndex: (idx: number) => void;
  onCloseExperience: () => void;
  activeCertificate: CertificationItem | null;
  onCloseCertificate: () => void;
  activeFullImage: FullImageState | null;
  onOpenFullImage: (img: FullImageState) => void;
  onCloseFullImage: () => void;
}

export function ExperienceModals({
  activeWork,
  onCloseWork,
  activeExperience,
  experienceCategory,
  onChangeCategory,
  experienceMediaIndex,
  onChangeMediaIndex,
  onCloseExperience,
  activeCertificate,
  onCloseCertificate,
  activeFullImage,
  onOpenFullImage,
  onCloseFullImage,
}: ExperienceModalsProps) {
  // Close topmost modal on ESC
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (activeFullImage) onCloseFullImage();
        else if (activeCertificate) onCloseCertificate();
        else if (activeWork) onCloseWork();
        else if (activeExperience) onCloseExperience();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    activeFullImage,
    activeCertificate,
    activeWork,
    activeExperience,
    onCloseFullImage,
    onCloseCertificate,
    onCloseWork,
    onCloseExperience,
  ]);

  // Experience gallery filtering
  const categories = activeExperience
    ? [
        "All",
        ...Array.from(
          new Set(
            activeExperience.gallery
              .map((g) => g.category)
              .filter((c): c is string => Boolean(c)),
          ),
        ),
      ]
    : [];

  const filteredGallery = activeExperience
    ? experienceCategory === "All"
      ? activeExperience.gallery
      : activeExperience.gallery.filter((g) => g.category === experienceCategory)
    : [];

  const currentMedia = filteredGallery[experienceMediaIndex] ?? filteredGallery[0];

  return (
    <>
      {/* 1. Featured Case Study Modal */}
      <AnimatePresence>
        {activeWork && (
          <motion.div
            key="work-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onCloseWork}
            data-lenis-prevent
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#060606]/90 p-4 md:p-8 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-label={`Case study: ${activeWork.title}`}
              className="relative my-auto max-h-[90vh] w-full max-w-5xl overflow-y-auto border border-[#F4F1EA]/15 bg-[#0B0B0B] text-[#F4F1EA]"
            >
              {/* Header */}
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#F4F1EA]/10 bg-[#0B0B0B]/95 px-6 py-4 backdrop-blur-md">
                <div>
                  <p className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#FF4D1C]">
                    Case Study
                  </p>
                  <h3 className="font-display text-lg md:text-2xl font-medium">
                    {activeWork.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onCloseWork}
                  aria-label="Close case study"
                  className="flex h-10 w-10 items-center justify-center border border-[#F4F1EA]/20 text-[#F4F1EA] transition-colors hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Hero Image */}
              <div className="relative group bg-[#060606] border-b border-[#F4F1EA]/10">
                <MediaThumb
                  kind={activeWork.mediaKind}
                  url={activeWork.mediaUrl}
                  alt={activeWork.title}
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  className="w-full max-h-[55vh] object-contain"
                />
                <button
                  type="button"
                  onClick={() =>
                    onOpenFullImage({
                      url: activeWork.mediaUrl,
                      alt: activeWork.title,
                      title: activeWork.title,
                      subtitle: activeWork.subtitle,
                      mediaKind: activeWork.mediaKind,
                    })
                  }
                  className="absolute bottom-4 right-4 flex items-center gap-2 border border-[#F4F1EA]/30 bg-[#060606]/85 px-3 py-2 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#F4F1EA] hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Full View
                </button>
              </div>

              {/* Case Study Narrative */}
              <div className="grid gap-8 p-6 md:grid-cols-2 md:p-10">
                {[
                  { index: "01", heading: "Challenge", text: activeWork.challenge },
                  { index: "02", heading: "Research", text: activeWork.research },
                  { index: "03", heading: "Design", text: activeWork.design },
                  { index: "04", heading: "Result", text: activeWork.result },
                ].map((block) => (
                  <div
                    key={block.heading}
                    className="border-t border-[#F4F1EA]/12 pt-4"
                  >
                    <p className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#FF4D1C]">
                      {block.index} / {block.heading}
                    </p>
                    <p className="mt-2.5 text-sm md:text-base leading-relaxed text-[#D8D4CC]">
                      {block.text}
                    </p>
                  </div>
                ))}
              </div>

              {/* Tools & links footer */}
              <div className="flex flex-col gap-4 border-t border-[#F4F1EA]/10 px-6 py-5 md:flex-row md:items-center md:justify-between md:px-10">
                <div className="flex flex-wrap gap-2">
                  {activeWork.tools.map((tool) => (
                    <span
                      key={tool}
                      className="border border-[#F4F1EA]/15 px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#8C8A84]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-4">
                  {activeWork.liveUrl && activeWork.liveUrl !== "#" && (
                    <a
                      href={activeWork.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono-label text-[11px] uppercase tracking-[0.18em] text-[#FF4D1C] hover:underline"
                    >
                      Live Site <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                  {activeWork.githubUrl && activeWork.githubUrl !== "#" && (
                    <a
                      href={activeWork.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono-label text-[11px] uppercase tracking-[0.18em] text-[#F4F1EA] hover:text-[#FF4D1C]"
                    >
                      Source <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Experience Work Gallery Modal */}
      <AnimatePresence>
        {activeExperience && (
          <motion.div
            key="experience-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseExperience}
            data-lenis-prevent
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#060606]/92 p-4 md:p-8 backdrop-blur-md overflow-y-auto"
          >
            <motion.div
              initial={{ y: 28, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
              role="dialog"
              aria-modal="true"
              aria-label={`Work archive: ${activeExperience.organization}`}
              className="relative my-auto max-h-[90vh] w-full max-w-5xl overflow-y-auto border border-[#F4F1EA]/15 bg-[#0B0B0B] text-[#F4F1EA]"
            >
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#F4F1EA]/10 bg-[#0B0B0B]/95 px-6 py-4 backdrop-blur-md">
                <div>
                  <p className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#FF4D1C]">
                    {activeExperience.organization} · {activeExperience.year}
                  </p>
                  <h3 className="font-display text-lg md:text-2xl font-medium">
                    {activeExperience.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onCloseExperience}
                  aria-label="Close work gallery"
                  className="flex h-10 w-10 items-center justify-center border border-[#F4F1EA]/20 text-[#F4F1EA] hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Category filter tabs */}
              {categories.length > 2 && (
                <div className="flex flex-wrap gap-2 border-b border-[#F4F1EA]/10 px-6 py-3">
                  {categories.map((cat) => {
                    const active = cat === experienceCategory;
                    const count =
                      cat === "All"
                        ? activeExperience.gallery.length
                        : activeExperience.gallery.filter((g) => g.category === cat)
                            .length;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          onChangeCategory(cat);
                          onChangeMediaIndex(0);
                        }}
                        className={`px-3 py-1.5 font-mono-label text-[10px] uppercase tracking-[0.16em] transition-colors border ${
                          active
                            ? "border-[#FF4D1C] bg-[#FF4D1C] text-[#060606]"
                            : "border-[#F4F1EA]/15 text-[#8C8A84] hover:border-[#F4F1EA]/40 hover:text-[#F4F1EA]"
                        }`}
                      >
                        {cat} ({count})
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Active Media Stage */}
              {currentMedia && (
                <div className="relative bg-[#050505] p-4 md:p-6">
                  <div className="relative flex items-center justify-center min-h-[280px] max-h-[55vh] overflow-hidden">
                    <MediaThumb
                      kind={currentMedia.mediaKind}
                      url={currentMedia.mediaUrl}
                      alt={currentMedia.caption}
                      sizes="(max-width: 1024px) 100vw, 1024px"
                      loading="eager"
                      priority
                      className="max-h-[54vh] w-auto object-contain"
                    />
                  </div>

                  {/* Controls */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F4F1EA]/10 pt-4">
                    <div>
                      <p className="text-sm text-[#F4F1EA]">{currentMedia.caption}</p>
                      <p className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#8C8A84]">
                        {String(experienceMediaIndex + 1).padStart(2, "0")} /{" "}
                        {String(filteredGallery.length).padStart(2, "0")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenFullImage({
                            url: currentMedia.mediaUrl,
                            alt: currentMedia.caption,
                            title: currentMedia.caption,
                            subtitle: currentMedia.category,
                            mediaKind: currentMedia.mediaKind,
                          })
                        }
                        className="flex items-center gap-1.5 border border-[#F4F1EA]/20 px-3 py-2 font-mono-label text-[10px] uppercase tracking-[0.16em] text-[#F4F1EA] hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                      >
                        <Maximize2 className="h-3.5 w-3.5" /> Full View
                      </button>
                      {filteredGallery.length > 1 && (
                        <>
                          <button
                            type="button"
                            aria-label="Previous work"
                            onClick={() =>
                              onChangeMediaIndex(
                                experienceMediaIndex > 0
                                  ? experienceMediaIndex - 1
                                  : filteredGallery.length - 1,
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center border border-[#F4F1EA]/20 text-[#F4F1EA] hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                          >
                            <ArrowLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label="Next work"
                            onClick={() =>
                              onChangeMediaIndex(
                                experienceMediaIndex < filteredGallery.length - 1
                                  ? experienceMediaIndex + 1
                                  : 0,
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center border border-[#F4F1EA]/20 text-[#F4F1EA] hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                          >
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Thumbnail strip */}
                  {filteredGallery.length > 1 && (
                    <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                      {filteredGallery.map((g, idx) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => onChangeMediaIndex(idx)}
                          className={`relative h-16 w-24 shrink-0 overflow-hidden border transition-all ${
                            idx === experienceMediaIndex
                              ? "border-[#FF4D1C] opacity-100"
                              : "border-[#F4F1EA]/10 opacity-50 hover:opacity-90"
                          }`}
                        >
                          <MediaThumb
                            kind={g.mediaKind}
                            url={g.mediaUrl}
                            alt={g.caption}
                            sizes="96px"
                            quality={60}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Certificate Modal */}
      <AnimatePresence>
        {activeCertificate && (
          <motion.div
            key="cert-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseCertificate}
            data-lenis-prevent
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#060606]/92 p-4 md:p-8 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={`Certificate: ${activeCertificate.name}`}
              className="w-full max-w-3xl border border-[#F4F1EA]/15 bg-[#0B0B0B] text-[#F4F1EA]"
            >
              <div className="flex items-center justify-between border-b border-[#F4F1EA]/10 px-6 py-4">
                <div className="flex items-center gap-3">
                  <Award className="h-5 w-5 text-[#FF4D1C]" />
                  <div>
                    <p className="font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#FF4D1C]">
                      Verified Credential · {activeCertificate.year}
                    </p>
                    <h3 className="font-display text-lg font-medium">
                      {activeCertificate.name}
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCloseCertificate}
                  aria-label="Close certificate"
                  className="flex h-9 w-9 items-center justify-center border border-[#F4F1EA]/20 hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="bg-[#060606] p-4 md:p-6">
                <MediaThumb
                  kind="image"
                  url={activeCertificate.imageUrl}
                  alt={activeCertificate.name}
                  sizes="(max-width: 768px) 100vw, 768px"
                  className="mx-auto max-h-[58vh] w-auto object-contain"
                />
                <div className="mt-4 flex items-center justify-between text-xs font-mono-label uppercase tracking-[0.16em] text-[#8C8A84]">
                  <span>Issued by {activeCertificate.issuer}</span>
                  {activeCertificate.credentialUrl && (
                    <a
                      href={activeCertificate.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#FF4D1C] hover:underline"
                    >
                      Verify <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Full-screen Image Lightbox */}
      <AnimatePresence>
        {activeFullImage && (
          <motion.div
            key="full-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseFullImage}
            role="dialog"
            aria-modal="true"
            aria-label={activeFullImage.title}
            className="fixed inset-0 z-[110] flex flex-col items-center justify-center bg-[#030303]/96 p-4 md:p-10 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={onCloseFullImage}
              aria-label="Close lightbox"
              className="fixed right-6 top-6 flex h-11 w-11 items-center justify-center border border-[#F4F1EA]/25 bg-[#060606] text-[#F4F1EA] hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
            >
              <X className="h-5 w-5" />
            </button>
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[82vh] max-w-[92vw] flex-col items-center"
            >
              <MediaThumb
                kind={activeFullImage.mediaKind ?? "image"}
                url={activeFullImage.url}
                alt={activeFullImage.alt}
                sizes="95vw"
                quality={90}
                className="max-h-[76vh] w-auto object-contain"
              />
              <div className="mt-4 text-center">
                <p className="font-display text-base text-[#F4F1EA]">
                  {activeFullImage.title}
                </p>
                {activeFullImage.subtitle && (
                  <p className="mt-0.5 font-mono-label text-[10px] uppercase tracking-[0.2em] text-[#FF4D1C]">
                    {activeFullImage.subtitle}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
