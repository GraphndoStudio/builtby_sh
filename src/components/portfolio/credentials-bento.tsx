"use client";

import { ArrowUpRight, Award, GraduationCap } from "lucide-react";
import type { CertificationItem, EducationItem } from "@/types/portfolio";

interface CredentialsBentoProps {
  certifications: CertificationItem[];
  education: EducationItem[];
  onSelectCertificate: (cert: CertificationItem) => void;
  setCursor: (label: string, variant: "default" | "pointer" | "media") => void;
}

export function CredentialsBento({
  certifications,
  education,
  onSelectCertificate,
  setCursor,
}: CredentialsBentoProps) {
  if (!certifications.length && !education.length) return null;

  const [featuredCert, ...otherCerts] = certifications;
  const primaryEdu = education[0];

  return (
    <section
      id="certifications"
      className="relative border-t border-white/[0.08] bg-black px-6 sm:px-8 py-24 md:px-14 lg:px-20 md:py-32"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Header */}
        <div className="mb-12 md:mb-14" data-reveal>
          <span className="inline-flex items-center rounded-full border border-[#FF4D2A]/35 bg-[#FF4D2A]/10 px-2.5 py-0.5 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
            05
          </span>
          <h2 className="mt-4 font-display text-[clamp(2.4rem,5.8vw,4.6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-[#F5F5F5]">
            Certifications &amp;{" "}
            <span className="font-editorial italic font-normal text-[#FF4D2A]">
              credentials.
            </span>
          </h2>
        </div>

        {/* Asymmetric Spotlight Bento Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: High-Contrast Vermilion Highlight Card */}
          {featuredCert && (
            <article
              data-reveal
              className="group relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-2xl bg-[#FF4D2A] p-7 text-[#0A0A0A] md:p-9 lg:col-span-7"
            >
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#0A0A0A]/25 px-3 py-1 font-mono-label text-[10px] uppercase tracking-[0.18em]">
                  <Award className="h-3.5 w-3.5" />
                  <span>Featured Credential · {featuredCert.year}</span>
                </div>

                <h3 className="mt-6 max-w-xl font-display text-[clamp(2rem,4vw,3.1rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#0A0A0A]">
                  {featuredCert.name}
                </h3>

                <p className="mt-3 font-mono-label text-xs uppercase tracking-[0.16em] text-[#0A0A0A]/75">
                  Issued by {featuredCert.issuer}
                </p>

                <div className="mt-7 grid gap-2.5 sm:grid-cols-2 text-sm text-[#0A0A0A]/85">
                  <p className="flex items-center gap-2">
                    <span>→</span>
                    <span>Verified certificate record</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <span>→</span>
                    <span>Practical, project-backed learning</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <span>→</span>
                    <span>Design &amp; engineering foundation</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <span>→</span>
                    <span>Available to inspect full view</span>
                  </p>
                </div>
              </div>

              {/* Bottom Action Strip */}
              <div className="mt-10 flex flex-wrap items-end justify-between gap-4 border-t border-[#0A0A0A]/15 pt-5">
                <div className="flex gap-6">
                  <div>
                    <p className="font-display text-2xl font-bold leading-none tabular-nums">
                      {String(certifications.length).padStart(2, "0")}
                    </p>
                    <p className="mt-1 font-mono-label text-[9px] uppercase tracking-[0.18em] text-[#0A0A0A]/70">
                      Certificates
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-2xl font-bold leading-none tabular-nums">
                      {featuredCert.year}
                    </p>
                    <p className="mt-1 font-mono-label text-[9px] uppercase tracking-[0.18em] text-[#0A0A0A]/70">
                      Latest Year
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectCertificate(featuredCert)}
                    onMouseEnter={() => setCursor("VIEW", "pointer")}
                    onMouseLeave={() => setCursor("", "default")}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0A0A0A] px-5 py-2.5 font-mono-label text-[11px] font-medium uppercase tracking-[0.14em] text-[#F5F5F5] transition-transform duration-200 hover:scale-[1.03]"
                  >
                    <span>View Certificate</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  {featuredCert.credentialUrl && (
                    <a
                      href={featuredCert.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      onMouseEnter={() => setCursor("VERIFY", "pointer")}
                      onMouseLeave={() => setCursor("", "default")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#0A0A0A]/30 px-4 py-2.5 font-mono-label text-[11px] font-medium uppercase tracking-[0.14em] text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A]/10"
                    >
                      <span>Verify</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </article>
          )}

          {/* Right Stacked Column: Verified Index + Education */}
          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Top Dark Card: Numbered Certificate List */}
            <article
              data-reveal
              className="flex-1 rounded-2xl border border-white/[0.09] bg-[#111111] p-6 transition-colors hover:border-[#FF4D2A]/35"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-xl font-medium text-[#F5F5F5]">
                  Verified index
                </h3>
                <span className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#888888]">
                  Click to view
                </span>
              </div>

              <div className="divide-y divide-white/[0.08]">
                {(otherCerts.length ? otherCerts : certifications).map(
                  (cert, idx) => (
                    <button
                      key={cert.id}
                      type="button"
                      onClick={() => onSelectCertificate(cert)}
                      onMouseEnter={() => setCursor("VIEW", "pointer")}
                      onMouseLeave={() => setCursor("", "default")}
                      className="group flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:text-[#FF4D2A]"
                    >
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="font-mono-label text-[10px] text-[#FF4D2A]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#F5F5F5] transition-colors group-hover:text-[#FF4D2A]">
                            {cert.name}
                          </p>
                          <p className="truncate font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#888888]">
                            {cert.issuer} · {cert.year}
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#666666] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF4D2A]" />
                    </button>
                  ),
                )}
              </div>
            </article>

            {/* Bottom Dark Card: Primary Education */}
            {primaryEdu && (
              <article
                data-reveal
                className="rounded-2xl border border-white/[0.09] bg-[#111111] p-6 transition-colors hover:border-[#FF4D2A]/35"
              >
                <div className="flex items-center gap-2 font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Education · {primaryEdu.year}</span>
                </div>
                <h3 className="mt-3 font-display text-lg font-medium text-[#F5F5F5]">
                  {primaryEdu.degree}
                </h3>
                <p className="mt-1 font-editorial italic text-base text-[#C9C5BC]">
                  {primaryEdu.institution}
                </p>
                {primaryEdu.honors && (
                  <span className="mt-3 inline-flex rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#A3A3A3]">
                    {primaryEdu.honors}
                  </span>
                )}
              </article>
            )}
          </div>
        </div>

        {/* Bottom Anchor Strip (matching Screenshot 3 balance) */}
        <div
          data-reveal
          className="mt-5 flex flex-col gap-6 rounded-2xl border border-white/[0.09] bg-[#111111] p-6 md:flex-row md:items-center md:justify-between md:px-8 md:py-7"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
            <div>
              <p className="font-display text-4xl font-bold leading-none tracking-[-0.03em] text-[#FF4D2A] tabular-nums">
                {certifications.length}+
              </p>
              <p className="mt-1 font-mono-label text-[10px] uppercase tracking-[0.14em] text-[#888888]">
                Verified credentials
              </p>
            </div>
            <div className="max-w-lg sm:border-l sm:border-white/[0.08] sm:pl-8">
              <p className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#888888]">
                Continuous Craft
              </p>
              <h4 className="mt-1 font-display text-xl font-medium text-[#F5F5F5]">
                Always learning by building real products
              </h4>
              <p className="mt-1 text-sm text-[#A3A3A3]">
                Every credential translates directly into sharper typography,
                cleaner code, and stronger digital experiences.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {[
              { num: "01", label: "Learn" },
              { num: "02", label: "Build" },
              { num: "03", label: "Ship" },
            ].map((pill) => (
              <div
                key={pill.num}
                className="flex h-16 w-16 flex-col items-center justify-center rounded-full border border-white/12 bg-[#0A0A0A] text-center transition-colors hover:border-[#FF4D2A]"
              >
                <span className="font-mono-label text-[9px] text-[#FF4D2A]">
                  {pill.num}
                </span>
                <span className="mt-0.5 text-[11px] font-medium text-[#F5F5F5]">
                  {pill.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
