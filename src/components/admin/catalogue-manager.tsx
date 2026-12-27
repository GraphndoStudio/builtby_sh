"use client";

import { useRef, useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type { CatalogueDatabase, CatalogueItem } from "@/types/catalogue";

function makeShortSlug() {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  let out = "";
  for (let i = 0; i < 8; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

interface CatalogueManagerProps {
  db: CatalogueDatabase;
  onSaveDb: (next: CatalogueDatabase, message: string) => Promise<void>;
  saving: boolean;
}

function formatBytes(bytes: number) {
  if (!bytes) return "—";
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const inputCls =
  "w-full rounded-xl border border-white/[0.11] bg-[#0B0710] px-3.5 py-2.5 text-sm text-[#F8F5FA] placeholder-[#6B5A78] shadow-inner shadow-black/20 transition-all focus:border-fuchsia-400/70 focus:bg-[#0E0815] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20";

export function CatalogueManager({ db, onSaveDb, saving }: CatalogueManagerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [title, setTitle] = useState("GRAPHNDO Service Catalogue 2026");
  const [subtitle, setSubtitle] = useState("Design, Identity & Web Engineering");
  const [description, setDescription] = useState(
    "Explore our complete creative services, capabilities, and production packages.",
  );

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://builtby-sh.vercel.app";

  const getItemUrl = (item?: CatalogueItem | null) =>
    item ? `${origin}/catalogue/${item.slug || item.id}` : `${origin}/catalogue`;

  const copyText = (id: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId((p) => (p === id ? null : p)), 2200);
  };

  const handleFileUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/invoices/catalogue", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        url?: string;
        fileName?: string;
        fileKind?: "pdf" | "image";
        fileSizeBytes?: number;
        message?: string;
      };
      if (!res.ok || !data.url) {
        setUploadError(data.message ?? "Upload failed.");
        return;
      }

      const newItem: CatalogueItem = {
        id: `cat-${Date.now()}`,
        slug: makeShortSlug(),
        title: title.trim() || file.name.replace(/\.[^.]+$/, ""),
        subtitle: subtitle.trim(),
        description: description.trim(),
        fileUrl: data.url,
        fileName: data.fileName ?? file.name,
        fileKind: data.fileKind ?? "pdf",
        fileSizeBytes: data.fileSizeBytes ?? file.size,
        isPublic: true,
        allowDownload: true,
        updatedAt: new Date().toISOString(),
      };

      const nextDb: CatalogueDatabase = {
        activeId: newItem.id,
        items: [newItem, ...db.items],
      };
      await onSaveDb(nextDb, "Catalogue uploaded & published to /catalogue!");
    } catch {
      setUploadError("Network error during upload.");
    } finally {
      setUploading(false);
    }
  };

  const setActive = (id: string) =>
    void onSaveDb({ ...db, activeId: id }, "Set as active public catalogue!");

  const togglePublic = (id: string) => {
    const items = db.items.map((it) =>
      it.id === id ? { ...it, isPublic: !it.isPublic, updatedAt: new Date().toISOString() } : it,
    );
    void onSaveDb({ ...db, items }, "Updated public visibility");
  };

  const toggleDownload = (id: string) => {
    const items = db.items.map((it) =>
      it.id === id
        ? { ...it, allowDownload: !it.allowDownload, updatedAt: new Date().toISOString() }
        : it,
    );
    void onSaveDb({ ...db, items }, "Updated download permission");
  };

  const rotateSlug = (id: string) => {
    const nextSlug = makeShortSlug();
    const items = db.items.map((it) =>
      it.id === id ? { ...it, slug: nextSlug, updatedAt: new Date().toISOString() } : it,
    );
    void onSaveDb({ ...db, items }, "Generated a new secret link!");
  };

  const deleteItem = (id: string) => {
    const items = db.items.filter((it) => it.id !== id);
    const activeId = db.activeId === id ? (items[0]?.id ?? null) : db.activeId;
    void onSaveDb({ activeId, items }, "Deleted catalogue");
  };

  const activeItem = db.items.find((i) => i.id === db.activeId) ?? db.items[0] ?? null;
  const activeUrl = getItemUrl(activeItem);

  return (
    <div className="space-y-5">
      {/* Public Share Link Banner */}
      <div className="rounded-2xl border border-fuchsia-400/25 bg-gradient-to-r from-[#231032] via-[#150b20] to-[#0d0714] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-fuchsia-300">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  activeItem?.isPublic ? "bg-emerald-400 animate-pulse" : "bg-amber-400"
                }`}
              />
              {activeItem?.isPublic ? "Public Catalogue Live" : "No Live Catalogue"}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-white">
              Shareable Public Catalogue Link
            </h2>
            <p className="text-xs text-[#b9a7c8]">
              Completely separate from your Admin &amp; Studio links — clients can view without logging in.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!activeItem}
              onClick={() => copyText("active", activeUrl)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.12] disabled:opacity-40"
            >
              {copiedId === "active" ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedId === "active" ? "Copied Link!" : "Copy Secret Link"}</span>
            </button>
            {activeItem && (
              <>
                <button
                  type="button"
                  onClick={() => rotateSlug(activeItem.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-[#d8c8e6] hover:text-white"
                  title="Generate a new secret URL (old link stops working)"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Rotate
                </button>
                <a
                  href={activeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  <span>Open Link</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#09060d] px-3.5 py-2">
          <code className="flex-1 truncate font-mono text-xs text-fuchsia-200">{activeUrl}</code>
        </div>
      </div>

      {/* Upload New Catalogue Card */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#120b18] p-5 space-y-4">
        <div className="border-b border-white/[0.07] pb-3">
          <h3 className="text-sm font-semibold text-white">Upload New Catalogue</h3>
          <p className="text-xs text-[#9b89aa]">
            Upload a PDF (recommended) or image file up to 100MB. It publishes automatically as your active catalogue.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#e6dceb]">Catalogue Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#e6dceb]">Subtitle / Tagline</label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="space-y-1 sm:col-span-2">
            <label className="text-xs font-semibold text-[#e6dceb]">Short Description (optional)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        {/* Drag & Drop Upload Box */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            void handleFileUpload(e.dataTransfer.files?.[0]);
          }}
          className={`flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
            dragging
              ? "border-fuchsia-400 bg-fuchsia-500/10"
              : "border-white/15 bg-[#0B0710] hover:border-fuchsia-400/50"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              void handleFileUpload(file);
            }}
          />

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-fuchsia-500/15 text-fuchsia-300">
            {uploading ? (
              <Loader2 className="h-6 w-6 animate-spin" />
            ) : (
              <UploadCloud className="h-6 w-6" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">
              {uploading
                ? "Uploading to Vercel Blob..."
                : dragging
                  ? "Drop your catalogue file here"
                  : "Drag & drop your PDF or image catalogue"}
            </p>
            <p className="mt-1 text-xs text-[#9b89aa]">PDF, PNG, JPG, or WebP · Max 100MB</p>
          </div>

          <button
            type="button"
            disabled={uploading || saving}
            onClick={() => inputRef.current?.click()}
            className="rounded-xl bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-fuchsia-900/30 hover:opacity-95 disabled:opacity-50"
          >
            Choose File from Device
          </button>

          {uploadError && <p className="text-xs font-medium text-red-400">{uploadError}</p>}
        </div>
      </section>

      {/* Uploaded Catalogues Library */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#120b18] p-5 space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#c792da]">
          Uploaded Catalogues ({db.items.length})
        </h3>

        {db.items.length === 0 ? (
          <p className="py-8 text-center text-xs text-[#8d7c98]">
            No catalogues uploaded yet. Drop a PDF above to publish your public link!
          </p>
        ) : (
          <div className="space-y-3">
            {db.items.map((item) => {
              const isActive = db.activeId === item.id;
              return (
                <div
                  key={item.id}
                  className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
                    isActive
                      ? "border-fuchsia-400/50 bg-fuchsia-500/[0.07]"
                      : "border-white/[0.08] bg-[#0B0710]"
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-fuchsia-300">
                      {item.fileKind === "pdf" ? (
                        <FileText className="h-5 w-5" />
                      ) : (
                        <ImageIcon className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-white">
                          {item.title}
                        </p>
                        {isActive && (
                          <span className="rounded-full bg-fuchsia-500/20 px-2 py-0.5 text-[10px] font-semibold text-fuchsia-300">
                            Active
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            item.isPublic
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-white/10 text-[#9b89aa]"
                          }`}
                        >
                          {item.isPublic ? "Public" : "Hidden"}
                        </span>
                      </div>
                      <p className="truncate text-xs text-[#9b89aa]">
                        {item.fileName} · {formatBytes(item.fileSizeBytes)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => setActive(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] text-white hover:border-fuchsia-400"
                      >
                        <Star className="h-3 w-3" /> Set Live
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => togglePublic(item.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] text-[#d8c8e6] hover:text-white"
                      title="Toggle public visibility"
                    >
                      {item.isPublic ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                      <span>{item.isPublic ? "Hide" : "Show"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleDownload(item.id)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] ${
                        item.allowDownload
                          ? "border-emerald-400/30 text-emerald-300"
                          : "border-white/15 text-[#9b89aa]"
                      }`}
                      title="Toggle PDF download button"
                    >
                      <Download className="h-3 w-3" />
                      <span>{item.allowDownload ? "DL On" : "DL Off"}</span>
                    </button>
                    <a
                      href={getItemUrl(item)}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-lg border border-white/15 p-1.5 text-[#d8c8e6] hover:text-white"
                      title="Open secret link"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => copyText(item.id, getItemUrl(item))}
                      className="rounded-lg border border-white/15 p-1.5 text-[#d8c8e6] hover:text-white"
                      title="Copy secret link"
                    >
                      {copiedId === item.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      className="rounded-lg border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/10"
                      title="Delete catalogue"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
