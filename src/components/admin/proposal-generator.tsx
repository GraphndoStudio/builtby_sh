"use client";

import { useCallback, useState } from "react";
import {
  ArrowUpRight,
  Eye,
  FilePlus2,
  Plus,
  Printer,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { ProposalRecord } from "@/types/documents";
import { GraphndoMark } from "./graphndo-logo";
import { ResponsiveA4Scale } from "./responsive-a4-scale";

interface ProposalGeneratorProps {
  items: ProposalRecord[];
  active: ProposalRecord;
  onChangeActive: (next: ProposalRecord) => void;
  onSave: (record: ProposalRecord) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  saving: boolean;
}

const inputCls =
  "w-full rounded-xl border border-white/[0.11] bg-[#0B0710] px-3.5 py-2.5 text-sm text-[#F8F5FA] placeholder-[#6B5A78] shadow-inner shadow-black/20 transition-all focus:border-fuchsia-400/70 focus:bg-[#0E0815] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20";

function formatINR(value: number) {
  return `₹${Math.max(0, Math.round(value)).toLocaleString("en-IN")}`;
}

/* Convert INR integer to English words (Indian numbering system) */
function inrToWords(num: number): string {
  const n = Math.round(Math.max(0, num));
  if (n === 0) return "Zero Rupees Only";
  const a = [
    "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
    "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
    "Seventeen", "Eighteen", "Nineteen",
  ];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const two = (v: number) =>
    v < 20 ? a[v] : `${b[Math.floor(v / 10)]}${v % 10 ? " " + a[v % 10] : ""}`;
  const three = (v: number) =>
    v >= 100
      ? `${a[Math.floor(v / 100)]} Hundred${v % 100 ? " " + two(v % 100) : ""}`
      : two(v);

  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;

  const parts: string[] = [];
  if (crore) parts.push(`${two(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (rest) parts.push(three(rest));
  return `${parts.join(" ")} Rupees Only`;
}

function Watermark() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-10 -right-12 grid rotate-[-30deg] grid-cols-3 gap-6 opacity-[0.045]"
    >
      {Array.from({ length: 12 }).map((_, i) => (
        <GraphndoMark key={i} className="h-14 w-auto" color="#31122e" />
      ))}
    </div>
  );
}

function ProposalPages({ record }: { record: ProposalRecord }) {
  const finalValue = Math.max(0, (Number(record.standardValue) || 0) - (Number(record.concession) || 0));
  const tocItems = [
    ...record.sections.map((s) => s.title),
    "Project Investment",
    ...(record.showApprovalPage ? ["Approval"] : []),
  ];

  return (
    <div className="space-y-8 print:space-y-0">
      {/* PAGE 1 — COVER PAGE */}
      <div className="print-sheet relative flex min-h-[297mm] w-[210mm] flex-col justify-between overflow-hidden bg-[#fffbfc] px-[16mm] pb-[14mm] pt-[14mm] text-[#110c17] shadow-2xl break-after-page">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-lg font-bold tracking-[0.06em] text-[#110c17]">GRAPHNDO</p>
            <p className="text-[11px] text-[#4b3f50]">Design &amp; Creative Studio</p>
          </div>
          <div className="text-right text-lg font-semibold leading-tight text-[#9056a2]">
            {record.monthLabel}
          </div>
        </div>

        <div className="my-auto py-16">
          <h1 className="text-[62px] font-bold leading-[0.98] tracking-[-0.03em] text-[#31122e]">
            Project
            <br />
            Proposal
            <br />
            <span className="inline-flex items-center gap-2">
              &amp; Quotation
              <ArrowUpRight className="h-12 w-12 text-[#9056a2]" strokeWidth={2.5} />
            </span>
          </h1>

          <div className="mt-10 space-y-1">
            <p className="text-[28px] font-semibold text-[#9056a2]">
              {record.projectName || "Project Name"}
            </p>
            <p className="text-[24px] font-light text-[#9056a2]/85">
              {record.projectSubtitle}
            </p>
          </div>

          <p className="mt-10 text-sm text-[#7a727d]">
            Quotation No. : <strong className="text-[#4b3f50]">{record.quotationNo}</strong>
          </p>
        </div>

        {/* Iconic Royal Plum Bottom Card */}
        <div className="grid grid-cols-2 rounded-2xl bg-[#31122e] px-10 py-10 text-center text-white">
          <div>
            <p className="text-sm text-[#d8cce0]">Prepared by</p>
            <p className="mt-1 text-2xl font-bold">{record.preparedBy}</p>
          </div>
          <div>
            <p className="text-sm text-[#d8cce0]">Prepared for</p>
            <p className="mt-1 text-2xl font-bold">{record.preparedFor || "Client"}</p>
          </div>
        </div>
      </div>

      {/* PAGE 2 — TABLE OF CONTENTS */}
      <div className="print-sheet relative flex min-h-[297mm] w-[210mm] flex-col overflow-hidden bg-[#fffbfc] px-[16mm] py-[18mm] text-[#110c17] shadow-2xl break-after-page">
        <Watermark />
        <h2 className="relative z-10 text-[44px] font-bold tracking-[-0.02em] text-[#110c17]">
          Table of Contents
        </h2>
        <div className="relative z-10 mt-10 space-y-4">
          {tocItems.map((title, idx) => (
            <div key={`${title}-${idx}`} className="flex items-baseline gap-6 text-lg">
              <span className="font-bold text-[#9056a2] tabular-nums">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="font-semibold text-[#110c17]">{title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* PAGE 3 — CONTENT SECTIONS */}
      <div className="print-sheet relative min-h-[297mm] w-[210mm] overflow-hidden bg-[#fffbfc] px-[16mm] py-[18mm] text-[#110c17] shadow-2xl break-after-page">
        <Watermark />
        <div className="relative z-10 space-y-9">
          {record.sections.map((sec, idx) => (
            <section key={sec.id} className="break-inside-avoid space-y-2.5">
              <h3 className="text-[22px] font-bold uppercase tracking-[0.01em] text-[#31122e]">
                {String(idx + 1).padStart(2, "0")}. {sec.title}
              </h3>
              <p className="whitespace-pre-line text-[13px] leading-[1.7] text-[#2a222d]">
                {sec.content}
              </p>
            </section>
          ))}
        </div>
      </div>

      {/* FINAL PAGE — INVESTMENT & APPROVAL */}
      <div className="print-sheet relative flex min-h-[297mm] w-[210mm] flex-col justify-between overflow-hidden bg-[#fffbfc] px-[16mm] py-[18mm] text-[#110c17] shadow-2xl">
        <Watermark />
        <div className="relative z-10 space-y-8">
          <h3 className="text-[26px] font-bold uppercase text-[#31122e]">
            {String(record.sections.length + 1).padStart(2, "0")}. Project Investment
          </h3>

          <div className="space-y-6 rounded-xl border border-[#31122e]/15 bg-white/80 p-7">
            <div className="flex items-baseline justify-between border-b border-[#31122e]/10 pb-4">
              <span className="text-sm font-semibold uppercase tracking-wider text-[#645c67]">
                Standard Project Value
              </span>
              <span className="text-2xl font-bold text-[#110c17]">
                {formatINR(record.standardValue)}
              </span>
            </div>

            {record.concession > 0 && (
              <div className="flex items-baseline justify-between border-b border-[#31122e]/10 pb-4">
                <span className="text-sm font-semibold uppercase tracking-wider text-[#9056a2]">
                  Special Client Concession
                </span>
                <span className="text-xl font-bold text-[#9056a2]">
                  − {formatINR(record.concession)}
                </span>
              </div>
            )}

            <div className="pt-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#645c67]">
                Final Project Investment
              </p>
              <p className="mt-1 text-4xl font-bold text-[#31122e]">
                {formatINR(finalValue)}
              </p>
              <p className="mt-1 text-sm text-[#4b3f50]">{inrToWords(finalValue)}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#31122e]">
              Payment Structure
            </h4>
            <p className="whitespace-pre-line text-[13px] leading-relaxed text-[#2a222d]">
              {record.paymentTerms}
            </p>
          </div>
        </div>

        {record.showApprovalPage && (
          <div className="relative z-10 mt-14 border-t border-[#31122e]/20 pt-8">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#31122e]">
              Project Approval &amp; Acceptance
            </h4>
            <div className="mt-10 grid grid-cols-2 gap-12 text-xs text-[#645c67]">
              <div className="border-t border-[#31122e]/40 pt-2">
                <p className="font-bold text-[#110c17]">{record.preparedBy}</p>
                <p>GRAPHNDO Design &amp; Creative Studio</p>
              </div>
              <div className="border-t border-[#31122e]/40 pt-2">
                <p className="font-bold text-[#110c17]">
                  {record.preparedFor || "Client Signature"}
                </p>
                <p>Authorized Signatory &amp; Date</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ProposalGenerator({
  items,
  active,
  onChangeActive,
  onSave,
  onDelete,
  saving,
}: ProposalGeneratorProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [showAll, setShowAll] = useState(false);

  const finalValue = Math.max(0, (Number(active.standardValue) || 0) - (Number(active.concession) || 0));

  const handlePrint = useCallback(() => {
    const prev = document.title;
    const safeProject = (active.projectName || "Proposal").trim();
    const safeNum = (active.quotationNo || "QTN").replace(/[\\/]/g, "-");
    document.title = `PROPOSAL #${safeNum} — ${safeProject}`;
    const restore = () => {
      document.title = prev;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
    setTimeout(restore, 1500);
  }, [active.projectName, active.quotationNo]);

  const handleNew = () => {
    const now = new Date();
    onChangeActive({
      id: `prop-${Date.now()}`,
      quotationNo: `GND-QTN-${String(items.length + 1).padStart(3, "0")}`,
      monthLabel: now
        .toLocaleDateString("en-US", { month: "short", year: "numeric" })
        .toUpperCase(),
      projectName: "",
      projectSubtitle: "",
      preparedBy: "Sharukh",
      preparedFor: "",
      sections: [
        { id: `sec-${Date.now()}-1`, title: "Introduction", content: "" },
        { id: `sec-${Date.now()}-2`, title: "Proposed Solution", content: "" },
        { id: `sec-${Date.now()}-3`, title: "Scope & Terms", content: "" },
      ],
      standardValue: 0,
      concession: 0,
      paymentTerms: "50% advance before kickoff, 50% on final delivery.",
      showApprovalPage: true,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Hidden Print-Only Copy */}
      <div className="print-only">
        <ProposalPages record={active} />
      </div>

      {/* Top Action Strip */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#9056a2]/30 bg-gradient-to-r from-[#22122b] to-[#170e1f] px-5 py-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c792da]">
            Proposal &amp; Quotation · {active.quotationNo}
          </p>
          <p className="text-lg font-bold text-white">
            {active.projectName || "Untitled Project"}{" "}
            <span className="ml-2 text-sm font-normal text-[#c792da]">
              {formatINR(finalValue)}
            </span>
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
            <Eye className="h-3.5 w-3.5" /> Preview ({active.sections.length + 3}p)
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

      {/* Unified 4-Step Tabbed Wizard (Same as Invoices!) */}
      <div className="no-print space-y-2.5">
        <div className="grid grid-cols-4 gap-2 rounded-2xl border border-white/[0.08] bg-[#120b18] p-1.5">
          {(
            [
              { id: 1, label: "1. Cover" },
              { id: 2, label: `2. Sections (${active.sections.length})` },
              { id: 3, label: "3. Investment" },
              { id: 4, label: `4. Saved (${items.length})` },
            ] as const
          ).map((tabItem) => {
            const isActive = !showAll && step === tabItem.id;
            return (
              <button
                key={tabItem.id}
                type="button"
                onClick={() => {
                  setShowAll(false);
                  setStep(tabItem.id);
                }}
                className={`rounded-xl py-2.5 text-xs font-semibold transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white shadow-lg shadow-fuchsia-900/30"
                    : "text-[#9b89aa] hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                {tabItem.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center justify-between px-1 text-[11px]">
          <span className="text-[#9b89aa]">
            {showAll ? "Showing all 4 steps" : `Step ${step} of 4`}
          </span>
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="font-medium text-fuchsia-300 underline-offset-2 hover:underline"
          >
            {showAll ? "Guided tabs" : "Show all cards"}
          </button>
        </div>
      </div>

      {/* Cover Details */}
      <div
        className={`no-print ${
          !showAll && step !== 1 ? "hidden" : "block"
        } space-y-4 rounded-2xl border border-[#9056a2]/25 bg-[#120b18] p-5 md:p-6`}
      >
        <h2 className="border-b border-[#9056a2]/20 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#c792da]">
          01 / Cover Page Details
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Project Name</label>
            <input
              type="text"
              value={active.projectName}
              onChange={(e) => onChangeActive({ ...active, projectName: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Subtitle</label>
            <input
              type="text"
              value={active.projectSubtitle}
              onChange={(e) => onChangeActive({ ...active, projectSubtitle: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Quotation Number</label>
            <input
              type="text"
              value={active.quotationNo}
              onChange={(e) => onChangeActive({ ...active, quotationNo: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Month / Year</label>
            <input
              type="text"
              value={active.monthLabel}
              onChange={(e) => onChangeActive({ ...active, monthLabel: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Prepared By</label>
            <input
              type="text"
              value={active.preparedBy}
              onChange={(e) => onChangeActive({ ...active, preparedBy: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Prepared For (Client)</label>
            <input
              type="text"
              value={active.preparedFor}
              onChange={(e) => onChangeActive({ ...active, preparedFor: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* Sections */}
      <div
        className={`no-print ${
          !showAll && step !== 2 ? "hidden" : "block"
        } space-y-4 rounded-2xl border border-[#9056a2]/25 bg-[#120b18] p-5 md:p-6`}
      >
        <div className="flex items-center justify-between border-b border-[#9056a2]/20 pb-3">
          <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#c792da]">
            02 / Proposal Sections ({active.sections.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              onChangeActive({
                ...active,
                sections: [
                  ...active.sections,
                  { id: `sec-${Date.now()}`, title: "New Section", content: "" },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-lg bg-[#9056a2] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" /> Add Section
          </button>
        </div>

        <div className="space-y-4">
          {active.sections.map((sec, idx) => (
            <div
              key={sec.id}
              className="space-y-3 rounded-xl border border-[#9056a2]/25 bg-[#110c17] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#c792da]">
                  Section {String(idx + 1).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeActive({
                      ...active,
                      sections: active.sections.filter((x) => x.id !== sec.id),
                    })
                  }
                  className="text-red-400/80 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={sec.title}
                onChange={(e) =>
                  onChangeActive({
                    ...active,
                    sections: active.sections.map((x) =>
                      x.id === sec.id ? { ...x, title: e.target.value } : x,
                    ),
                  })
                }
                placeholder="Section Title"
                className={inputCls}
              />
              <textarea
                rows={4}
                value={sec.content}
                onChange={(e) =>
                  onChangeActive({
                    ...active,
                    sections: active.sections.map((x) =>
                      x.id === sec.id ? { ...x, content: e.target.value } : x,
                    ),
                  })
                }
                placeholder="Write section content..."
                className={`${inputCls} resize-y`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Investment */}
      <div
        className={`no-print ${
          !showAll && step !== 3 ? "hidden" : "block"
        } space-y-4 rounded-2xl border border-[#9056a2]/25 bg-[#120b18] p-5 md:p-6`}
      >
        <h2 className="border-b border-[#9056a2]/20 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#c792da]">
          03 / Project Investment
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Standard Value (₹)</label>
            <input
              type="number"
              min={0}
              value={active.standardValue}
              onChange={(e) =>
                onChangeActive({ ...active, standardValue: Number(e.target.value) || 0 })
              }
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#e6dceb]">Special Concession (₹)</label>
            <input
              type="number"
              min={0}
              value={active.concession}
              onChange={(e) =>
                onChangeActive({ ...active, concession: Number(e.target.value) || 0 })
              }
              className={inputCls}
            />
          </div>
          <div className="flex flex-col justify-end rounded-lg border border-[#9056a2]/30 bg-[#110c17] px-4 py-2.5">
            <span className="text-[10px] uppercase tracking-wider text-[#c792da]">
              Final Investment
            </span>
            <span className="text-xl font-bold text-white">{formatINR(finalValue)}</span>
            <span className="text-[10px] text-[#9b88a7]">{inrToWords(finalValue)}</span>
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#e6dceb]">Payment Terms</label>
          <textarea
            rows={2}
            value={active.paymentTerms}
            onChange={(e) => onChangeActive({ ...active, paymentTerms: e.target.value })}
            className={inputCls}
          />
        </div>
        <label className="flex items-center gap-2 text-sm text-[#e6dceb] cursor-pointer">
          <input
            type="checkbox"
            checked={active.showApprovalPage}
            onChange={(e) => onChangeActive({ ...active, showApprovalPage: e.target.checked })}
            className="h-4 w-4 accent-[#9056a2]"
          />
          <span>Include Approval &amp; Signature block</span>
        </label>
      </div>

      {/* Saved Proposals History */}
      <div
        className={`no-print ${
          !showAll && step !== 4 ? "hidden" : "block"
        } space-y-3 rounded-2xl border border-[#9056a2]/25 bg-[#120b18] p-5`}
      >
        <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#c792da]">
          Saved Proposals ({items.length})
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
                <p className="text-[10px] font-semibold text-[#c792da]">
                  {item.quotationNo}
                </p>
                <p className="truncate text-sm font-semibold text-white">
                  {item.projectName || "Untitled Project"}
                </p>
                <p className="text-xs text-[#9b88a7]">
                  {item.preparedFor} · {formatINR(item.standardValue - item.concession)}
                </p>
              </button>
              <button
                type="button"
                onClick={() => void onDelete(item.id)}
                className="text-red-400/70 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Unified Guided Next / Back Controls */}
      {!showAll && (
        <div className="no-print flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={step === 1}
            onClick={() =>
              setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : 1))
            }
            className="flex-1 sm:flex-none sm:min-w-[140px] rounded-xl border border-white/15 bg-[#120b18] py-3 px-5 text-xs font-semibold text-white hover:bg-white/[0.06] disabled:opacity-35"
          >
            ← Back
          </button>
          {step < 4 ? (
            <button
              type="button"
              onClick={() =>
                setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : 4))
              }
              className="flex-1 sm:flex-none sm:min-w-[160px] rounded-xl bg-gradient-to-r from-[#a855f7] to-[#ec4899] py-3 px-6 text-xs font-semibold text-white shadow-lg shadow-fuchsia-900/30 hover:opacity-95"
            >
              Next Step →
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="flex-1 sm:flex-none sm:min-w-[180px] rounded-xl bg-[#fffbfc] py-3 px-6 text-xs font-bold text-[#31122e] hover:bg-[#f1e4f5]"
            >
              Preview Proposal →
            </button>
          )}
        </div>
      )}

      {/* Preview Modal */}
      {previewOpen && (
        <div className="no-print fixed inset-0 z-50 flex flex-col bg-[#0d0812]/95 backdrop-blur-md">
          <div className="flex items-center justify-between gap-2 border-b border-[#9056a2]/25 bg-[#160e1d] px-4 py-3 md:px-6">
            <p className="truncate text-sm font-semibold text-white">
              Proposal Preview — {active.quotationNo} ({active.projectName})
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#9056a2] px-3.5 py-2 text-xs font-semibold text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Print / Save PDF</span>
                <span className="sm:hidden">PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg border border-white/20 p-2 text-white"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-4 md:p-8">
            <ResponsiveA4Scale>
              <ProposalPages record={active} />
            </ResponsiveA4Scale>
          </div>
        </div>
      )}
    </div>
  );
}
