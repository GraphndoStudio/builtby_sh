"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Check,
  Copy,
  Eye,
  FilePlus2,
  FileText,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Plus,
  Printer,
  ReceiptText,
  Save,
  ScrollText,
  Search,
  Settings,
  Sparkles,
  Trash2,
  TrendingUp,
  X,
} from "lucide-react";
import type {
  DocumentKind,
  InvoiceDatabase,
  InvoiceRecord,
  InvoiceSenderSettings,
  PaymentStatus,
} from "@/types/invoice";
import type {
  LetterheadRecord,
  ProposalRecord,
  StudioDocumentsDatabase,
} from "@/types/documents";
import type { CatalogueDatabase } from "@/types/catalogue";
import { GraphndoMark } from "./graphndo-logo";
import { ResponsiveA4Scale } from "./responsive-a4-scale";
import { LetterheadGenerator } from "./letterhead-generator";
import { ProposalGenerator } from "./proposal-generator";
import { StudioAiIntegrations } from "./studio-ai-integrations";
import { CatalogueManager } from "./catalogue-manager";

interface InvoiceStudioProps {
  initialRegistered: boolean;
  initialAuthenticated: boolean;
}

function formatINR(value: number) {
  return `₹${Math.round(value).toLocaleString("en-IN")}`;
}

function createEmptyInvoice(prefix: string, seq: number): InvoiceRecord {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: `inv-${Date.now()}`,
    kind: "INVOICE",
    number: `${prefix}${String(seq).padStart(3, "0")}`,
    invoiceDate: today,
    dueDate: "Before project commencement",
    status: "UNPAID",
    clientName: "",
    clientAddress: "",
    clientPhone: "",
    clientEmail: "",
    items: [{ id: `li-${Date.now()}`, description: "", qty: 1, rate: 0 }],
    discountPercent: 0,
    taxPercent: 0,
    amountPaid: 0,
    notes: "",
    showBankDetails: true,
    updatedAt: new Date().toISOString(),
  };
}

function calcTotals(inv: InvoiceRecord) {
  const subtotal = inv.items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0),
    0,
  );
  const discount = subtotal * ((Number(inv.discountPercent) || 0) / 100);
  const taxable = Math.max(0, subtotal - discount);
  const tax = taxable * ((Number(inv.taxPercent) || 0) / 100);
  const grandTotal = taxable + tax;
  const paid =
    inv.status === "PAID"
      ? grandTotal
      : inv.status === "UNPAID"
        ? 0
        : Math.min(grandTotal, Number(inv.amountPaid) || 0);
  const balance = Math.max(0, grandTotal - paid);
  return { subtotal, discount, tax, grandTotal, paid, balance };
}

/* Reusable readable A4 Sheet Component (used for Preview Modal + Print) */
function A4InvoiceSheet({
  draft,
  settings,
  totals,
  forPrint = false,
}: {
  draft: InvoiceRecord;
  settings: InvoiceSenderSettings;
  totals: ReturnType<typeof calcTotals>;
  forPrint?: boolean;
}) {
  return (
    <div
      className={`${forPrint ? "print-sheet" : "shadow-2xl"} relative flex min-h-[297mm] w-[210mm] shrink-0 flex-col justify-between overflow-hidden bg-[#fffbfc] px-[14mm] py-[14mm] text-[#110c17]`}
    >
      {/* Subtle diagonal GD watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -right-12 grid rotate-[-30deg] grid-cols-3 gap-6 opacity-[0.045]"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <GraphndoMark key={i} className="h-14 w-auto" color="#31122e" />
        ))}
      </div>

      {/* Top Section */}
      <div className="relative z-10 space-y-8">
        <div className="flex items-start justify-between">
          <div className="flex flex-col items-start">
            <GraphndoMark className="h-12 w-auto" color="#31122e" />
            <p className="mt-1 text-[11px] font-bold tracking-[0.22em] text-[#31122e]">
              GRAPHNDO
            </p>
          </div>

          <div className="text-right">
            <h2 className="text-[36px] font-bold leading-none tracking-[0.04em] text-[#31122e]">
              {draft.kind}
            </h2>
            <p className="mt-1.5 text-xs font-medium text-[#5e4d63]">
              #{draft.number}
            </p>
            <span
              className={`mt-2 inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                draft.status === "PAID"
                  ? "bg-[#31122e] text-[#fffbfc]"
                  : draft.status === "PARTIAL"
                    ? "bg-[#9056a2]/20 text-[#31122e]"
                    : "bg-[#f3edf6] text-[#9056a2]"
              }`}
            >
              {draft.status}
            </span>
          </div>
        </div>

        {/* Sender */}
        <div className="space-y-0.5">
          <p className="text-[28px] font-medium leading-tight text-[#110c17]">
            {settings.senderName}
          </p>
          <p className="text-xs text-[#645c67]">{settings.address}</p>
          <p className="text-xs text-[#645c67]">Email : {settings.email}</p>
          <p className="text-xs text-[#645c67]">Phone : {settings.phone}</p>
        </div>

        {/* Client + Dates */}
        <div className="flex items-start justify-between gap-6 pt-2">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#645c67]">
              Bill To
            </p>
            <p className="text-[26px] font-medium leading-tight text-[#110c17]">
              {draft.clientName || "Client Name"}
            </p>
            {draft.clientAddress && (
              <p className="whitespace-pre-line text-xs text-[#645c67] max-w-[260px]">
                {draft.clientAddress}
              </p>
            )}
            {draft.clientPhone && (
              <p className="text-xs text-[#645c67]">{draft.clientPhone}</p>
            )}
            {draft.clientEmail && (
              <p className="text-xs text-[#645c67]">{draft.clientEmail}</p>
            )}
          </div>

          <div className="grid grid-cols-[auto_auto] gap-x-5 gap-y-2 text-xs">
            <span className="text-right text-[#7e7282]">Invoice Date :</span>
            <span className="font-semibold text-[#110c17]">{draft.invoiceDate}</span>
            <span className="text-right text-[#7e7282]">Due Date :</span>
            <span className="max-w-[160px] font-semibold text-[#110c17]">
              {draft.dueDate}
            </span>
          </div>
        </div>

        {/* Table */}
        <div className="pt-2">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-gradient-to-r from-[#8e44a3] to-[#6d2d79] text-[11px] font-semibold uppercase tracking-[0.1em] text-white">
                <th className="w-16 px-4 py-3">S.No</th>
                <th className="px-4 py-3">Description</th>
                <th className="w-20 px-4 py-3 text-center">Qty</th>
                <th className="w-28 px-4 py-3 text-right">Rate</th>
                <th className="w-32 px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#31122e]/10 border-b border-[#31122e]/25 text-[13px]">
              {draft.items.map((item, idx) => (
                <tr key={item.id}>
                  <td className="px-4 py-3.5 font-semibold text-[#31122e]">
                    {String(idx + 1).padStart(2, "0")}
                  </td>
                  <td className="px-4 py-3.5 font-medium text-[#110c17]">
                    {item.description || "—"}
                  </td>
                  <td className="px-4 py-3.5 text-center font-medium text-[#110c17]">
                    {item.qty}
                  </td>
                  <td className="px-4 py-3.5 text-right font-medium text-[#110c17]">
                    {formatINR(item.rate)}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold text-[#110c17]">
                    {formatINR((Number(item.qty) || 0) * (Number(item.rate) || 0))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-4 flex justify-end">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between px-2 font-medium text-[#110c17]">
                <span>SubTotal</span>
                <span>{formatINR(totals.subtotal)}/-</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between px-2 text-xs text-[#645c67]">
                  <span>Discount ({draft.discountPercent}%)</span>
                  <span>- {formatINR(totals.discount)}</span>
                </div>
              )}
              {totals.tax > 0 && (
                <div className="flex justify-between px-2 text-xs text-[#645c67]">
                  <span>GST ({draft.taxPercent}%)</span>
                  <span>+ {formatINR(totals.tax)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-[#31122e]/40 px-2 pt-2.5 text-base font-bold text-[#31122e]">
                <span>GrandTotal</span>
                <span className="text-[#9056a2]">{formatINR(totals.grandTotal)}/-</span>
              </div>
              {draft.status === "PARTIAL" && (
                <>
                  <div className="flex justify-between px-2 text-xs text-[#645c67]">
                    <span>Amount Paid</span>
                    <span>{formatINR(totals.paid)}</span>
                  </div>
                  <div className="flex justify-between px-2 text-xs font-semibold text-[#31122e]">
                    <span>Balance Due</span>
                    <span>{formatINR(totals.balance)}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="relative z-10 mt-14 space-y-6">
        {draft.notes && (
          <p className="rounded-md bg-[#f6f1f8] px-4 py-2.5 text-xs text-[#4b3f50]">
            <span className="font-semibold text-[#31122e]">Notes:</span> {draft.notes}
          </p>
        )}

        {draft.showBankDetails && (
          <div className="space-y-2.5 text-xs text-[#645c67]">
            {settings.bankBranch && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#928799]">
                  Branch
                </p>
                <p className="text-sm font-medium text-[#110c17]">
                  {settings.bankBranch}
                </p>
              </div>
            )}
            {settings.accountNo && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#928799]">
                  Account No.
                </p>
                <p className="text-sm font-medium text-[#110c17]">
                  {settings.accountNo}
                </p>
              </div>
            )}
            {settings.ifscCode && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#928799]">
                  IFSC Code
                </p>
                <p className="text-sm font-medium text-[#110c17]">
                  {settings.ifscCode}
                </p>
              </div>
            )}
            {settings.upiId && (
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#928799]">
                  UPI ID
                </p>
                <p className="text-sm font-medium text-[#110c17]">
                  {settings.upiId}
                </p>
              </div>
            )}
          </div>
        )}

        <div className="border-t border-[#31122e]/25 pt-4 text-center text-xs text-[#4b3f50]">
          {settings.footerMessage}
        </div>
      </div>
    </div>
  );
}

function AnimatedKpiValue({
  value,
  prefix = "",
}: {
  value: number;
  prefix?: string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 750;
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return (
    <span className="tabular-nums">
      {prefix}
      {display.toLocaleString("en-IN")}
    </span>
  );
}

/* Labeled Input Wrapper for Clean Clarity */
function LabeledField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-baseline justify-between gap-1">
        <label className="text-xs font-semibold text-[#e6dceb]">{label}</label>
        {hint && <span className="text-[11px] text-[#9b88a7]">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

const inputCls =
  "w-full rounded-xl border border-white/[0.11] bg-[#0B0710] px-3.5 py-2.5 text-sm text-[#F8F5FA] placeholder-[#6B5A78] shadow-inner shadow-black/20 transition-all focus:border-fuchsia-400/70 focus:bg-[#0E0815] focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20";

export function InvoiceStudio({
  initialRegistered,
  initialAuthenticated,
}: InvoiceStudioProps) {
  const [registered, setRegistered] = useState(initialRegistered);
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);

  // Auth form
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [authStatus, setAuthStatus] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  // App state
  const [suite, setSuite] = useState<"overview" | "invoices" | "letterhead" | "proposal" | "catalogue" | "ai">("overview");
  const [railOpen, setRailOpen] = useState(false);
  const [db, setDb] = useState<InvoiceDatabase | null>(null);
  const [docsDb, setDocsDb] = useState<StudioDocumentsDatabase | null>(null);
  const [catalogueDb, setCatalogueDb] = useState<CatalogueDatabase>({ activeId: null, items: [] });
  const [activeLetterhead, setActiveLetterhead] = useState<LetterheadRecord | null>(null);
  const [activeProposal, setActiveProposal] = useState<ProposalRecord | null>(null);
  const [draft, setDraft] = useState<InvoiceRecord | null>(null);
  const [tab, setTab] = useState<"editor" | "sales" | "settings">("editor");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [loadingDb, setLoadingDb] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // AI Quick Create state
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiBusy, setAiBusy] = useState(false);

  // Mobile guided stepper state (zero clutter on phone screens)
  const [mobileStep, setMobileStep] = useState<1 | 2 | 3 | 4>(1);
  const [mobileShowAll, setMobileShowAll] = useState(false);

  // Sales & History filters
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | PaymentStatus>("ALL");

  // Credentials update state
  const [curPw, setCurPw] = useState("");
  const [nextId, setNextId] = useState("");
  const [nextPw, setNextPw] = useState("");
  const [credMsg, setCredMsg] = useState("");

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((p) => (p === msg ? null : p)), 3200);
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;

    async function fetchInvoices() {
      try {
        const [invRes, docsRes, catRes] = await Promise.all([
          fetch("/api/admin/invoices/data", { cache: "no-store" }),
          fetch("/api/admin/invoices/docs", { cache: "no-store" }),
          fetch("/api/admin/invoices/catalogue", { cache: "no-store" }),
        ]);
        if (!active) return;
        if (invRes.status === 401 || docsRes.status === 401 || catRes.status === 401) {
          setAuthenticated(false);
          return;
        }
        const data = (await invRes.json()) as InvoiceDatabase;
        const docsData = (await docsRes.json()) as StudioDocumentsDatabase;
        const catData = (await catRes.json()) as CatalogueDatabase;
        if (!active) return;
        setDb(data);
        setDraft(
          data.invoices[0] ??
            createEmptyInvoice(data.settings.numberPrefix, data.settings.nextSequence),
        );
        setDocsDb(docsData);
        setActiveLetterhead(docsData.letterheads[0] ?? null);
        setActiveProposal(docsData.proposals[0] ?? null);
        setCatalogueDb(catData);
      } finally {
        if (active) setLoadingDb(false);
      }
    }

    void fetchInvoices();
    return () => {
      active = false;
    };
  }, [authenticated]);

  const handleAuth = async (e: FormEvent) => {
    e.preventDefault();
    setAuthBusy(true);
    setAuthStatus("");
    try {
      const res = await fetch("/api/admin/invoices/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: registered ? "login" : "register",
          loginId,
          password,
        }),
      });
      const data = (await res.json()) as { message?: string };
      if (!res.ok) {
        setAuthStatus(data.message ?? "Authentication failed.");
        if (res.status === 409) setRegistered(false);
        return;
      }
      setRegistered(true);
      setAuthenticated(true);
      setPassword("");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/invoices/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthenticated(false);
    setDb(null);
    setDraft(null);
  };

  const persistDb = async (nextDb: InvoiceDatabase, message: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/invoices/data", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextDb),
      });
      if (!res.ok) {
        notify("Failed to save — please try again.");
        return;
      }
      setDb(nextDb);
      notify(message);
    } finally {
      setSaving(false);
    }
  };

  const persistCatalogueDb = async (nextCat: CatalogueDatabase, message: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/invoices/catalogue", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextCat),
      });
      if (!res.ok) {
        notify("Failed to save catalogue.");
        return;
      }
      setCatalogueDb(nextCat);
      notify(message);
    } finally {
      setSaving(false);
    }
  };

  const persistDocsDb = async (nextDocs: StudioDocumentsDatabase, message: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/invoices/docs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextDocs),
      });
      if (!res.ok) {
        notify("Failed to save document.");
        return;
      }
      setDocsDb(nextDocs);
      notify(message);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveLetterhead = async (rec: LetterheadRecord) => {
    if (!docsDb) return;
    const stamped = { ...rec, updatedAt: new Date().toISOString() };
    const exists = docsDb.letterheads.some((l) => l.id === stamped.id);
    const letterheads = exists
      ? docsDb.letterheads.map((l) => (l.id === stamped.id ? stamped : l))
      : [stamped, ...docsDb.letterheads];
    await persistDocsDb({ ...docsDb, letterheads }, `Saved Letterhead for ${stamped.recipientName || "Client"}`);
    setActiveLetterhead(stamped);
  };

  const handleDeleteLetterhead = async (id: string) => {
    if (!docsDb) return;
    const letterheads = docsDb.letterheads.filter((l) => l.id !== id);
    await persistDocsDb({ ...docsDb, letterheads }, "Deleted letterhead");
    if (activeLetterhead?.id === id && letterheads[0]) setActiveLetterhead(letterheads[0]);
  };

  const handleSaveProposal = async (rec: ProposalRecord) => {
    if (!docsDb) return;
    const stamped = { ...rec, updatedAt: new Date().toISOString() };
    const exists = docsDb.proposals.some((p) => p.id === stamped.id);
    const proposals = exists
      ? docsDb.proposals.map((p) => (p.id === stamped.id ? stamped : p))
      : [stamped, ...docsDb.proposals];
    await persistDocsDb({ ...docsDb, proposals }, `Saved Proposal ${stamped.quotationNo}`);
    setActiveProposal(stamped);
  };

  const handleDeleteProposal = async (id: string) => {
    if (!docsDb) return;
    const proposals = docsDb.proposals.filter((p) => p.id !== id);
    await persistDocsDb({ ...docsDb, proposals }, "Deleted proposal");
    if (activeProposal?.id === id && proposals[0]) setActiveProposal(proposals[0]);
  };

  const handleAiGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim() || !db) return;
    setAiBusy(true);
    try {
    const docType =
        suite === "letterhead" ? "letterhead" : suite === "proposal" ? "proposal" : "invoice";
      const res = await fetch("/api/admin/invoices/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docType, prompt: aiPrompt }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        draft?: Record<string, unknown>;
        message?: string;
      };
      if (!res.ok || !data.draft) {
        notify(data.message ?? "AI generation failed.");
        return;
      }
      const raw = data.draft;
      if (docType === "invoice") {
        const items = Array.isArray(raw.items)
          ? raw.items.map((it: { description?: string; qty?: number; rate?: number }, i: number) => ({
              id: `li-${Date.now()}-${i}`,
              description: String(it.description ?? ""),
              qty: Number(it.qty) || 1,
              rate: Number(it.rate) || 0,
            }))
          : [{ id: `li-${Date.now()}`, description: "", qty: 1, rate: 0 }];
        setDraft({
          id: `inv-${Date.now()}`,
          kind: (raw.kind as DocumentKind) ?? "INVOICE",
          number: String(raw.number ?? `${db.settings.numberPrefix}${String(db.settings.nextSequence).padStart(3, "0")}`),
          invoiceDate: String(raw.invoiceDate ?? new Date().toISOString().slice(0, 10)),
          dueDate: String(raw.dueDate ?? "Before project commencement"),
          status: (raw.status as PaymentStatus) ?? "UNPAID",
          clientName: String(raw.clientName ?? ""),
          clientAddress: String(raw.clientAddress ?? ""),
          clientPhone: String(raw.clientPhone ?? ""),
          clientEmail: String(raw.clientEmail ?? ""),
          items,
          discountPercent: Number(raw.discountPercent) || 0,
          taxPercent: Number(raw.taxPercent) || 0,
          amountPaid: Number(raw.amountPaid) || 0,
          notes: String(raw.notes ?? ""),
          showBankDetails: true,
          updatedAt: new Date().toISOString(),
        });
        setTab("editor");
      } else if (docType === "letterhead") {
        setActiveLetterhead({
          id: `ltr-${Date.now()}`,
          date: String(raw.date ?? new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })),
          recipientName: String(raw.recipientName ?? ""),
          recipientAddress: String(raw.recipientAddress ?? ""),
          salutation: String(raw.salutation ?? "Dear Client,"),
          body: String(raw.body ?? ""),
          signOff: String(raw.signOff ?? "Regards,"),
          senderName: String(raw.senderName ?? "Sharukh"),
          senderRole: String(raw.senderRole ?? "CREATIVE DIRECTOR"),
          updatedAt: new Date().toISOString(),
        });
      } else {
        setActiveProposal({
          id: `prop-${Date.now()}`,
          quotationNo: String(raw.quotationNo ?? `GND-QTN-${String((docsDb?.proposals.length ?? 0) + 1).padStart(3, "0")}`),
          monthLabel: String(raw.monthLabel ?? new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }).toUpperCase()),
          projectName: String(raw.projectName ?? "New Project"),
          projectSubtitle: String(raw.projectSubtitle ?? ""),
          preparedBy: String(raw.preparedBy ?? "Sharukh"),
          preparedFor: String(raw.preparedFor ?? "Client"),
          sections: Array.isArray(raw.sections)
            ? raw.sections.map((s: { title?: string; content?: string }, i: number) => ({
                id: `sec-${Date.now()}-${i}`,
                title: String(s.title ?? "Section"),
                content: String(s.content ?? ""),
              }))
            : [],
          standardValue: Number(raw.standardValue) || 0,
          concession: Number(raw.concession) || 0,
          paymentTerms: String(raw.paymentTerms ?? "50% advance, 50% on delivery."),
          showApprovalPage: true,
          updatedAt: new Date().toISOString(),
        });
      }
      setAiPrompt("");
      notify(`✨ AI drafted your ${docType}! Review and click Save.`);
    } finally {
      setAiBusy(false);
    }
  };

  const handleSaveCurrent = async () => {
    if (!db || !draft) return;
    const stamped = { ...draft, updatedAt: new Date().toISOString() };
    const exists = db.invoices.some((i) => i.id === stamped.id);
    const nextInvoices = exists
      ? db.invoices.map((i) => (i.id === stamped.id ? stamped : i))
      : [stamped, ...db.invoices];
    const nextSeq = exists ? db.settings.nextSequence : db.settings.nextSequence + 1;
    await persistDb(
      {
        ...db,
        settings: { ...db.settings, nextSequence: nextSeq },
        invoices: nextInvoices,
      },
      `Saved ${stamped.kind} #${stamped.number}`,
    );
    setDraft(stamped);
  };

  const handleNewInvoice = () => {
    if (!db) return;
    setDraft(createEmptyInvoice(db.settings.numberPrefix, db.settings.nextSequence));
    setTab("editor");
    setPreviewOpen(false);
  };

  const handleDuplicate = (inv: InvoiceRecord) => {
    if (!db) return;
    setDraft({
      ...inv,
      id: `inv-${Date.now()}`,
      number: `${db.settings.numberPrefix}${String(db.settings.nextSequence).padStart(3, "0")}`,
      invoiceDate: new Date().toISOString().slice(0, 10),
      status: "UNPAID",
      amountPaid: 0,
      updatedAt: new Date().toISOString(),
    });
    setTab("editor");
    notify("Duplicated as a new draft — remember to Save!");
  };

  const handleMarkPaid = async (inv: InvoiceRecord) => {
    if (!db) return;
    const t = calcTotals(inv);
    const updated: InvoiceRecord = {
      ...inv,
      status: "PAID",
      amountPaid: t.grandTotal,
      updatedAt: new Date().toISOString(),
    };
    const nextInvoices = db.invoices.map((i) => (i.id === inv.id ? updated : i));
    await persistDb({ ...db, invoices: nextInvoices }, `Marked #${inv.number} as PAID`);
    if (draft?.id === inv.id) setDraft(updated);
  };

  const handleDeleteInvoice = async (id: string) => {
    if (!db) return;
    const filtered = db.invoices.filter((i) => i.id !== id);
    await persistDb({ ...db, invoices: filtered }, "Deleted invoice");
    if (draft?.id === id) {
      setDraft(
        filtered[0] ??
          createEmptyInvoice(db.settings.numberPrefix, db.settings.nextSequence),
      );
    }
  };

  const handleUpdateCreds = async (e: FormEvent) => {
    e.preventDefault();
    setCredMsg("Updating...");
    const res = await fetch("/api/admin/invoices/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update",
        currentPassword: curPw,
        nextLoginId: nextId,
        nextPassword: nextPw,
      }),
    });
    const data = (await res.json()) as { message?: string };
    setCredMsg(data.message ?? (res.ok ? "Updated!" : "Failed."));
    if (res.ok) {
      setCurPw("");
      setNextId("");
      setNextPw("");
    }
  };

  const totals = useMemo(() => (draft ? calcTotals(draft) : null), [draft]);

  // Live Sales & History KPI metrics
  const salesStats = useMemo(() => {
    if (!db) return { totalBilled: 0, collected: 0, pending: 0, count: 0 };
    let totalBilled = 0;
    let collected = 0;
    let pending = 0;
    for (const inv of db.invoices) {
      if (inv.kind === "QUOTATION") continue;
      const t = calcTotals(inv);
      totalBilled += t.grandTotal;
      collected += t.paid;
      pending += t.balance;
    }
    return { totalBilled, collected, pending, count: db.invoices.length };
  }, [db]);

  const filteredHistory = useMemo(() => {
    if (!db) return [];
    const q = searchQuery.trim().toLowerCase();
    return db.invoices.filter((inv) => {
      if (statusFilter !== "ALL" && inv.status !== statusFilter) return false;
      if (!q) return true;
      return (
        inv.clientName.toLowerCase().includes(q) ||
        inv.number.toLowerCase().includes(q) ||
        inv.kind.toLowerCase().includes(q)
      );
    });
  }, [db, searchQuery, statusFilter]);

  const handlePrint = useCallback(() => {
    if (!draft) {
      window.print();
      return;
    }
    const prevTitle = document.title;
    const safeNumber = (draft.number || "DRAFT").replace(/[\\/]/g, "-");
    const safeClient = (draft.clientName || "Client").trim();
    document.title = `${draft.kind} #${safeNumber} — ${safeClient}`;

    const restore = () => {
      document.title = prevTitle;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
    setTimeout(restore, 1500);
  }, [draft]);

  const handleCopySummary = () => {
    if (!draft || !totals || !db) return;
    const lines = [
      `*GRAPHNDO — ${draft.kind} #${draft.number}*`,
      `Client: ${draft.clientName || "—"}`,
      `Date: ${draft.invoiceDate} | Due: ${draft.dueDate}`,
      ``,
      ...draft.items.map(
        (it, i) =>
          `${String(i + 1).padStart(2, "0")}. ${it.description} (${it.qty} × ${formatINR(it.rate)}) = ${formatINR(it.qty * it.rate)}`,
      ),
      ``,
      `*Grand Total: ${formatINR(totals.grandTotal)}/-*`,
      `Status: ${draft.status}${draft.status === "PARTIAL" ? ` (Balance: ${formatINR(totals.balance)})` : ""}`,
      ``,
      db.settings.footerMessage,
    ];
    void navigator.clipboard.writeText(lines.join("\n"));
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2200);
  };

  /* ==============================================================
     SEPARATE LOGIN / ONE-TIME SETUP GATE
  ============================================================== */
  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#110c17] text-[#fffbfc]">
        <header className="border-b border-[#9056a2]/25 px-5 py-4">
          <div className="mx-auto flex max-w-5xl items-center justify-between">
            <div className="flex items-center gap-3">
              <GraphndoMark className="h-7 w-auto" color="#fffbfc" />
              <div>
                <p className="text-xs font-semibold tracking-[0.2em]">GRAPHNDO</p>
                <p className="text-[10px] text-[#c792da]">Invoice &amp; Receipt Studio</p>
              </div>
            </div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-xs text-[#d8cce0] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Admin
            </Link>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center p-5">
          <form
            onSubmit={(e) => void handleAuth(e)}
            className="w-full max-w-md space-y-5 rounded-2xl border border-[#9056a2]/30 bg-[#1a0f22] p-7 shadow-2xl"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#c792da]">
              <Lock className="h-3.5 w-3.5" />
              <span>{registered ? "Separate Invoice Login" : "One-Time Invoice Setup"}</span>
            </div>

            <div>
              <h1 className="text-2xl font-semibold text-white">
                {registered ? "Unlock Invoice Studio" : "Create Invoice Studio ID"}
              </h1>
              <p className="mt-1.5 text-sm text-[#c2b2cc]">
                {registered
                  ? "Protected with its own separate ID and password."
                  : "Set a dedicated ID and password just for GRAPHNDO billing."}
              </p>
            </div>

            <div className="space-y-4">
              <LabeledField label="Invoice Studio ID">
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="e.g. graphndo-billing"
                  className={inputCls}
                />
              </LabeledField>
              <LabeledField label="Password" hint="Min 6 characters">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className={inputCls}
                />
              </LabeledField>
            </div>

            <button
              type="submit"
              disabled={authBusy}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#9056a2] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#a667ba] disabled:opacity-50"
            >
              {authBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : registered ? (
                "Unlock Studio"
              ) : (
                "Create ID & Open Studio"
              )}
            </button>

            {authStatus && <p className="text-xs text-[#f0a8c8]">{authStatus}</p>}
          </form>
        </main>

        <footer className="border-t border-[#9056a2]/20 px-6 py-3 text-center text-[11px] text-[#8d7c98]">
          GRAPHNDO Design &amp; Creative Studio · Private Billing Module
        </footer>
      </div>
    );
  }

  /* ==============================================================
     AUTHENTICATED WORKSPACE — Futuristic Obsidian-Plum Studio Shell
  ============================================================== */
  const aiChips =
    suite === "letterhead"
      ? [
          "Project kickoff letter to Ayyan Clinic",
          "Payment reminder letter — polite & formal",
          "Thank you letter after website launch",
        ]
      : suite === "proposal"
        ? [
            "Bakery website + brand identity ₹18,000",
            "SaaS landing page + motion ₹25,000",
            "Video production studio portfolio ₹15,000",
          ]
        : [
            "Website ₹12,000 + hosting ₹2,500, paid",
            "5 posters ₹3,500, 50% advance paid",
            "Brand identity ₹15,000, unpaid",
          ];

  return (
    <div className="min-h-screen bg-[#09060D] pb-24 text-[#F8F5FA] lg:flex lg:pb-0">
      {/* Print-Only Exact A4 CSS */}
      <style jsx global>{`
        .print-only {
          display: none;
        }
        @media print {
          html,
          body {
            background: #fffbfc !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .print-only {
            display: block !important;
          }
          .print-sheet {
            box-shadow: none !important;
            margin: 0 !important;
            border: none !important;
            width: 210mm !important;
            min-height: 297mm !important;
          }
          @page {
            size: A4 portrait;
            margin: 0;
          }
        }
      `}</style>

      {/* Hidden Print-Only Copy */}
      {suite === "invoices" && db && draft && totals && (
        <div className="print-only">
          <A4InvoiceSheet draft={draft} settings={db.settings} totals={totals} forPrint />
        </div>
      )}

      {/* LEFT STICKY STUDIO RAIL */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col justify-between border-r border-white/[0.08] bg-[#0D0714] transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          railOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-5">
            <div className="flex items-center gap-2.5">
              <GraphndoMark className="h-6 w-auto" color="#F8F5FA" />
              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-white">GRAPHNDO</p>
                <p className="text-[10px] text-fuchsia-300/80">Business Studio</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRailOpen(false)}
              className="lg:hidden text-[#9b89aa] hover:text-white"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Primary Navigation */}
          <nav className="space-y-1 p-3">
            <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#6d5c7a]">
              Workspaces
            </p>
            {(
              [
                { id: "overview", label: "Overview", icon: LayoutDashboard },
                { id: "invoices", label: "Invoices & Bills", icon: ReceiptText },
                { id: "letterhead", label: "Letterhead", icon: FileText },
                { id: "proposal", label: "Proposals", icon: ScrollText },
                { id: "catalogue", label: "Catalogue", icon: BookOpen },
                { id: "ai", label: "AI & Integrations", icon: Bot },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = suite === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSuite(id);
                    setRailOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-gradient-to-r from-[#9333ea]/90 to-[#c026d3]/80 text-white shadow-lg shadow-fuchsia-900/30"
                      : "text-[#b6a3c2] hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    <span>{label}</span>
                  </span>
                  {id === "ai" && (
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  )}
                </button>
              );
            })}

            {suite === "invoices" && (
              <div className="pt-5">
                <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#6d5c7a]">
                  Invoice Views
                </p>
                {(
                  [
                    { id: "editor", label: "Editor", icon: FilePlus2 },
                    { id: "sales", label: `Sales & History (${db?.invoices.length ?? 0})`, icon: ReceiptText },
                    { id: "settings", label: "Bank & Settings", icon: Settings },
                  ] as const
                ).map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setTab(id);
                      setRailOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors ${
                      tab === id
                        ? "bg-white/[0.09] text-white"
                        : "text-[#9b89aa] hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            )}
          </nav>
        </div>

        {/* Bottom Stats + Links */}
        <div className="space-y-3 border-t border-white/[0.08] p-3">
          {db && (
            <div className="rounded-xl border border-white/[0.07] bg-[#120b18] p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-[#9b89aa]">
                <span>Total Billed</span>
                <span className="text-emerald-400">Live</span>
              </div>
              <p className="font-mono text-lg font-bold text-white">
                {formatINR(salesStats.totalBilled)}
              </p>
              <p className="text-[11px] text-[#8d7c98]">
                Collected {formatINR(salesStats.collected)} · {salesStats.count} docs
              </p>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <Link
              href="/admin"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] py-2 text-xs text-[#d8c8e6] hover:bg-white/[0.05] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Admin
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.1] px-3 py-2 text-xs text-[#b6a3c2] hover:border-red-400/40 hover:text-red-300"
              title="Lock Studio"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile backdrop when drawer is open */}
      {railOpen && (
        <div
          className="no-print fixed inset-0 z-30 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setRailOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* RIGHT MAIN WORKSPACE */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sleek Top Action Bar */}
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#09060D]/88 px-4 backdrop-blur-xl md:px-7">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setRailOpen(true)}
              className="lg:hidden rounded-lg border border-white/12 p-2 text-white"
              aria-label="Open studio navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-white md:text-base">
                {suite === "overview"
                  ? "Studio Overview"
                  : suite === "invoices"
                    ? tab === "sales"
                      ? "Sales & Invoice History"
                      : tab === "settings"
                        ? "Bank & Security Settings"
                        : "Invoice & Receipt Editor"
                    : suite === "letterhead"
                      ? "Official Letterhead"
                    : suite === "proposal"
                      ? "Project Proposal & Quotation"
                      : suite === "catalogue"
                        ? "Public Service Catalogue"
                        : "AI & Integrations"}
              </h1>
            </div>
          </div>

          {suite === "invoices" && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleNewInvoice}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.08]"
              >
                <FilePlus2 className="h-3.5 w-3.5" /> New
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                disabled={!draft}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/[0.12]"
              >
                <Eye className="h-3.5 w-3.5" /> Preview
              </button>
              <button
                type="button"
                onClick={() => void handleSaveCurrent()}
                disabled={saving || !draft}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-fuchsia-900/30 hover:opacity-95 disabled:opacity-50"
              >
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">Save</span>
              </button>
            </div>
          )}
        </header>

        {/* Toast */}
        {toast && (
          <div className="no-print fixed bottom-20 right-4 z-50 rounded-xl border border-fuchsia-400/40 bg-[#180d22] px-4 py-2.5 text-xs font-medium text-white shadow-2xl md:bottom-6 md:right-6">
            {toast}
          </div>
        )}

        {/* Main Content */}
        {loadingDb || !db || !draft || !totals ? (
          <div className="no-print flex min-h-[60vh] items-center justify-center gap-2 text-sm text-[#c2b2cc]">
            <Loader2 className="h-4 w-4 animate-spin text-fuchsia-400" /> Loading GRAPHNDO Studio...
          </div>
        ) : (
          <main className="no-print mx-auto w-full max-w-5xl space-y-5 px-4 py-6 md:px-7">
            {/* SLEEK FUTURISTIC AI COMMAND BAR (Invoices, Letterhead, Proposal) */}
            {suite !== "ai" && suite !== "overview" && suite !== "catalogue" && (
              <div className="relative overflow-hidden rounded-2xl border border-fuchsia-400/25 bg-gradient-to-r from-[#1c0e28] via-[#130a1c] to-[#1a0d24] p-3.5 shadow-xl shadow-black/30">
                <form
                  onSubmit={(e) => void handleAiGenerate(e)}
                  className="flex flex-col gap-2 sm:flex-row sm:items-center"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500/30 to-purple-600/20 text-fuchsia-300 border border-fuchsia-400/30">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <input
                    type="text"
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder={
                      suite === "letterhead"
                        ? "Tell Gemini what letter to draft..."
                        : suite === "proposal"
                          ? "Describe the project & budget for a full proposal..."
                          : "Describe the invoice (client, items, rates, payment status)..."
                    }
                    className="flex-1 bg-transparent px-2 py-2 text-sm text-white placeholder-[#8a7597] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={aiBusy || !aiPrompt.trim()}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-fuchsia-900/30 transition-opacity hover:opacity-95 disabled:opacity-40"
                  >
                    {aiBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                    <span>{aiBusy ? "Drafting..." : "Generate"}</span>
                  </button>
                </form>

                <div className="mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5 pl-0 sm:flex-wrap sm:overflow-visible sm:pl-11">
                  {aiChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setAiPrompt(chip)}
                      className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] text-[#b9a7c8] transition-colors hover:border-fuchsia-400/40 hover:bg-fuchsia-500/10 hover:text-white"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* OVERVIEW DASHBOARD WITH ANIMATED KPI CARDS */}
            {suite === "overview" && (
              <div className="space-y-6">
                {/* Animated KPI Grid */}
                <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
                  {[
                    {
                      label: "Total Billed",
                      value: salesStats.totalBilled,
                      prefix: "₹",
                      sub: "Invoices & Receipts",
                      glow: "from-fuchsia-500/20 to-purple-600/5 border-fuchsia-400/25",
                      valColor: "text-white",
                    },
                    {
                      label: "Collected",
                      value: salesStats.collected,
                      prefix: "₹",
                      sub:
                        salesStats.totalBilled > 0
                          ? `${Math.round((salesStats.collected / salesStats.totalBilled) * 100)}% collected`
                          : "Ready to bill",
                      glow: "from-emerald-500/15 to-emerald-600/5 border-emerald-400/25",
                      valColor: "text-emerald-300",
                    },
                    {
                      label: "Pending Due",
                      value: salesStats.pending,
                      prefix: "₹",
                      sub: "Awaiting payment",
                      glow: "from-amber-500/15 to-orange-600/5 border-amber-400/25",
                      valColor: "text-amber-300",
                    },
                    {
                      label: "Total Documents",
                      value:
                        db.invoices.length +
                        (docsDb?.letterheads.length ?? 0) +
                        (docsDb?.proposals.length ?? 0),
                      prefix: "",
                      sub: `${db.invoices.length} Inv · ${docsDb?.letterheads.length ?? 0} Ltr · ${docsDb?.proposals.length ?? 0} Prop`,
                      glow: "from-sky-500/15 to-indigo-600/5 border-sky-400/25",
                      valColor: "text-sky-200",
                    },
                  ].map((kpi, idx) => (
                    <motion.div
                      key={kpi.label}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.06 }}
                      className={`rounded-2xl border bg-gradient-to-br p-5 ${kpi.glow}`}
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#b9a7c8]">
                        {kpi.label}
                      </p>
                      <p className={`mt-2 font-mono text-2xl font-bold md:text-3xl ${kpi.valColor}`}>
                        <AnimatedKpiValue value={kpi.value} prefix={kpi.prefix} />
                      </p>
                      <p className="mt-1.5 text-[11px] text-[#9b89aa]">{kpi.sub}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Collection Progress Bar */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.2 }}
                  className="rounded-2xl border border-white/[0.08] bg-[#120b18] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-2 font-semibold text-white">
                      <TrendingUp className="h-4 w-4 text-fuchsia-400" />
                      Revenue Collection Rate
                    </span>
                    <span className="font-mono font-semibold text-emerald-300">
                      {salesStats.totalBilled > 0
                        ? `${Math.round((salesStats.collected / salesStats.totalBilled) * 100)}%`
                        : "0%"}
                    </span>
                  </div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{
                        width: `${
                          salesStats.totalBilled > 0
                            ? Math.min(100, (salesStats.collected / salesStats.totalBilled) * 100)
                            : 0
                        }%`,
                      }}
                      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#a855f7] via-[#ec4899] to-emerald-400"
                    />
                  </div>
                </motion.div>

                {/* Quick Launch Actions */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {[
                    {
                      label: "New Invoice",
                      desc: "Bill a client",
                      icon: ReceiptText,
                      action: () => {
                        handleNewInvoice();
                        setSuite("invoices");
                        setMobileStep(1);
                      },
                    },
                    {
                      label: "New Letterhead",
                      desc: "Official letter",
                      icon: FileText,
                      action: () => setSuite("letterhead"),
                    },
                    {
                      label: "New Proposal",
                      desc: "Quote & scope",
                      icon: ScrollText,
                      action: () => setSuite("proposal"),
                    },
                    {
                      label: "Catalogue",
                      desc: "Upload & share",
                      icon: BookOpen,
                      action: () => setSuite("catalogue"),
                    },
                    {
                      label: "AI & Bots",
                      desc: "Gemini / WhatsApp",
                      icon: Bot,
                      action: () => setSuite("ai"),
                    },
                  ].map(({ label, desc, icon: Icon, action }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={action}
                      className="group flex flex-col items-start gap-2 rounded-2xl border border-white/[0.08] bg-[#120b18] p-4 text-left transition-all hover:border-fuchsia-400/40 hover:bg-[#1b1026]"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fuchsia-500/15 text-fuchsia-300 transition-colors group-hover:bg-fuchsia-500 group-hover:text-white">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-white">{label}</p>
                        <p className="text-[11px] text-[#9b89aa]">{desc}</p>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Recent Invoices */}
                <div className="rounded-2xl border border-white/[0.08] bg-[#120b18] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-[0.16em] text-[#c792da]">
                      Recent Invoices
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setSuite("invoices");
                        setTab("sales");
                      }}
                      className="text-xs font-medium text-fuchsia-300 hover:text-white"
                    >
                      View all →
                    </button>
                  </div>
                  <div className="divide-y divide-white/[0.06]">
                    {db.invoices.slice(0, 5).map((inv) => {
                      const t = calcTotals(inv);
                      return (
                        <div
                          key={inv.id}
                          className="flex flex-wrap items-center justify-between gap-3 py-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-white">
                              {inv.clientName || "Untitled Client"}
                            </p>
                            <p className="text-[11px] text-[#9b89aa]">
                              {inv.kind} · #{inv.number} · {inv.invoiceDate}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-sm font-bold text-white">
                              {formatINR(t.grandTotal)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setDraft(inv);
                                setSuite("invoices");
                                setTab("editor");
                                setMobileStep(1);
                              }}
                              className="rounded-lg border border-white/12 px-2.5 py-1 text-[11px] text-[#e6dceb] hover:border-fuchsia-400/50 hover:text-white"
                            >
                              Open
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* CATALOGUE MANAGER (Public link: /catalogue) */}
            {suite === "catalogue" && (
              <CatalogueManager
                db={catalogueDb}
                onSaveDb={persistCatalogueDb}
                saving={saving}
              />
            )}

            {/* AI & INTEGRATIONS HUB */}
            {suite === "ai" && (
              <StudioAiIntegrations
                onQuickPrompt={(targetSuite, promptText) => {
                  setSuite(targetSuite === "invoice" ? "invoices" : targetSuite);
                  setAiPrompt(promptText);
                }}
              />
            )}

            {/* LETTERHEAD GENERATOR */}
            {suite === "letterhead" && docsDb && activeLetterhead && (
              <LetterheadGenerator
                items={docsDb.letterheads}
                active={activeLetterhead}
                onChangeActive={setActiveLetterhead}
                onSave={handleSaveLetterhead}
                onDelete={handleDeleteLetterhead}
                saving={saving}
              />
            )}

            {/* PROPOSAL & QUOTATION GENERATOR */}
            {suite === "proposal" && docsDb && activeProposal && (
              <ProposalGenerator
                items={docsDb.proposals}
                active={activeProposal}
                onChangeActive={setActiveProposal}
                onSave={handleSaveProposal}
                onDelete={handleDeleteProposal}
                saving={saving}
              />
            )}

            {/* INVOICE EDITOR */}
            {suite === "invoices" && tab === "editor" && (
            <div className="space-y-6">
              {/* Live Grand Total Summary Strip */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#9056a2]/30 bg-gradient-to-r from-[#22122b] to-[#170e1f] px-5 py-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c792da]">
                    {draft.kind} · #{draft.number}
                  </p>
                  <p className="mt-0.5 text-2xl font-bold text-white md:text-3xl">
                    {formatINR(totals.grandTotal)}
                    <span className="ml-2 text-xs font-normal text-[#c2b2cc]">
                      {draft.status === "PARTIAL"
                        ? `(Balance: ${formatINR(totals.balance)})`
                        : draft.status}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#9056a2]/40 bg-[#110c17] px-3.5 py-2 text-xs font-medium text-white hover:border-[#c792da]"
                  >
                    {copiedSummary ? <Check className="h-3.5 w-3.5 text-[#c792da]" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedSummary ? "Copied!" : "WhatsApp"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#fffbfc] px-4 py-2 text-xs font-bold text-[#31122e] hover:bg-[#f0e4f5]"
                  >
                    <Eye className="h-3.5 w-3.5" /> Open Preview
                  </button>
                </div>
              </div>

              {/* Interactive 4-Step Tabbed Wizard (Unified on Desktop & Mobile!) */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-4 gap-2 rounded-2xl border border-white/[0.08] bg-[#120b18] p-1.5">
                  {(
                    [
                      { id: 1, label: "1. Doc" },
                      { id: 2, label: "2. Client" },
                      { id: 3, label: `3. Items (${draft.items.length})` },
                      { id: 4, label: "4. Payment" },
                    ] as const
                  ).map((step) => {
                    const active = !mobileShowAll && mobileStep === step.id;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        onClick={() => {
                          setMobileShowAll(false);
                          setMobileStep(step.id);
                        }}
                        className={`rounded-xl py-2.5 text-xs font-semibold transition-all ${
                          active
                            ? "bg-gradient-to-r from-[#a855f7] to-[#ec4899] text-white shadow-lg shadow-fuchsia-900/30"
                            : "text-[#9b89aa] hover:bg-white/[0.05] hover:text-white"
                        }`}
                      >
                        {step.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between px-1 text-[11px]">
                  <span className="text-[#9b89aa]">
                    {mobileShowAll
                      ? "Showing all 4 steps"
                      : `Step ${mobileStep} of 4`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileShowAll((v) => !v)}
                    className="font-medium text-fuchsia-300 underline-offset-2 hover:underline"
                  >
                    {mobileShowAll ? "Guided tabs" : "Show all cards"}
                  </button>
                </div>
              </div>

              {/* Card 1: Document Info */}
              <section
                className={`${
                  !mobileShowAll && mobileStep !== 1 ? "hidden" : "block"
                } space-y-4 rounded-2xl border border-[#9056a2]/25 bg-[#120b18] p-5 md:p-6`}
              >
                <h2 className="border-b border-[#9056a2]/20 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#c792da]">
                  01 / Document Details
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <LabeledField label="Document Type">
                    <select
                      value={draft.kind}
                      onChange={(e) => setDraft({ ...draft, kind: e.target.value as DocumentKind })}
                      className={inputCls}
                    >
                      <option value="INVOICE">INVOICE</option>
                      <option value="RECEIPT">RECEIPT</option>
                      <option value="QUOTATION">QUOTATION</option>
                    </select>
                  </LabeledField>
                  <LabeledField label="Payment Status">
                    <select
                      value={draft.status}
                      onChange={(e) => setDraft({ ...draft, status: e.target.value as PaymentStatus })}
                      className={inputCls}
                    >
                      <option value="UNPAID">UNPAID</option>
                      <option value="PARTIAL">PARTIAL</option>
                      <option value="PAID">PAID</option>
                    </select>
                  </LabeledField>
                  <LabeledField label="Invoice Number">
                    <input
                      type="text"
                      value={draft.number}
                      onChange={(e) => setDraft({ ...draft, number: e.target.value })}
                      className={inputCls}
                    />
                  </LabeledField>
                  <LabeledField label="Invoice Date">
                    <input
                      type="date"
                      value={draft.invoiceDate}
                      onChange={(e) => setDraft({ ...draft, invoiceDate: e.target.value })}
                      className={inputCls}
                    />
                  </LabeledField>
                </div>
                <LabeledField label="Due Date / Payment Term" hint="e.g. Before project commencement">
                  <input
                    type="text"
                    value={draft.dueDate}
                    onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
                    placeholder="Before project commencement"
                    className={inputCls}
                  />
                </LabeledField>
              </section>

              {/* Card 2: Client Info */}
              <section
                className={`${
                  !mobileShowAll && mobileStep !== 2 ? "hidden" : "block"
                } space-y-4 rounded-2xl border border-[#9056a2]/25 bg-[#120b18] p-5 md:p-6`}
              >
                <h2 className="border-b border-[#9056a2]/20 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#c792da]">
                  02 / Bill To (Client Details)
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <LabeledField label="Client / Business Name">
                    <input
                      type="text"
                      value={draft.clientName}
                      onChange={(e) => setDraft({ ...draft, clientName: e.target.value })}
                      placeholder="e.g. Rosh Eventos"
                      className={inputCls}
                    />
                  </LabeledField>
                  <LabeledField label="Client Phone Number">
                    <input
                      type="tel"
                      value={draft.clientPhone}
                      onChange={(e) => setDraft({ ...draft, clientPhone: e.target.value })}
                      placeholder="+91 ..."
                      className={inputCls}
                    />
                  </LabeledField>
                  <LabeledField label="Client Address">
                    <textarea
                      rows={2}
                      value={draft.clientAddress}
                      onChange={(e) => setDraft({ ...draft, clientAddress: e.target.value })}
                      placeholder="Street, Town, District - Pincode"
                      className={inputCls}
                    />
                  </LabeledField>
                  <LabeledField label="Client Email" hint="Optional">
                    <input
                      type="email"
                      value={draft.clientEmail}
                      onChange={(e) => setDraft({ ...draft, clientEmail: e.target.value })}
                      placeholder="client@email.com"
                      className={inputCls}
                    />
                  </LabeledField>
                </div>
              </section>

              {/* Card 3: Line Items (Crystal Clear Labels + Auto Row Total!) */}
              <section
                className={`${
                  !mobileShowAll && mobileStep !== 3 ? "hidden" : "block"
                } space-y-4 rounded-2xl border border-[#9056a2]/25 bg-[#120b18] p-5 md:p-6`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#9056a2]/20 pb-3">
                  <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-[#c792da]">
                    03 / Services &amp; Line Items
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        items: [
                          ...draft.items,
                          { id: `li-${Date.now()}`, description: "", qty: 1, rate: 0 },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#9056a2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#a667ba]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Item
                  </button>
                </div>

                <div className="space-y-4">
                  {draft.items.map((item, idx) => {
                    const rowAmt = (Number(item.qty) || 0) * (Number(item.rate) || 0);
                    return (
                      <div
                        key={item.id}
                        className="space-y-3 rounded-xl border border-[#9056a2]/25 bg-[#110c17] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#c792da]">
                            Item #{String(idx + 1).padStart(2, "0")}
                          </span>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-bold text-white">
                              {formatINR(rowAmt)}
                            </span>
                            {draft.items.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft({
                                    ...draft,
                                    items: draft.items.filter((x) => x.id !== item.id),
                                  })
                                }
                                className="rounded p-1 text-red-400/80 hover:bg-red-500/10 hover:text-red-300"
                                title="Delete row"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </div>

                        <LabeledField label="Service / Item Description">
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                items: draft.items.map((x) =>
                                  x.id === item.id ? { ...x, description: e.target.value } : x,
                                ),
                              })
                            }
                            placeholder="e.g. Website development (portfolio)"
                            className={inputCls}
                          />
                        </LabeledField>

                        <div className="grid grid-cols-2 gap-3">
                          <LabeledField label="Quantity (Qty)">
                            <input
                              type="number"
                              min={0}
                              value={item.qty}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  items: draft.items.map((x) =>
                                    x.id === item.id ? { ...x, qty: Number(e.target.value) || 0 } : x,
                                  ),
                                })
                              }
                              className={inputCls}
                            />
                          </LabeledField>
                          <LabeledField label="Rate per Unit (₹)">
                            <input
                              type="number"
                              min={0}
                              value={item.rate}
                              onChange={(e) =>
                                setDraft({
                                  ...draft,
                                  items: draft.items.map((x) =>
                                    x.id === item.id ? { ...x, rate: Number(e.target.value) || 0 } : x,
                                  ),
                                })
                              }
                              className={inputCls}
                            />
                          </LabeledField>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Card 4: Pricing, Tax & Notes */}
              <section
                className={`${
                  !mobileShowAll && mobileStep !== 4 ? "hidden" : "block"
                } space-y-4 rounded-2xl border border-[#9056a2]/25 bg-[#120b18] p-5 md:p-6`}
              >
                <h2 className="border-b border-[#9056a2]/20 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#c792da]">
                  04 / Discount, Tax &amp; Notes
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <LabeledField label="Discount (%)" hint="Optional">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={draft.discountPercent}
                      onChange={(e) =>
                        setDraft({ ...draft, discountPercent: Number(e.target.value) || 0 })
                      }
                      className={inputCls}
                    />
                  </LabeledField>
                  <LabeledField label="GST / Tax (%)" hint="Optional">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={draft.taxPercent}
                      onChange={(e) =>
                        setDraft({ ...draft, taxPercent: Number(e.target.value) || 0 })
                      }
                      className={inputCls}
                    />
                  </LabeledField>
                  {draft.status === "PARTIAL" && (
                    <LabeledField label="Amount Paid (₹)">
                      <input
                        type="number"
                        min={0}
                        value={draft.amountPaid}
                        onChange={(e) =>
                          setDraft({ ...draft, amountPaid: Number(e.target.value) || 0 })
                        }
                        className={inputCls}
                      />
                    </LabeledField>
                  )}
                </div>

                <label className="flex items-center gap-2.5 text-sm text-[#e6dceb] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={draft.showBankDetails}
                    onChange={(e) => setDraft({ ...draft, showBankDetails: e.target.checked })}
                    className="h-4 w-4 accent-[#9056a2]"
                  />
                  <span>Include Bank &amp; UPI details on the printed invoice</span>
                </label>

                <LabeledField label="Notes / Payment Terms" hint="Optional">
                  <textarea
                    rows={3}
                    value={draft.notes}
                    onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                    placeholder="e.g. 50% advance before design kickoff, balance on final delivery."
                    className={inputCls}
                  />
                </LabeledField>
              </section>

              {/* Unified Guided Next / Back Controls (Desktop & Mobile) */}
              {!mobileShowAll && (
                <div className="flex items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    disabled={mobileStep === 1}
                    onClick={() =>
                      setMobileStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : 1))
                    }
                    className="flex-1 sm:flex-none sm:min-w-[140px] rounded-xl border border-white/15 bg-[#120b18] py-3 px-5 text-xs font-semibold text-white hover:bg-white/[0.06] disabled:opacity-35"
                  >
                    ← Back
                  </button>
                  {mobileStep < 4 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setMobileStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : 4))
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
                      Preview A4 Invoice →
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ==========================================================
              TAB 2: SALES & HISTORY DASHBOARD
          ========================================================== */}
          {suite === "invoices" && tab === "sales" && (
            <div className="space-y-6">
              {/* Revenue KPI Cards */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { label: "Total Billed", val: formatINR(salesStats.totalBilled), accent: "text-white" },
                  { label: "Collected (Paid)", val: formatINR(salesStats.collected), accent: "text-emerald-300" },
                  { label: "Pending Balance", val: formatINR(salesStats.pending), accent: "text-[#f0a8c8]" },
                  { label: "Saved Docs", val: String(salesStats.count), accent: "text-[#c792da]" },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-[#9056a2]/25 bg-[#160e1d] p-4"
                  >
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#b6a3c2]">
                      {kpi.label}
                    </p>
                    <p className={`mt-1.5 text-xl font-bold md:text-2xl ${kpi.accent}`}>
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>

              {/* Search & Status Filter */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9b88a7]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search client or invoice number..."
                    className="w-full rounded-lg border border-[#9056a2]/30 bg-[#160e1d] py-2.5 pl-10 pr-4 text-sm text-white placeholder-[#7d6c87] focus:border-[#c792da] focus:outline-none"
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(["ALL", "PAID", "PARTIAL", "UNPAID"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusFilter(s)}
                      className={`rounded-md px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                        statusFilter === s
                          ? "bg-[#9056a2] text-white"
                          : "border border-[#9056a2]/25 bg-[#160e1d] text-[#c2b2cc] hover:text-white"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Saved Invoices List */}
              {filteredHistory.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#9056a2]/30 bg-[#160e1d] py-14 text-center">
                  <p className="text-sm text-[#c2b2cc]">No matching invoices found.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredHistory.map((inv) => {
                    const t = calcTotals(inv);
                    return (
                      <div
                        key={inv.id}
                        className="flex flex-col gap-4 rounded-xl border border-[#9056a2]/25 bg-[#160e1d] p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#c792da]">
                              {inv.kind} · #{inv.number}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                                inv.status === "PAID"
                                  ? "bg-emerald-500/20 text-emerald-300"
                                  : inv.status === "PARTIAL"
                                    ? "bg-amber-500/20 text-amber-300"
                                    : "bg-[#9056a2]/25 text-[#e6c8f2]"
                              }`}
                            >
                              {inv.status}
                            </span>
                          </div>
                          <p className="truncate text-base font-semibold text-white">
                            {inv.clientName || "Untitled Client"}
                          </p>
                          <p className="text-xs text-[#b6a3c2]">
                            {inv.invoiceDate} · <strong className="text-white">{formatINR(t.grandTotal)}</strong>
                            {inv.status === "PARTIAL" && ` (Balance: ${formatINR(t.balance)})`}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setDraft(inv);
                              setPreviewOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-[#fffbfc] px-3 py-1.5 text-xs font-semibold text-[#31122e]"
                          >
                            <Eye className="h-3.5 w-3.5" /> Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDraft(inv);
                              setTab("editor");
                            }}
                            className="rounded-md border border-[#9056a2]/35 px-3 py-1.5 text-xs text-white hover:bg-[#31122e]"
                          >
                            Edit
                          </button>
                          {inv.status !== "PAID" && (
                            <button
                              type="button"
                              onClick={() => void handleMarkPaid(inv)}
                              className="rounded-md border border-emerald-500/40 px-3 py-1.5 text-xs text-emerald-300 hover:bg-emerald-500/10"
                            >
                              Mark Paid
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDuplicate(inv)}
                            className="rounded-md border border-white/15 px-3 py-1.5 text-xs text-[#d8cce0] hover:text-white"
                          >
                            Duplicate
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteInvoice(inv.id)}
                            className="rounded-md border border-red-500/25 p-1.5 text-red-400 hover:bg-red-500/10"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==========================================================
              TAB 3: STUDIO, BANK & SEPARATE LOGIN SETTINGS
          ========================================================== */}
          {suite === "invoices" && tab === "settings" && (
            <div className="space-y-6">
              <section className="space-y-4 rounded-2xl border border-[#9056a2]/25 bg-[#160e1d] p-5 md:p-6">
                <h2 className="border-b border-[#9056a2]/20 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#c792da]">
                  Studio &amp; Bank Details (Private)
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(
                    [
                      ["senderName", "Sender Name"],
                      ["email", "Studio Email"],
                      ["phone", "Phone Number"],
                      ["address", "Studio Address"],
                      ["bankBranch", "Bank Branch"],
                      ["accountNo", "Account Number"],
                      ["ifscCode", "IFSC Code"],
                      ["upiId", "UPI ID (optional)"],
                      ["numberPrefix", "Invoice Prefix (e.g. GND/2026/)"],
                      ["footerMessage", "Footer Sign-off"],
                    ] as const
                  ).map(([key, label]) => (
                    <LabeledField key={key} label={label}>
                      <input
                        type="text"
                        value={db.settings[key]}
                        onChange={(e) =>
                          setDb({
                            ...db,
                            settings: { ...db.settings, [key]: e.target.value },
                          })
                        }
                        className={inputCls}
                      />
                    </LabeledField>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => void persistDb(db, "Studio & bank settings saved!")}
                  className="rounded-lg bg-[#9056a2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#a667ba]"
                >
                  Save Studio Settings
                </button>
              </section>

              <form
                onSubmit={(e) => void handleUpdateCreds(e)}
                className="space-y-4 rounded-2xl border border-[#9056a2]/25 bg-[#160e1d] p-5 md:p-6"
              >
                <h2 className="border-b border-[#9056a2]/20 pb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#c792da]">
                  Update Separate Invoice Studio Login
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <LabeledField label="Current Password">
                    <input
                      type="password"
                      required
                      value={curPw}
                      onChange={(e) => setCurPw(e.target.value)}
                      className={inputCls}
                    />
                  </LabeledField>
                  <LabeledField label="New Login ID" hint="Optional">
                    <input
                      type="text"
                      value={nextId}
                      onChange={(e) => setNextId(e.target.value)}
                      className={inputCls}
                    />
                  </LabeledField>
                  <LabeledField label="New Password" hint="Optional">
                    <input
                      type="password"
                      value={nextPw}
                      onChange={(e) => setNextPw(e.target.value)}
                      className={inputCls}
                    />
                  </LabeledField>
                </div>
                <button
                  type="submit"
                  className="rounded-lg border border-[#9056a2]/50 px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#31122e]"
                >
                  Update Login Credentials
                </button>
                {credMsg && <p className="text-xs text-[#c792da]">{credMsg}</p>}
              </form>
            </div>
          )}
        </main>
        )}
      </div>

      {/* Sticky Mobile App Bottom Navigation Bar */}
      <nav
        aria-label="Mobile studio workspaces"
        className="no-print fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-white/[0.1] bg-[#0D0714]/95 px-1 py-2 backdrop-blur-xl lg:hidden"
      >
        {(
          [
            { id: "overview", label: "Home", icon: LayoutDashboard },
            { id: "invoices", label: "Bills", icon: ReceiptText },
            { id: "letterhead", label: "Letters", icon: FileText },
            { id: "proposal", label: "Quotes", icon: ScrollText },
            { id: "catalogue", label: "Catalog", icon: BookOpen },
            { id: "ai", label: "AI", icon: Bot },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = suite === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSuite(id)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition-colors ${
                active ? "bg-fuchsia-500/20 text-fuchsia-300" : "text-[#9b89aa]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>

      {/* FULL-SCREEN A4 INVOICE PREVIEW MODAL */}
      {previewOpen && db && draft && totals && (
        <div className="no-print fixed inset-0 z-50 flex flex-col bg-[#0d0812]/95 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#9056a2]/25 bg-[#160e1d] px-4 py-3 md:px-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#c792da]">
                Live A4 Preview
              </p>
              <p className="text-sm font-semibold text-white">
                {draft.kind} #{draft.number} — {draft.clientName || "Client"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopySummary}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#9056a2]/40 px-3 py-2 text-xs text-white hover:bg-[#31122e]"
              >
                {copiedSummary ? <Check className="h-3.5 w-3.5 text-[#c792da]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedSummary ? "Copied" : "WhatsApp"}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#9056a2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#a667ba]"
              >
                <Printer className="h-3.5 w-3.5" /> Print / Save PDF
              </button>
              <button
                type="button"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg border border-white/20 p-2 text-white hover:border-[#c792da]"
                aria-label="Close preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4 md:p-8">
            <ResponsiveA4Scale>
              <A4InvoiceSheet draft={draft} settings={db.settings} totals={totals} />
            </ResponsiveA4Scale>
          </div>
        </div>
      )}
    </div>
  );
}
