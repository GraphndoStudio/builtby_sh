"use client";

import { FormEvent, useCallback, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Award,
  BarChart3,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  FolderKanban,
  GraduationCap,
  LayoutTemplate,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Plus,
  ReceiptText,
  Save,
  Shield,
  Sparkles,
  Trash2,
  User,
  Wrench,
  X,
} from "lucide-react";
import type { PortfolioContent } from "@/types/portfolio";
import { DropzoneMediaField } from "./dropzone-media-field";

interface AdminDashboardProps {
  initialContent: PortfolioContent;
}

type SectionId =
  | "brand"
  | "hero"
  | "about"
  | "featured"
  | "experience"
  | "education"
  | "services"
  | "toolbox"
  | "numbers"
  | "contact"
  | "footer"
  | "settings";

const SECTIONS: Array<{
  id: SectionId;
  label: string;
  desc: string;
  icon: typeof LayoutTemplate;
  group: string;
}> = [
  { id: "brand", label: "Brand & Navigation", desc: "Logo, tagline & top links", icon: LayoutTemplate, group: "Identity" },
  { id: "hero", label: "Hero & Archive", desc: "Headline, availability & marquee media", icon: Sparkles, group: "Identity" },
  { id: "about", label: "About & Portrait", desc: "Bio, pillars & profile photo", icon: User, group: "Profile" },
  { id: "experience", label: "Experience & Galleries", desc: "Work history & image archives", icon: Briefcase, group: "Profile" },
  { id: "education", label: "Education & Certs", desc: "Degrees & certificates", icon: GraduationCap, group: "Profile" },
  { id: "featured", label: "Featured Works", desc: "Case studies, links & screenshots", icon: FolderKanban, group: "Showcase" },
  { id: "toolbox", label: "Skills & Disciplines", desc: "Design, dev & creative tech tags", icon: Code2, group: "Showcase" },
  { id: "services", label: "Services", desc: "Offerings & descriptions", icon: Wrench, group: "Showcase" },
  { id: "numbers", label: "Stats & Numbers", desc: "Counters & impact metrics", icon: BarChart3, group: "Showcase" },
  { id: "contact", label: "Contact & Socials", desc: "Email, phone & social URLs", icon: Mail, group: "Footer" },
  { id: "footer", label: "Footer", desc: "Bottom credit lines", icon: LayoutTemplate, group: "Footer" },
  { id: "settings", label: "Security & Account", desc: "Password, email & sign out", icon: Shield, group: "Account" },
];

const GROUPS = ["Identity", "Profile", "Showcase", "Footer", "Account"];

function Field({
  label,
  hint,
  value,
  onChange,
  placeholder,
  multiline = false,
  rows = 5,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label className="block text-[13px] font-medium text-[#F5F5F5]">
          {label}
        </label>
        {hint && <span className="text-[11px] text-[#7A7A7A]">{hint}</span>}
      </div>
      {multiline ? (
        <textarea
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full resize-y rounded-lg border border-white/12 bg-[#0A0A0A] px-4 py-3 text-[14px] leading-7 text-[#F5F5F5] placeholder-[#555555] transition-colors focus:border-[#FF4D2A] focus:outline-none"
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-white/12 bg-[#0A0A0A] px-4 py-2.5 text-[14px] text-[#F5F5F5] placeholder-[#555555] transition-colors focus:border-[#FF4D2A] focus:outline-none"
        />
      )}
    </div>
  );
}

function ChipEditor({
  label,
  hint,
  items,
  onChange,
}: {
  label: string;
  hint?: string;
  items: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  const add = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!items.includes(clean)) {
      onChange([...items, clean]);
    }
    setDraft("");
  };

  return (
    <div className="space-y-3 rounded-lg border border-white/[0.08] bg-[#111111] p-5">
      <div>
        <h3 className="text-sm font-semibold text-[#F5F5F5]">{label}</h3>
        {hint && <p className="text-xs text-[#888888]">{hint}</p>}
      </div>

      <div className="flex flex-wrap gap-2">
        {items.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#FF4D2A]/50 bg-[#FF4D2A]/15 px-3 py-1 font-mono text-xs text-[#F5F5F5]"
          >
            <span>{item}</span>
            <button
              type="button"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
              aria-label={`Remove ${item}`}
              className="text-[#FF4D2A] hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
          placeholder="Type a skill or tool and press Enter..."
          className="flex-1 rounded-md border border-white/12 bg-[#0A0A0A] px-3 py-2 text-sm text-[#F5F5F5] placeholder-[#666666] focus:border-[#FF4D2A] focus:outline-none"
        />
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1.5 rounded-md bg-[#FF4D2A] px-3.5 py-2 text-xs font-semibold text-[#0A0A0A] hover:bg-[#F5F5F5]"
        >
          <Plus className="h-3.5 w-3.5" /> Add
        </button>
      </div>
    </div>
  );
}

export function AdminDashboard({ initialContent }: AdminDashboardProps) {
  const [content, setContent] = useState<PortfolioContent>(initialContent);
  const [activeSection, setActiveSection] = useState<SectionId>("featured");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [expandedWorkId, setExpandedWorkId] = useState<string | null>(
    initialContent.featuredWorks[0]?.id ?? null,
  );
  const [expandedExpId, setExpandedExpId] = useState<string | null>(
    initialContent.experience[0]?.id ?? null,
  );

  // Account settings state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");

  const [emailPassword, setEmailPassword] = useState("");
  const [nextEmail, setNextEmail] = useState("");
  const [emailOtp, setEmailOtp] = useState("");
  const [emailMsg, setEmailMsg] = useState("");

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }, []);

  const update = useCallback((updater: (prev: PortfolioContent) => PortfolioContent) => {
    setContent((prev) => updater(prev));
    setDirty(true);
  }, []);

  const uploadFile = useCallback(
    async (key: string, file: File) => {
      setUploadingKey(key);
      try {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = (await res.json()) as {
          url?: string;
          kind?: "image" | "video";
          message?: string;
        };
        if (!res.ok || !data.url) {
          throw new Error(data.message ?? "Upload failed.");
        }
        showToast("ok", "Uploaded! Remember to click Save Changes.");
        return { url: data.url, kind: data.kind ?? "image" };
      } finally {
        setUploadingKey(null);
      }
    },
    [showToast],
  );

  const saveChanges = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      const data = (await res.json()) as { message?: string; content?: PortfolioContent };
      if (!res.ok) {
        showToast("err", data.message ?? "Failed to save changes.");
        return;
      }
      if (data.content) setContent(data.content);
      setDirty(false);
      showToast("ok", "All changes saved and live on your website!");
    } catch {
      showToast("err", "Network error while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordMsg("Updating password...");
    const res = await fetch("/api/admin/settings/credentials", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword,
        password: newPassword,
        confirmPassword,
      }),
    });
    const data = (await res.json()) as { message?: string };
    setPasswordMsg(data.message ?? (res.ok ? "Password updated!" : "Failed."));
    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setEmailMsg("Updating email...");
    const res = await fetch("/api/admin/settings/email", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentPassword: emailPassword,
        nextEmail,
        otpCode: emailOtp,
      }),
    });
    const data = (await res.json()) as { message?: string };
    setEmailMsg(data.message ?? (res.ok ? "Email updated!" : "Failed."));
    if (res.ok) {
      setEmailPassword("");
      setNextEmail("");
      setEmailOtp("");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  const moveItem = <T,>(arr: T[], idx: number, dir: -1 | 1): T[] => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= arr.length) return arr;
    const copy = [...arr];
    [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
    return copy;
  };

  const currentMeta = SECTIONS.find((s) => s.id === activeSection)!;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5] flex">
      {/* Sidebar (desktop fixed, mobile drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 shrink-0 flex-col border-r border-white/[0.08] bg-[#0D0D0D] transition-transform duration-300 lg:sticky lg:top-0 lg:flex lg:h-screen lg:translate-x-0 ${
          mobileMenuOpen ? "flex translate-x-0" : "hidden -translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 bg-[#FF4D2A]" />
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-[0.18em]">
                BUILTBYSH
              </p>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#888888]">
                Content Studio
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden text-[#888888] hover:text-white"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {GROUPS.map((group) => (
            <div key={group}>
              <p className="mb-1.5 px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-[#666666]">
                {group}
              </p>
              <div className="space-y-0.5">
                {SECTIONS.filter((s) => s.group === group).map((sec) => {
                  const Icon = sec.icon;
                  const active = sec.id === activeSection;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        setActiveSection(sec.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm transition-colors ${
                        active
                          ? "bg-[#FF4D2A] text-[#0A0A0A] font-semibold"
                          : "text-[#B5B5B5] hover:bg-white/[0.05] hover:text-[#F5F5F5]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{sec.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/[0.08] p-3 space-y-1.5">
          <Link
            href="/admin/invoices"
            className="flex w-full items-center justify-between gap-2 rounded-md border border-[#9056a2]/40 bg-[#31122e]/40 px-3 py-2.5 text-sm font-medium text-[#fffbfc] transition-colors hover:border-[#9056a2] hover:bg-[#31122e]"
          >
            <span className="flex items-center gap-2.5">
              <ReceiptText className="h-4 w-4 text-[#c792da]" />
              <span>Invoice Studio</span>
            </span>
            <span className="rounded bg-[#9056a2]/30 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#e2c2f0]">
              Separate ID
            </span>
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-sm text-[#888888] transition-colors hover:bg-red-500/10 hover:text-red-400"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Top Action Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0A0A0A]/92 px-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-md border border-white/15 p-2 text-[#F5F5F5]"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold text-[#F5F5F5] md:text-lg">
                {currentMeta.label}
              </h1>
              <p className="hidden truncate text-xs text-[#888888] sm:block">
                {currentMeta.desc}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {dirty && (
              <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#FF4D2A]/40 bg-[#FF4D2A]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#FF4D2A]">
                Unsaved
              </span>
            )}
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-[#D4D4D4] hover:border-white/40 hover:text-white"
            >
              <span>View Site</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => void saveChanges()}
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-md bg-[#FF4D2A] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0A0A0A] transition-colors hover:bg-[#F5F5F5] disabled:opacity-60"
            >
              {isSaving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{isSaving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </header>

        {/* Feedback Toast */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium shadow-2xl transition-all bg-[#141414] border-[#FF4D2A]/60 text-[#F5F5F5]">
            {toast.type === "ok" ? (
              <Check className="h-4 w-4 text-[#FF4D2A]" />
            ) : (
              <X className="h-4 w-4 text-red-400" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Section Body */}
        <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 p-5 md:p-9">
          {/* BRAND & NAV */}
          {activeSection === "brand" && (
            <div className="space-y-6">
              <div className="space-y-5 rounded-xl border border-white/[0.08] bg-[#111111] p-6">
                <div className="border-b border-white/[0.08] pb-3">
                  <h2 className="text-sm font-semibold text-[#F5F5F5]">
                    Website Brand Identity
                  </h2>
                  <p className="mt-0.5 text-xs text-[#888888]">
                    Displayed in your top navigation bar, page titles, and metadata.
                  </p>
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  <Field
                    label="Brand Name"
                    hint="Shown top-left"
                    value={content.brand.name}
                    onChange={(v) => update((p) => ({ ...p, brand: { ...p.brand, name: v } }))}
                  />
                  <Field
                    label="Tagline"
                    hint="Short 3-word motto"
                    value={content.brand.tagline}
                    onChange={(v) => update((p) => ({ ...p, brand: { ...p.brand, tagline: v } }))}
                  />
                </div>
              </div>

              <div className="space-y-5 rounded-xl border border-white/[0.08] bg-[#111111] p-6">
                <div className="border-b border-white/[0.08] pb-3">
                  <h2 className="text-sm font-semibold text-[#F5F5F5]">
                    Opening Preloader Screen
                  </h2>
                  <p className="mt-0.5 text-xs text-[#888888]">
                    Shown briefly while fonts and assets finish loading.
                  </p>
                </div>
                <div className="grid gap-5 md:grid-cols-2">
                  <Field
                    label="Preloader Display Name"
                    value={content.loading.displayName}
                    onChange={(v) => update((p) => ({ ...p, loading: { ...p.loading, displayName: v } }))}
                  />
                  <Field
                    label="Status Line"
                    value={content.loading.statusText}
                    onChange={(v) => update((p) => ({ ...p, loading: { ...p.loading, statusText: v } }))}
                  />
                </div>
              </div>
            </div>
          )}

          {/* HERO & ARCHIVE MARQUEE */}
          {activeSection === "hero" && (
            <div className="space-y-6">
              <div className="grid gap-4 rounded-lg border border-white/[0.08] bg-[#111111] p-6 md:grid-cols-2">
                <Field
                  label="Display Name"
                  value={content.hero.displayName}
                  onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, displayName: v } }))}
                />
                <Field
                  label="Availability Badge"
                  value={content.hero.availabilityText ?? ""}
                  onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, availabilityText: v } }))}
                />
                <Field
                  label="Primary Role"
                  value={content.hero.rolePrimary}
                  onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, rolePrimary: v } }))}
                />
                <Field
                  label="Secondary Role"
                  value={content.hero.roleSecondary}
                  onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, roleSecondary: v } }))}
                />
                <Field
                  label="Location Metadata"
                  value={content.hero.locationText ?? ""}
                  onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, locationText: v } }))}
                />
                <Field
                  label="Primary CTA Label"
                  value={content.hero.primaryCtaLabel}
                  onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, primaryCtaLabel: v } }))}
                />
                <div className="md:col-span-2">
                  <Field
                    label="Subheadline / Bio"
                    multiline
                    rows={2}
                    value={content.hero.subheadline}
                    onChange={(v) => update((p) => ({ ...p, hero: { ...p.hero, subheadline: v } }))}
                  />
                </div>
              </div>

              <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#111111] p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-[#F5F5F5]">
                      Visual Archive Marquee Images ({content.hero.mockupMedia.length})
                    </h2>
                    <p className="text-xs text-[#888888]">
                      Drag &amp; drop designs displayed in the bottom showcase marquee.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      update((p) => ({
                        ...p,
                        hero: {
                          ...p.hero,
                          mockupMedia: [
                            {
                              id: `mockup-${Date.now()}`,
                              mediaKind: "image",
                              mediaUrl: "",
                              caption: "New Design Plate",
                              category: "Showcase",
                            },
                            ...p.hero.mockupMedia,
                          ],
                        },
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#FF4D2A] px-3 py-2 text-xs font-semibold text-[#0A0A0A]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Slide
                  </button>
                </div>

                <div className="space-y-4">
                  {content.hero.mockupMedia.map((m, idx) => (
                    <div
                      key={m.id}
                      className="space-y-3 rounded-lg border border-white/[0.08] bg-[#0C0C0C] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs text-[#FF4D2A]">
                          Slide {String(idx + 1).padStart(2, "0")}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            update((p) => ({
                              ...p,
                              hero: {
                                ...p.hero,
                                mockupMedia: p.hero.mockupMedia.filter((x) => x.id !== m.id),
                              },
                            }))
                          }
                          className="text-xs text-[#888888] hover:text-red-400"
                        >
                          Remove
                        </button>
                      </div>
                      <DropzoneMediaField
                        label="Slide Image / Video"
                        url={m.mediaUrl}
                        mediaKind={m.mediaKind}
                        allowVideo
                        isUploading={uploadingKey === m.id}
                        onUrlChange={(url) =>
                          update((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              mockupMedia: p.hero.mockupMedia.map((x) =>
                                x.id === m.id ? { ...x, mediaUrl: url } : x,
                              ),
                            },
                          }))
                        }
                        onKindChange={(kind) =>
                          update((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              mockupMedia: p.hero.mockupMedia.map((x) =>
                                x.id === m.id ? { ...x, mediaKind: kind } : x,
                              ),
                            },
                          }))
                        }
                        onUpload={async (file) => {
                          const res = await uploadFile(m.id, file);
                          update((p) => ({
                            ...p,
                            hero: {
                              ...p.hero,
                              mockupMedia: p.hero.mockupMedia.map((x) =>
                                x.id === m.id ? { ...x, mediaUrl: res.url, mediaKind: res.kind } : x,
                              ),
                            },
                          }));
                        }}
                      />
                      <div className="grid gap-3 md:grid-cols-2">
                        <Field
                          label="Caption"
                          value={m.caption}
                          onChange={(v) =>
                            update((p) => ({
                              ...p,
                              hero: {
                                ...p.hero,
                                mockupMedia: p.hero.mockupMedia.map((x) =>
                                  x.id === m.id ? { ...x, caption: v } : x,
                                ),
                              },
                            }))
                          }
                        />
                        <Field
                          label="Category"
                          value={m.category ?? ""}
                          onChange={(v) =>
                            update((p) => ({
                              ...p,
                              hero: {
                                ...p.hero,
                                mockupMedia: p.hero.mockupMedia.map((x) =>
                                  x.id === m.id ? { ...x, category: v } : x,
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ABOUT & PORTRAIT */}
          {activeSection === "about" && (
            <div className="space-y-5 rounded-lg border border-white/[0.08] bg-[#111111] p-6">
              <DropzoneMediaField
                label="Personal Portrait Photo"
                helperText="Displayed in your About section. Drag & drop your portrait or upload from device."
                url={content.about.imageUrl}
                isUploading={uploadingKey === "about-portrait"}
                onUrlChange={(url) =>
                  update((p) => ({ ...p, about: { ...p.about, imageUrl: url } }))
                }
                onUpload={async (file) => {
                  const res = await uploadFile("about-portrait", file);
                  update((p) => ({
                    ...p,
                    about: { ...p.about, imageUrl: res.url },
                    hero: { ...p.hero, portraitUrl: res.url },
                  }));
                }}
              />

              <Field
                label="Main Heading"
                value={content.about.heading}
                onChange={(v) => update((p) => ({ ...p, about: { ...p.about, heading: v } }))}
              />
              <Field
                label="Paragraph One"
                multiline
                value={content.about.description}
                onChange={(v) => update((p) => ({ ...p, about: { ...p.about, description: v } }))}
              />
              <Field
                label="Paragraph Two"
                multiline
                value={content.about.storyParagraphTwo ?? ""}
                onChange={(v) =>
                  update((p) => ({ ...p, about: { ...p.about, storyParagraphTwo: v } }))
                }
              />

              <div className="grid gap-4 md:grid-cols-3 pt-2">
                <Field
                  label="Pillar 01 Title"
                  value={content.about.pillarOneTitle ?? ""}
                  onChange={(v) => update((p) => ({ ...p, about: { ...p.about, pillarOneTitle: v } }))}
                />
                <Field
                  label="Pillar 02 Title"
                  value={content.about.pillarTwoTitle ?? ""}
                  onChange={(v) => update((p) => ({ ...p, about: { ...p.about, pillarTwoTitle: v } }))}
                />
                <Field
                  label="Pillar 03 Title"
                  value={content.about.pillarThreeTitle ?? ""}
                  onChange={(v) => update((p) => ({ ...p, about: { ...p.about, pillarThreeTitle: v } }))}
                />
                <Field
                  label="Pillar 01 Label"
                  value={content.about.pillarOneDesc ?? ""}
                  onChange={(v) => update((p) => ({ ...p, about: { ...p.about, pillarOneDesc: v } }))}
                />
                <Field
                  label="Pillar 02 Label"
                  value={content.about.pillarTwoDesc ?? ""}
                  onChange={(v) => update((p) => ({ ...p, about: { ...p.about, pillarTwoDesc: v } }))}
                />
                <Field
                  label="Pillar 03 Label"
                  value={content.about.pillarThreeDesc ?? ""}
                  onChange={(v) => update((p) => ({ ...p, about: { ...p.about, pillarThreeDesc: v } }))}
                />
              </div>
            </div>
          )}

          {/* FEATURED WORKS */}
          {activeSection === "featured" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#111111] px-5 py-4">
                <p className="text-sm text-[#A3A3A3]">
                  Click any project card to expand &amp; edit its details or upload a new screenshot.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const newId = `work-${Date.now()}`;
                    update((p) => ({
                      ...p,
                      featuredWorks: [
                        {
                          id: newId,
                          title: "New Project Title",
                          subtitle: "Project Subtitle",
                          mediaKind: "image",
                          mediaUrl: "",
                          challenge: "Describe the problem or brief...",
                          research: "Describe your research and discovery...",
                          design: "Describe the design and engineering...",
                          result: "Describe the outcome...",
                          tools: ["Next.js", "TypeScript"],
                          liveUrl: "",
                          githubUrl: "",
                        },
                        ...p.featuredWorks,
                      ],
                    }));
                    setExpandedWorkId(newId);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#FF4D2A] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0A0A0A] hover:bg-[#F5F5F5]"
                >
                  <Plus className="h-4 w-4" /> Add Project
                </button>
              </div>

              {content.featuredWorks.map((work, idx) => {
                const isOpen = expandedWorkId === work.id;
                return (
                  <div
                    key={work.id}
                    className={`rounded-xl border transition-colors ${
                      isOpen
                        ? "border-[#FF4D2A]/40 bg-[#111111]"
                        : "border-white/[0.08] bg-[#111111] hover:border-white/20"
                    }`}
                  >
                    {/* Collapsible Header Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4 md:p-5">
                      <button
                        type="button"
                        onClick={() => setExpandedWorkId(isOpen ? null : work.id)}
                        className="flex min-w-0 flex-1 items-center gap-4 text-left"
                      >
                        <div className="h-12 w-20 shrink-0 overflow-hidden rounded-md border border-white/10 bg-[#0A0A0A]">
                          {work.mediaUrl ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={work.mediaUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                            Project {String(idx + 1).padStart(2, "0")}
                          </p>
                          <h3 className="truncate text-sm md:text-base font-semibold text-[#F5F5F5]">
                            {work.title}
                          </h3>
                          <p className="truncate text-xs text-[#888888]">
                            {work.subtitle}
                          </p>
                        </div>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            update((p) => ({
                              ...p,
                              featuredWorks: moveItem(p.featuredWorks, idx, -1),
                            }))
                          }
                          className="rounded-md border border-white/12 p-1.5 text-[#A3A3A3] hover:text-white disabled:opacity-30"
                          title="Move up"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === content.featuredWorks.length - 1}
                          onClick={() =>
                            update((p) => ({
                              ...p,
                              featuredWorks: moveItem(p.featuredWorks, idx, 1),
                            }))
                          }
                          className="rounded-md border border-white/12 p-1.5 text-[#A3A3A3] hover:text-white disabled:opacity-30"
                          title="Move down"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandedWorkId(isOpen ? null : work.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-white/12 px-2.5 py-1.5 text-xs text-[#D4D4D4] hover:border-[#FF4D2A] hover:text-[#FF4D2A]"
                        >
                          <span>{isOpen ? "Hide" : "Edit"}</span>
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            update((p) => ({
                              ...p,
                              featuredWorks: p.featuredWorks.filter((w) => w.id !== work.id),
                            }))
                          }
                          className="rounded-md border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/10"
                          title="Delete project"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Expanded Editor Body */}
                    {isOpen && (
                      <div className="space-y-6 border-t border-white/[0.08] p-5 md:p-6">
                        <DropzoneMediaField
                          label="Project Screenshot / Cover Image"
                          helperText="Shown in your Featured Works gallery and case study modal."
                          allowVideo
                          url={work.mediaUrl}
                          mediaKind={work.mediaKind}
                          isUploading={uploadingKey === work.id}
                          onUrlChange={(url) =>
                            update((p) => ({
                              ...p,
                              featuredWorks: p.featuredWorks.map((w) =>
                                w.id === work.id ? { ...w, mediaUrl: url } : w,
                              ),
                            }))
                          }
                          onKindChange={(kind) =>
                            update((p) => ({
                              ...p,
                              featuredWorks: p.featuredWorks.map((w) =>
                                w.id === work.id ? { ...w, mediaKind: kind } : w,
                              ),
                            }))
                          }
                          onUpload={async (file) => {
                            const res = await uploadFile(work.id, file);
                            update((p) => ({
                              ...p,
                              featuredWorks: p.featuredWorks.map((w) =>
                                w.id === work.id
                                  ? { ...w, mediaUrl: res.url, mediaKind: res.kind }
                                  : w,
                              ),
                            }));
                          }}
                        />

                        <div className="grid gap-5 md:grid-cols-2">
                          <Field
                            label="Project Title"
                            value={work.title}
                            onChange={(v) =>
                              update((p) => ({
                                ...p,
                                featuredWorks: p.featuredWorks.map((w) =>
                                  w.id === work.id ? { ...w, title: v } : w,
                                ),
                              }))
                            }
                          />
                          <Field
                            label="Subtitle"
                            value={work.subtitle}
                            onChange={(v) =>
                              update((p) => ({
                                ...p,
                                featuredWorks: p.featuredWorks.map((w) =>
                                  w.id === work.id ? { ...w, subtitle: v } : w,
                                ),
                              }))
                            }
                          />
                          <Field
                            label="Live Website URL"
                            placeholder="https://..."
                            value={work.liveUrl ?? ""}
                            onChange={(v) =>
                              update((p) => ({
                                ...p,
                                featuredWorks: p.featuredWorks.map((w) =>
                                  w.id === work.id ? { ...w, liveUrl: v } : w,
                                ),
                              }))
                            }
                          />
                          <Field
                            label="GitHub Repo URL"
                            placeholder="https://github.com/..."
                            value={work.githubUrl ?? ""}
                            onChange={(v) =>
                              update((p) => ({
                                ...p,
                                featuredWorks: p.featuredWorks.map((w) =>
                                  w.id === work.id ? { ...w, githubUrl: v } : w,
                                ),
                              }))
                            }
                          />
                        </div>

                        {/* Full-width readable case study fields */}
                        <div className="space-y-5 border-t border-white/[0.08] pt-5">
                          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#888888]">
                            Case Study Narrative (drag bottom-right corner to resize)
                          </p>
                          <Field
                            label="01 / Challenge"
                            hint="The problem or brief"
                            multiline
                            rows={4}
                            value={work.challenge}
                            onChange={(v) =>
                              update((p) => ({
                                ...p,
                                featuredWorks: p.featuredWorks.map((w) =>
                                  w.id === work.id ? { ...w, challenge: v } : w,
                                ),
                              }))
                            }
                          />
                          <Field
                            label="02 / Research"
                            hint="Discovery & direction"
                            multiline
                            rows={4}
                            value={work.research}
                            onChange={(v) =>
                              update((p) => ({
                                ...p,
                                featuredWorks: p.featuredWorks.map((w) =>
                                  w.id === work.id ? { ...w, research: v } : w,
                                ),
                              }))
                            }
                          />
                          <Field
                            label="03 / Design & Build"
                            hint="Execution & features"
                            multiline
                            rows={5}
                            value={work.design}
                            onChange={(v) =>
                              update((p) => ({
                                ...p,
                                featuredWorks: p.featuredWorks.map((w) =>
                                  w.id === work.id ? { ...w, design: v } : w,
                                ),
                              }))
                            }
                          />
                          <Field
                            label="04 / Result"
                            hint="Outcome & deliverables"
                            multiline
                            rows={4}
                            value={work.result}
                            onChange={(v) =>
                              update((p) => ({
                                ...p,
                                featuredWorks: p.featuredWorks.map((w) =>
                                  w.id === work.id ? { ...w, result: v } : w,
                                ),
                              }))
                            }
                          />
                        </div>

                        <ChipEditor
                          label="Tools & Tech Stack"
                          hint="Type a tool or language and press Enter to add a tag."
                          items={work.tools}
                          onChange={(tools) =>
                            update((p) => ({
                              ...p,
                              featuredWorks: p.featuredWorks.map((w) =>
                                w.id === work.id ? { ...w, tools } : w,
                              ),
                            }))
                          }
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* EXPERIENCE & GALLERIES */}
          {activeSection === "experience" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#111111] px-5 py-4">
                <p className="text-sm text-[#A3A3A3]">
                  Click any role to expand &amp; edit its details or manage gallery images.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const newId = `exp-${Date.now()}`;
                    update((p) => ({
                      ...p,
                      experience: [
                        {
                          id: newId,
                          year: "2026",
                          title: "New Role",
                          organization: "Organization Name",
                          summary: "Describe your work and impact...",
                          gallery: [],
                        },
                        ...p.experience,
                      ],
                    }));
                    setExpandedExpId(newId);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#FF4D2A] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0A0A0A]"
                >
                  <Plus className="h-4 w-4" /> Add Role
                </button>
              </div>

              {content.experience.map((exp, idx) => {
                const isOpen = expandedExpId === exp.id;
                return (
                  <div
                    key={exp.id}
                    className={`rounded-xl border transition-colors ${
                      isOpen
                        ? "border-[#FF4D2A]/40 bg-[#111111]"
                        : "border-white/[0.08] bg-[#111111] hover:border-white/20"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 p-4 md:p-5">
                      <button
                        type="button"
                        onClick={() => setExpandedExpId(isOpen ? null : exp.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF4D2A]">
                          {String(idx + 1).padStart(2, "0")} / {exp.year}
                        </p>
                        <h3 className="truncate text-sm md:text-base font-semibold text-[#F5F5F5]">
                          {exp.title}
                        </h3>
                        <p className="truncate text-xs text-[#888888]">
                          {exp.organization} · {exp.gallery.length} gallery images
                        </p>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setExpandedExpId(isOpen ? null : exp.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-white/12 px-2.5 py-1.5 text-xs text-[#D4D4D4] hover:border-[#FF4D2A] hover:text-[#FF4D2A]"
                        >
                          <span>{isOpen ? "Hide" : "Edit"}</span>
                          {isOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            update((p) => ({
                              ...p,
                              experience: p.experience.filter((e) => e.id !== exp.id),
                            }))
                          }
                          className="rounded-md border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/10"
                          title="Remove role"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="space-y-5 border-t border-white/[0.08] p-5 md:p-6">

                  <div className="grid gap-4 md:grid-cols-3">
                    <Field
                      label="Date Range"
                      value={exp.year}
                      onChange={(v) =>
                        update((p) => ({
                          ...p,
                          experience: p.experience.map((e) =>
                            e.id === exp.id ? { ...e, year: v } : e,
                          ),
                        }))
                      }
                    />
                    <Field
                      label="Role Title"
                      value={exp.title}
                      onChange={(v) =>
                        update((p) => ({
                          ...p,
                          experience: p.experience.map((e) =>
                            e.id === exp.id ? { ...e, title: v } : e,
                          ),
                        }))
                      }
                    />
                    <Field
                      label="Organization"
                      value={exp.organization}
                      onChange={(v) =>
                        update((p) => ({
                          ...p,
                          experience: p.experience.map((e) =>
                            e.id === exp.id ? { ...e, organization: v } : e,
                          ),
                        }))
                      }
                    />
                  </div>

                  <Field
                    label="Summary"
                    multiline
                    value={exp.summary}
                    onChange={(v) =>
                      update((p) => ({
                        ...p,
                        experience: p.experience.map((e) =>
                          e.id === exp.id ? { ...e, summary: v } : e,
                        ),
                      }))
                    }
                  />

                  <div className="space-y-3 border-t border-white/[0.08] pt-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#D4D4D4]">
                        Work Gallery ({exp.gallery.length} items)
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          update((p) => ({
                            ...p,
                            experience: p.experience.map((e) =>
                              e.id === exp.id
                                ? {
                                    ...e,
                                    gallery: [
                                      {
                                        id: `gal-${Date.now()}`,
                                        mediaKind: "image",
                                        mediaUrl: "",
                                        caption: "New Artwork",
                                        category: "Client Designs",
                                      },
                                      ...e.gallery,
                                    ],
                                  }
                                : e,
                            ),
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded border border-[#FF4D2A]/50 px-2.5 py-1 text-xs text-[#FF4D2A] hover:bg-[#FF4D2A] hover:text-[#0A0A0A]"
                      >
                        <Plus className="h-3 w-3" /> Add Gallery Image
                      </button>
                    </div>

                    {exp.gallery.slice(0, 6).map((g) => (
                      <div
                        key={g.id}
                        className="space-y-2 rounded-md border border-white/[0.08] bg-[#0A0A0A] p-3"
                      >
                        <DropzoneMediaField
                          label={g.caption || "Gallery Asset"}
                          url={g.mediaUrl}
                          mediaKind={g.mediaKind}
                          allowVideo
                          isUploading={uploadingKey === g.id}
                          onUrlChange={(url) =>
                            update((p) => ({
                              ...p,
                              experience: p.experience.map((e) =>
                                e.id === exp.id
                                  ? {
                                      ...e,
                                      gallery: e.gallery.map((x) =>
                                        x.id === g.id ? { ...x, mediaUrl: url } : x,
                                      ),
                                    }
                                  : e,
                              ),
                            }))
                          }
                          onUpload={async (file) => {
                            const res = await uploadFile(g.id, file);
                            update((p) => ({
                              ...p,
                              experience: p.experience.map((e) =>
                                e.id === exp.id
                                  ? {
                                      ...e,
                                      gallery: e.gallery.map((x) =>
                                        x.id === g.id
                                          ? { ...x, mediaUrl: res.url, mediaKind: res.kind }
                                          : x,
                                      ),
                                    }
                                  : e,
                              ),
                            }))
                          }}
                        />
                        <div className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
                          <Field
                            label="Caption"
                            value={g.caption}
                            onChange={(v) =>
                              update((p) => ({
                                ...p,
                                experience: p.experience.map((e) =>
                                  e.id === exp.id
                                    ? {
                                        ...e,
                                        gallery: e.gallery.map((x) =>
                                          x.id === g.id ? { ...x, caption: v } : x,
                                        ),
                                      }
                                    : e,
                                ),
                              }))
                            }
                          />
                          <Field
                            label="Category"
                            value={g.category ?? ""}
                            onChange={(v) =>
                              update((p) => ({
                                ...p,
                                experience: p.experience.map((e) =>
                                  e.id === exp.id
                                    ? {
                                        ...e,
                                        gallery: e.gallery.map((x) =>
                                          x.id === g.id ? { ...x, category: v } : x,
                                        ),
                                      }
                                    : e,
                                ),
                              }))
                            }
                          />
                          <button
                            type="button"
                            onClick={() =>
                              update((p) => ({
                                ...p,
                                experience: p.experience.map((e) =>
                                  e.id === exp.id
                                    ? { ...e, gallery: e.gallery.filter((x) => x.id !== g.id) }
                                    : e,
                                ),
                              }))
                            }
                            className="self-end rounded-md border border-red-500/30 px-3 py-2.5 text-xs text-red-400 hover:bg-red-500/10"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                    {exp.gallery.length > 6 && (
                      <p className="text-xs text-[#888888]">
                        Showing first 6 of {exp.gallery.length} gallery images to keep the editor snappy. Newly added items always appear at the top.
                      </p>
                    )}
                  </div>
                </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* EDUCATION & CERTIFICATIONS */}
          {activeSection === "education" && (
            <div className="space-y-6">
              <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#111111] p-6">
                <h2 className="text-sm font-semibold text-[#F5F5F5]">Education Entries</h2>
                {content.education.map((edu) => (
                  <div key={edu.id} className="space-y-3 rounded-md border border-white/[0.08] bg-[#0C0C0C] p-4">
                    <div className="grid gap-3 md:grid-cols-3">
                      <Field
                        label="Year"
                        value={edu.year}
                        onChange={(v) =>
                          update((p) => ({
                            ...p,
                            education: p.education.map((x) =>
                              x.id === edu.id ? { ...x, year: v } : x,
                            ),
                          }))
                        }
                      />
                      <Field
                        label="Degree / Program"
                        value={edu.degree}
                        onChange={(v) =>
                          update((p) => ({
                            ...p,
                            education: p.education.map((x) =>
                              x.id === edu.id ? { ...x, degree: v } : x,
                            ),
                          }))
                        }
                      />
                      <Field
                        label="Institution"
                        value={edu.institution}
                        onChange={(v) =>
                          update((p) => ({
                            ...p,
                            education: p.education.map((x) =>
                              x.id === edu.id ? { ...x, institution: v } : x,
                            ),
                          }))
                        }
                      />
                    </div>
                    <Field
                      label="Summary"
                      multiline
                      rows={2}
                      value={edu.summary}
                      onChange={(v) =>
                        update((p) => ({
                          ...p,
                          education: p.education.map((x) =>
                            x.id === edu.id ? { ...x, summary: v } : x,
                          ),
                        }))
                      }
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#111111] p-6">
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-[#FF4D2A]" />
                  <h2 className="text-sm font-semibold text-[#F5F5F5]">
                    Certifications ({content.certifications.length})
                  </h2>
                </div>
                {content.certifications.map((cert) => (
                  <div key={cert.id} className="space-y-3 rounded-md border border-white/[0.08] bg-[#0C0C0C] p-4">
                    <DropzoneMediaField
                      label={`Certificate Image — ${cert.name}`}
                      url={cert.imageUrl ?? ""}
                      isUploading={uploadingKey === cert.id}
                      onUrlChange={(url) =>
                        update((p) => ({
                          ...p,
                          certifications: p.certifications.map((c) =>
                            c.id === cert.id ? { ...c, imageUrl: url } : c,
                          ),
                        }))
                      }
                      onUpload={async (file) => {
                        const res = await uploadFile(cert.id, file);
                        update((p) => ({
                          ...p,
                          certifications: p.certifications.map((c) =>
                            c.id === cert.id ? { ...c, imageUrl: res.url } : c,
                          ),
                        }));
                      }}
                    />
                    <div className="grid gap-3 md:grid-cols-3">
                      <Field
                        label="Certificate Name"
                        value={cert.name}
                        onChange={(v) =>
                          update((p) => ({
                            ...p,
                            certifications: p.certifications.map((c) =>
                              c.id === cert.id ? { ...c, name: v } : c,
                            ),
                          }))
                        }
                      />
                      <Field
                        label="Issuer"
                        value={cert.issuer}
                        onChange={(v) =>
                          update((p) => ({
                            ...p,
                            certifications: p.certifications.map((c) =>
                              c.id === cert.id ? { ...c, issuer: v } : c,
                            ),
                          }))
                        }
                      />
                      <Field
                        label="Year"
                        value={cert.year}
                        onChange={(v) =>
                          update((p) => ({
                            ...p,
                            certifications: p.certifications.map((c) =>
                              c.id === cert.id ? { ...c, year: v } : c,
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TOOLBOX & SKILLS */}
          {activeSection === "toolbox" && (
            <div className="space-y-5">
              <ChipEditor
                label="01 / Visual Design"
                hint="Identity, typography, design tools & art direction skills."
                items={content.toolbox.design}
                onChange={(items) => update((p) => ({ ...p, toolbox: { ...p.toolbox, design: items } }))}
              />
              <ChipEditor
                label="02 / Development"
                hint="Languages, frameworks, databases & architecture."
                items={content.toolbox.development}
                onChange={(items) =>
                  update((p) => ({ ...p, toolbox: { ...p.toolbox, development: items } }))
                }
              />
              <ChipEditor
                label="03 / Creative Technology"
                hint="Motion, interaction libraries & AI workflows."
                items={content.toolbox.learning}
                onChange={(items) =>
                  update((p) => ({ ...p, toolbox: { ...p.toolbox, learning: items } }))
                }
              />
            </div>
          )}

          {/* SERVICES */}
          {activeSection === "services" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    update((p) => ({
                      ...p,
                      services: [
                        ...p.services,
                        { id: `srv-${Date.now()}`, title: "New Service", description: "Describe what you deliver." },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-2 rounded-md bg-[#FF4D2A] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#0A0A0A]"
                >
                  <Plus className="h-4 w-4" /> Add Service
                </button>
              </div>
              {content.services.map((srv, idx) => (
                <div key={srv.id} className="space-y-3 rounded-lg border border-white/[0.1] bg-[#111111] p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[#FF4D2A]">
                      Service {String(idx + 1).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        update((p) => ({
                          ...p,
                          services: p.services.filter((s) => s.id !== srv.id),
                        }))
                      }
                      className="text-xs text-red-400 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                  <Field
                    label="Title"
                    value={srv.title}
                    onChange={(v) =>
                      update((p) => ({
                        ...p,
                        services: p.services.map((s) => (s.id === srv.id ? { ...s, title: v } : s)),
                      }))
                    }
                  />
                  <Field
                    label="Description"
                    multiline
                    rows={2}
                    value={srv.description}
                    onChange={(v) =>
                      update((p) => ({
                        ...p,
                        services: p.services.map((s) =>
                          s.id === srv.id ? { ...s, description: v } : s,
                        ),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {/* STATS & NUMBERS */}
          {activeSection === "numbers" && (
            <div className="grid gap-4 rounded-lg border border-white/[0.08] bg-[#111111] p-6 sm:grid-cols-2">
              {content.numbers.map((num) => (
                <div key={num.id} className="space-y-3 rounded-md border border-white/[0.08] bg-[#0C0C0C] p-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wider text-[#D4D4D4]">
                        Value
                      </label>
                      <input
                        type="number"
                        value={num.value}
                        onChange={(e) =>
                          update((p) => ({
                            ...p,
                            numbers: p.numbers.map((n) =>
                              n.id === num.id ? { ...n, value: Number(e.target.value) || 0 } : n,
                            ),
                          }))
                        }
                        className="w-full rounded-md border border-white/12 bg-[#0A0A0A] px-3 py-2 text-sm text-[#F5F5F5] focus:border-[#FF4D2A] focus:outline-none"
                      />
                    </div>
                    <Field
                      label="Suffix"
                      placeholder="+ or %"
                      value={num.suffix ?? ""}
                      onChange={(v) =>
                        update((p) => ({
                          ...p,
                          numbers: p.numbers.map((n) => (n.id === num.id ? { ...n, suffix: v } : n)),
                        }))
                      }
                    />
                  </div>
                  <Field
                    label="Label"
                    value={num.label}
                    onChange={(v) =>
                      update((p) => ({
                        ...p,
                        numbers: p.numbers.map((n) => (n.id === num.id ? { ...n, label: v } : n)),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          )}

          {/* CONTACT & SOCIALS */}
          {activeSection === "contact" && (
            <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#111111] p-6">
              <Field
                label="Headline"
                value={content.contact.title}
                onChange={(v) => update((p) => ({ ...p, contact: { ...p.contact, title: v } }))}
              />
              <Field
                label="Description"
                multiline
                rows={2}
                value={content.contact.description}
                onChange={(v) => update((p) => ({ ...p, contact: { ...p.contact, description: v } }))}
              />
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  label="Email"
                  value={content.contact.email}
                  onChange={(v) => update((p) => ({ ...p, contact: { ...p.contact, email: v } }))}
                />
                <Field
                  label="Phone"
                  value={content.contact.phone}
                  onChange={(v) => update((p) => ({ ...p, contact: { ...p.contact, phone: v } }))}
                />
                <Field
                  label="Location"
                  value={content.contact.location}
                  onChange={(v) => update((p) => ({ ...p, contact: { ...p.contact, location: v } }))}
                />
                <Field
                  label="Instagram URL"
                  value={content.contact.instagramUrl ?? ""}
                  onChange={(v) => update((p) => ({ ...p, contact: { ...p.contact, instagramUrl: v } }))}
                />
                <Field
                  label="LinkedIn URL"
                  value={content.contact.linkedinUrl ?? ""}
                  onChange={(v) => update((p) => ({ ...p, contact: { ...p.contact, linkedinUrl: v } }))}
                />
                <Field
                  label="WhatsApp URL"
                  value={content.contact.whatsappUrl ?? ""}
                  onChange={(v) => update((p) => ({ ...p, contact: { ...p.contact, whatsappUrl: v } }))}
                />
                <Field
                  label="GitHub URL"
                  value={content.contact.githubUrl ?? ""}
                  onChange={(v) => update((p) => ({ ...p, contact: { ...p.contact, githubUrl: v } }))}
                />
                <Field
                  label="Behance URL"
                  value={content.contact.behanceUrl ?? ""}
                  onChange={(v) => update((p) => ({ ...p, contact: { ...p.contact, behanceUrl: v } }))}
                />
              </div>
            </div>
          )}

          {/* FOOTER */}
          {activeSection === "footer" && (
            <div className="space-y-4 rounded-lg border border-white/[0.08] bg-[#111111] p-6">
              <Field
                label="Footer Line One"
                value={content.footer.lineOne}
                onChange={(v) => update((p) => ({ ...p, footer: { ...p.footer, lineOne: v } }))}
              />
              <Field
                label="Footer Line Two"
                value={content.footer.lineTwo}
                onChange={(v) => update((p) => ({ ...p, footer: { ...p.footer, lineTwo: v } }))}
              />
              <Field
                label="Footer Credit"
                value={content.footer.credit}
                onChange={(v) => update((p) => ({ ...p, footer: { ...p.footer, credit: v } }))}
              />
            </div>
          )}

          {/* SECURITY & ACCOUNT */}
          {activeSection === "settings" && (
            <div className="grid gap-6 md:grid-cols-2">
              <form
                onSubmit={(e) => void handlePasswordSubmit(e)}
                className="space-y-4 rounded-lg border border-white/[0.08] bg-[#111111] p-6"
              >
                <h2 className="text-sm font-semibold text-[#F5F5F5]">Change Password</h2>
                <input
                  type="password"
                  required
                  placeholder="Current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-md border border-white/12 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#FF4D2A] focus:outline-none"
                />
                <input
                  type="password"
                  required
                  placeholder="New password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-md border border-white/12 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#FF4D2A] focus:outline-none"
                />
                <input
                  type="password"
                  required
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-md border border-white/12 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#FF4D2A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-md bg-[#FF4D2A] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0A0A0A]"
                >
                  Update Password
                </button>
                {passwordMsg && <p className="text-xs text-[#A3A3A3]">{passwordMsg}</p>}
              </form>

              <form
                onSubmit={(e) => void handleEmailSubmit(e)}
                className="space-y-4 rounded-lg border border-white/[0.08] bg-[#111111] p-6"
              >
                <h2 className="text-sm font-semibold text-[#F5F5F5]">Change Admin Email</h2>
                <input
                  type="password"
                  required
                  placeholder="Current password"
                  value={emailPassword}
                  onChange={(e) => setEmailPassword(e.target.value)}
                  className="w-full rounded-md border border-white/12 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#FF4D2A] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  placeholder="New email address"
                  value={nextEmail}
                  onChange={(e) => setNextEmail(e.target.value)}
                  className="w-full rounded-md border border-white/12 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#FF4D2A] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="OTP verification code"
                  value={emailOtp}
                  onChange={(e) => setEmailOtp(e.target.value)}
                  className="w-full rounded-md border border-white/12 bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-[#F5F5F5] focus:border-[#FF4D2A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full rounded-md bg-[#FF4D2A] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0A0A0A]"
                >
                  Update Email
                </button>
                {emailMsg && <p className="text-xs text-[#A3A3A3]">{emailMsg}</p>}
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
