"use client";

import { useCallback, useState } from "react";
import {
  Eye,
  FilePlus2,
  Globe,
  Mail,
  Phone,
  Printer,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { LetterheadRecord } from "@/types/documents";
import { GraphndoMark } from "./graphndo-logo";
import { ResponsiveA4Scale } from "./responsive-a4-scale";

interface LetterheadGeneratorProps {
  items: LetterheadRecord[];
  active: LetterheadRecord;
  onChangeActive: (next: LetterheadRecord) => void;
  onSave: (record: LetterheadRecord) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  saving: boolean;
}

const inputCls =
  "w-full rounded-xl border border-white/[0.11] bg-[#0B0710] px-3.5 py-2.5 text-sm text-[#F8F5FA] placeholder-[#6B5A78] shadow-inner shadow-black/20 transition-all focus:border-fuchsia-400/70 focus:bg-[#0E0815] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20";

function A4LetterheadSheet({ record }: { record: LetterheadRecord }) {
  const paragraphs = record.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="print-sheet relative flex min-h-[297mm] w-[210mm] shrink-0 flex-col justify-between overflow-hidden bg-[#fffbfc] text-[#110c17] shadow-2xl">
      {/* Diagonal GD watermark bottom-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -right-12 grid rotate-[-30deg] grid-cols-3 gap-6 opacity-[0.045]"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <GraphndoMark key={i} className="h-14 w-auto" color="#31122e" />
        ))}
      </div>

      <div className="relative z-10 px-[16mm] pt-[14mm]">
        {/* Header: GD mark left, Studio info right */}
        <div className="flex items-start justify-between gap-6">
          <div className="flex flex-col items-start">
            <GraphndoMark className="h-12 w-auto" color="#31122e" />
            <p className="mt-1 text-[11px] font-bold tracking-[0.22em] text-[#31122e]">
              GRAPHNDO
            </p>
            <p className="text-[8px] tracking-[0.08em] text-[#645c67]">
              Design &amp; Creative studio
            </p>
          </div>

          <div className="space-y-1 text-right text-[10.5px] leading-snug text-[#4b3f50]">
            <p>Athikaari vayal, Gudalur post,</p>
            <p>The Nilgiris - 643212</p>
            <p className="flex items-center justify-end gap-1.5 pt-1">
              <span>+91 93633 19599</span>
              <Phone className="h-3 w-3 text-[#31122e]" />
            </p>
            <p className="flex items-center justify-end gap-1.5">
              <span>studio.graphndo@gmail.com</span>
              <Mail className="h-3 w-3 text-[#31122e]" />
            </p>
            <p className="flex items-center justify-end gap-1.5">
              <span>www.graphndo.com</span>
              <Globe className="h-3 w-3 text-[#31122e]" />
            </p>
          </div>
        </div>

        {/* Signature two-tone rule (#31122e → #9056a2) */}
        <div className="mt-7 flex h-[2.5px] w-full overflow-hidden">
          <div className="w-[24%] bg-[#31122e]" />
          <div className="w-[76%] bg-[#9056a2]" />
        </div>

        {/* Recipient & Date */}
        <div className="mt-12 flex items-start justify-between gap-6">
          <div className="space-y-0.5">
            <p className="text-xs text-[#645c67]">To:</p>
            <p className="text-lg font-bold text-[#110c17]">
              {record.recipientName || "Client Name"}
            </p>
            <p className="whitespace-pre-line text-xs text-[#645c67]">
              {record.recipientAddress || "Client Address"}
            </p>
          </div>
          <p className="text-xs font-bold text-[#110c17]">{record.date}</p>
        </div>

        {/* Letter Body */}
        <div className="mt-10 space-y-5 text-[13px] leading-[1.7] text-[#2a222d]">
          <p className="font-semibold text-[#110c17]">{record.salutation}</p>
          {paragraphs.map((para, i) => (
            <p key={i} className="whitespace-pre-line">
              {para}
            </p>
          ))}
        </div>

        {/* Signature Sign-off */}
        <div className="mt-12 space-y-2">
          <p className="text-sm font-bold text-[#110c17]">{record.signOff}</p>
          <p
            className="text-3xl text-[#31122e]/80 leading-none py-1"
            style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: "italic" }}
          >
            {record.senderName.toLowerCase()}
          </p>
          <div>
            <p className="text-xs font-semibold text-[#110c17]">{record.senderName}</p>
            <p className="text-[10px] tracking-[0.14em] uppercase text-[#645c67]">
              {record.senderRole}
            </p>
          </div>
        </div>
      </div>

      {/* Exact 4-block plum-to-orchid footer bar */}
      <div className="relative z-10 mt-14 grid h-[10px] w-full grid-cols-5">
        <div className="bg-[#9056a2]" />
        <div className="bg-[#7b418e]" />
        <div className="bg-[#643076]" />
        <div className="bg-[#31122e]" />
        <div className="bg-[#9056a2]" />
      </div>
    </div>
  );
}

export function LetterheadGenerator({
  items,
  active,
  onChangeActive,
  onSave,
  onDelete,
  saving,
}: LetterheadGeneratorProps) {
  const [previewOpen, setPreviewOpen] = useState(false);

  const handlePrint = useCallback(() => {
    const prev = document.title;
    const safeClient = (active.recipientName || "Client").trim();
    document.title = `GRAPHNDO Letterhead — ${safeClient}`;
    const restore = () => {
      document.title = prev;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
    setTimeout(restore, 1500);
  }, [active.recipientName]);

  const handleNew = () => {
    onChangeActive({
      id: `ltr-${Date.now()}`,
      date: new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      recipientName: "",
      recipientAddress: "",
      salutation: "Dear Client,",
      body: "",
      signOff: "Regards,",
      senderName: "Sharukh",
      senderRole: "CREATIVE DIRECTOR",
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Hidden Print-Only Copy */}
      <div className="print-only">
        <A4LetterheadSheet record={active} />
      </div>

      {/* Top Action Strip */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#9056a2]/30 bg-gradient-to-r from-[#22122b] to-[#170e1f] px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c792da]">
            Official GRAPHNDO Letterhead
          </p>
          <p className="text-sm text-[#e6dceb]">
            To: {active.recipientName || "New Recipient"} · {active.date}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleNew}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#9056a2]/40 px-3 py-2 text-xs text-white hover:bg-[#31122e]"
          >
            <FilePlus2 className="h-3.5 w-3.5" /> New
          </button>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#fffbfc] px-4 py-2 text-xs font-bold text-[#31122e]"
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </button>
          <button
            type="button"
            onClick={() => void onSave(active)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#9056a2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a667ba] disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Editor Card */}
      <div className="no-print space-y-4 rounded-2xl border border-[#9056a2]/25 bg-[#160e1d] p-5 md:p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Recipient Name</label>
            <input
              type="text"
              value={active.recipientName}
              onChange={(e) => onChangeActive({ ...active, recipientName: e.target.value })}
              placeholder="Client / Organization"
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Date</label>
            <input
              type="text"
              value={active.date}
              onChange={(e) => onChangeActive({ ...active, date: e.target.value })}
              placeholder="27 Sep, 2026"
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-[#e6dceb]">Recipient Address</label>
            <input
              type="text"
              value={active.recipientAddress}
              onChange={(e) => onChangeActive({ ...active, recipientAddress: e.target.value })}
              placeholder="Town, District - Pincode"
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-[#e6dceb]">Salutation</label>
            <input
              type="text"
              value={active.salutation}
              onChange={(e) => onChangeActive({ ...active, salutation: e.target.value })}
              placeholder="Dear Client,"
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-semibold text-[#e6dceb]">
              Letter Body (separate paragraphs with a blank line)
            </label>
            <textarea
              rows={9}
              value={active.body}
              onChange={(e) => onChangeActive({ ...active, body: e.target.value })}
              placeholder="Write your official letter content here..."
              className={`${inputCls} resize-y leading-relaxed`}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Sign-Off</label>
            <input
              type="text"
              value={active.signOff}
              onChange={(e) => onChangeActive({ ...active, signOff: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Sender Name &amp; Role</label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={active.senderName}
                onChange={(e) => onChangeActive({ ...active, senderName: e.target.value })}
                className={inputCls}
              />
              <input
                type="text"
                value={active.senderRole}
                onChange={(e) => onChangeActive({ ...active, senderRole: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Saved Letterheads History */}
      <div className="no-print space-y-3 rounded-2xl border border-[#9056a2]/25 bg-[#160e1d] p-5">
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#c792da]">
          Saved Letterheads ({items.length})
        </h3>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[#9056a2]/25 bg-[#110c17] px-3.5 py-2.5"
            >
              <button
                type="button"
                onClick={() => onChangeActive(item)}
                className="min-w-0 flex-1 text-left"
              >
                <p className="truncate text-sm font-semibold text-white">
                  {item.recipientName || "Untitled Letter"}
                </p>
                <p className="text-xs text-[#9b88a7]">{item.date}</p>
              </button>
              <button
                type="button"
                onClick={() => void onDelete(item.id)}
                className="text-red-400/70 hover:text-red-300"
                title="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Full-Screen Preview Modal */}
      {previewOpen && (
        <div className="no-print fixed inset-0 z-50 flex flex-col bg-[#0d0812]/95 backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-[#9056a2]/25 bg-[#160e1d] px-4 py-3 md:px-6">
            <p className="text-sm font-semibold text-white">
              Letterhead Preview — {active.recipientName || "Client"}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#9056a2] px-4 py-2 text-xs font-semibold text-white"
              >
                <Printer className="h-3.5 w-3.5" /> Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg border border-white/20 p-2 text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-4 md:p-8">
            <ResponsiveA4Scale>
              <A4LetterheadSheet record={active} />
            </ResponsiveA4Scale>
          </div>
        </div>
      )}
    </div>
  );
}
