"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  FilePlus2,
  History,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Printer,
  Save,
  Settings,
  Trash2,
} from "lucide-react";
import type {
  DocumentKind,
  InvoiceDatabase,
  InvoiceRecord,
  PaymentStatus,
} from "@/types/invoice";
import { GraphndoMark } from "./graphndo-logo";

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

export function InvoiceStudio({
  initialRegistered,
  initialAuthenticated,
}: InvoiceStudioProps) {
  const [registered, setRegistered] = useState(initialRegistered);
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);

  // Auth form state
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [authStatus, setAuthStatus] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  // App state
  const [db, setDb] = useState<InvoiceDatabase | null>(null);
  const [draft, setDraft] = useState<InvoiceRecord | null>(null);
  const [tab, setTab] = useState<"editor" | "history" | "settings">("editor");
  const [loadingDb, setLoadingDb] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  // Update credentials inside Settings
  const [curPw, setCurPw] = useState("");
  const [nextId, setNextId] = useState("");
  const [nextPw, setNextPw] = useState("");
  const [credMsg, setCredMsg] = useState("");

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((p) => (p === msg ? null : p)), 3000);
  }, []);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;

    async function fetchInvoices() {
      try {
        const res = await fetch("/api/admin/invoices/data", { cache: "no-store" });
        if (!active) return;
        if (res.status === 401) {
          setAuthenticated(false);
          return;
        }
        const data = (await res.json()) as InvoiceDatabase;
        if (!active) return;
        setDb(data);
        setDraft(
          data.invoices[0] ??
            createEmptyInvoice(data.settings.numberPrefix, data.settings.nextSequence),
        );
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
     SEPARATE LOGIN / ONE-TIME SETUP GATE (GRAPHNDO PLUM THEME)
  ============================================================== */
  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-[#110c17] text-[#fffbfc]">
        <header className="border-b border-[#9056a2]/25 px-6 py-4">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            <div className="flex items-center gap-3">
              <GraphndoMark className="h-7 w-auto" color="#fffbfc" />
              <div>
                <p className="text-xs font-semibold tracking-[0.2em]">GRAPHNDO</p>
                <p className="text-[10px] text-[#9056a2]">Invoice &amp; Receipt Studio</p>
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
            className="w-full max-w-md space-y-5 rounded-xl border border-[#9056a2]/30 bg-[#1a0f22] p-7 shadow-2xl"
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
                  ? "This billing workspace is protected with its own separate ID and password."
                  : "Set a dedicated ID and password just for GRAPHNDO invoices, receipts, and bank details."}
              </p>
            </div>

            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#d8cce0]">
                  Invoice Studio ID
                </label>
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="e.g. graphndo-billing"
                  className="w-full rounded-lg border border-[#9056a2]/30 bg-[#110c17] px-3.5 py-2.5 text-sm text-white placeholder-[#7d6c87] focus:border-[#9056a2] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium text-[#d8cce0]">Password</label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-lg border border-[#9056a2]/30 bg-[#110c17] px-3.5 py-2.5 text-sm text-white placeholder-[#7d6c87] focus:border-[#9056a2] focus:outline-none"
                />
              </div>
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

            {authStatus && (
              <p className="text-xs text-[#f0a8c8]">{authStatus}</p>
            )}
          </form>
        </main>

        <footer className="border-t border-[#9056a2]/20 px-6 py-3 text-center text-[11px] text-[#8d7c98]">
          GRAPHNDO Design &amp; Creative Studio · Protected Billing Module
        </footer>
      </div>
    );
  }

  /* ==============================================================
     AUTHENTICATED INVOICE STUDIO WORKSPACE
  ============================================================== */
  return (
    <div className="min-h-screen bg-[#110c17] text-[#fffbfc]">
      {/* Exact A4 Print Styles */}
      <style jsx global>{`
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

      {/* Top Toolbar (Hidden on Print) */}
      <header className="no-print sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[#9056a2]/25 bg-[#160e1d]/95 px-4 py-3 backdrop-blur-md md:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 rounded-md border border-[#9056a2]/30 px-2.5 py-1.5 text-xs text-[#d8cce0] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Admin
          </Link>
          <div className="flex items-center gap-2">
            <GraphndoMark className="h-6 w-auto" color="#fffbfc" />
            <span className="text-sm font-semibold tracking-[0.12em]">
              GRAPHNDO <span className="text-[#c792da] font-normal">Invoices</span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleNewInvoice}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#9056a2]/40 px-3 py-1.5 text-xs text-[#fffbfc] hover:bg-[#31122e]"
          >
            <FilePlus2 className="h-3.5 w-3.5" /> New
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#9056a2]/40 px-3 py-1.5 text-xs text-[#fffbfc] hover:bg-[#31122e]"
          >
            {copiedSummary ? <Check className="h-3.5 w-3.5 text-[#c792da]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedSummary ? "Copied" : "WhatsApp Summary"}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSaveCurrent()}
            disabled={saving || !draft}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#31122e] border border-[#9056a2]/50 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#491b44] disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#9056a2] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#a667ba]"
          >
            <Printer className="h-3.5 w-3.5" /> Print / Save PDF
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            title="Lock Invoice Studio"
            className="rounded-md border border-white/15 p-1.5 text-[#c2b2cc] hover:border-red-400/50 hover:text-red-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 rounded-lg border border-[#9056a2] bg-[#1a0f22] px-4 py-2.5 text-xs font-medium text-white shadow-2xl">
          {toast}
        </div>
      )}

      {loadingDb || !db || !draft || !totals ? (
        <div className="flex min-h-[70vh] items-center justify-center gap-2 text-sm text-[#c2b2cc]">
          <Loader2 className="h-4 w-4 animate-spin text-[#9056a2]" /> Loading Invoice Studio...
        </div>
      ) : (
        <div className="mx-auto grid max-w-[1600px] gap-6 p-4 md:p-6 xl:grid-cols-[440px_1fr] print:block print:p-0">
          {/* LEFT EDITOR SIDEBAR (Hidden on Print) */}
          <aside className="no-print space-y-4 rounded-xl border border-[#9056a2]/25 bg-[#160e1d] p-4 h-fit">
            {/* Tabs */}
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#110c17] p-1 text-xs">
              {(
                [
                  { id: "editor", label: "Editor", icon: FilePlus2 },
                  { id: "history", label: `History (${db.invoices.length})`, icon: History },
                  { id: "settings", label: "Settings", icon: Settings },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex items-center justify-center gap-1.5 rounded-md py-2 font-medium transition-colors ${
                    tab === id
                      ? "bg-[#9056a2] text-white"
                      : "text-[#b6a3c2] hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            {/* EDITOR TAB */}
            {tab === "editor" && (
              <div className="space-y-4">
                {/* Doc Type & Payment Status */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-medium text-[#b6a3c2]">Type</label>
                    <select
                      value={draft.kind}
                      onChange={(e) => setDraft({ ...draft, kind: e.target.value as DocumentKind })}
                      className="mt-1 w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-2 text-xs text-white focus:border-[#9056a2] focus:outline-none"
                    >
                      <option value="INVOICE">INVOICE</option>
                      <option value="RECEIPT">RECEIPT</option>
                      <option value="QUOTATION">QUOTATION</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-[#b6a3c2]">Payment Status</label>
                    <select
                      value={draft.status}
                      onChange={(e) => setDraft({ ...draft, status: e.target.value as PaymentStatus })}
                      className="mt-1 w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-2 text-xs text-white focus:border-[#9056a2] focus:outline-none"
                    >
                      <option value="UNPAID">UNPAID</option>
                      <option value="PARTIAL">PARTIAL</option>
                      <option value="PAID">PAID</option>
                    </select>
                  </div>
                </div>

                {/* Number & Dates */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="text-[11px] font-medium text-[#b6a3c2]">Document Number</label>
                    <input
                      type="text"
                      value={draft.number}
                      onChange={(e) => setDraft({ ...draft, number: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-3 py-2 text-xs text-white focus:border-[#9056a2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-[#b6a3c2]">Invoice Date</label>
                    <input
                      type="date"
                      value={draft.invoiceDate}
                      onChange={(e) => setDraft({ ...draft, invoiceDate: e.target.value })}
                      className="mt-1 w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-2 text-xs text-white focus:border-[#9056a2] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-medium text-[#b6a3c2]">Due Date</label>
                    <input
                      type="text"
                      value={draft.dueDate}
                      onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
                      placeholder="e.g. Before project start"
                      className="mt-1 w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-2 text-xs text-white focus:border-[#9056a2] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Client Details */}
                <div className="space-y-2.5 border-t border-[#9056a2]/20 pt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c792da]">
                    Bill To (Client)
                  </p>
                  <input
                    type="text"
                    placeholder="Client / Company Name"
                    value={draft.clientName}
                    onChange={(e) => setDraft({ ...draft, clientName: e.target.value })}
                    className="w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-3 py-2 text-xs text-white placeholder-[#7d6c87] focus:border-[#9056a2] focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    placeholder="Client Address"
                    value={draft.clientAddress}
                    onChange={(e) => setDraft({ ...draft, clientAddress: e.target.value })}
                    className="w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-3 py-2 text-xs text-white placeholder-[#7d6c87] focus:border-[#9056a2] focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Phone"
                      value={draft.clientPhone}
                      onChange={(e) => setDraft({ ...draft, clientPhone: e.target.value })}
                      className="w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-3 py-2 text-xs text-white placeholder-[#7d6c87] focus:border-[#9056a2] focus:outline-none"
                    />
                    <input
                      type="email"
                      placeholder="Email (optional)"
                      value={draft.clientEmail}
                      onChange={(e) => setDraft({ ...draft, clientEmail: e.target.value })}
                      className="w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-3 py-2 text-xs text-white placeholder-[#7d6c87] focus:border-[#9056a2] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Line Items */}
                <div className="space-y-2.5 border-t border-[#9056a2]/20 pt-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c792da]">
                      Line Items (Auto-calculated)
                    </p>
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
                      className="inline-flex items-center gap-1 rounded bg-[#9056a2] px-2 py-1 text-[11px] font-medium text-white"
                    >
                      <Plus className="h-3 w-3" /> Add Row
                    </button>
                  </div>

                  {draft.items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="space-y-2 rounded-lg border border-[#9056a2]/20 bg-[#110c17] p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold text-[#9056a2]">
                          #{String(idx + 1).padStart(2, "0")}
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
                            className="text-red-400/80 hover:text-red-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Service / Description"
                        value={item.description}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            items: draft.items.map((x) =>
                              x.id === item.id ? { ...x, description: e.target.value } : x,
                            ),
                          })
                        }
                        className="w-full rounded border border-white/10 bg-[#160e1d] px-2.5 py-1.5 text-xs text-white focus:border-[#9056a2] focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          min={0}
                          placeholder="Qty"
                          value={item.qty}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              items: draft.items.map((x) =>
                                x.id === item.id ? { ...x, qty: Number(e.target.value) || 0 } : x,
                              ),
                            })
                          }
                          className="w-full rounded border border-white/10 bg-[#160e1d] px-2.5 py-1.5 text-xs text-white focus:border-[#9056a2] focus:outline-none"
                        />
                        <input
                          type="number"
                          min={0}
                          placeholder="Rate (₹)"
                          value={item.rate}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              items: draft.items.map((x) =>
                                x.id === item.id ? { ...x, rate: Number(e.target.value) || 0 } : x,
                              ),
                            })
                          }
                          className="w-full rounded border border-white/10 bg-[#160e1d] px-2.5 py-1.5 text-xs text-white focus:border-[#9056a2] focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Discount / Tax / Advance */}
                <div className="grid grid-cols-2 gap-2.5 border-t border-[#9056a2]/20 pt-3">
                  <div>
                    <label className="text-[11px] text-[#b6a3c2]">Discount (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={draft.discountPercent}
                      onChange={(e) =>
                        setDraft({ ...draft, discountPercent: Number(e.target.value) || 0 })
                      }
                      className="mt-1 w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#b6a3c2]">GST / Tax (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={draft.taxPercent}
                      onChange={(e) =>
                        setDraft({ ...draft, taxPercent: Number(e.target.value) || 0 })
                      }
                      className="mt-1 w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  {draft.status === "PARTIAL" && (
                    <div className="col-span-2">
                      <label className="text-[11px] text-[#b6a3c2]">Advance / Paid (₹)</label>
                      <input
                        type="number"
                        min={0}
                        value={draft.amountPaid}
                        onChange={(e) =>
                          setDraft({ ...draft, amountPaid: Number(e.target.value) || 0 })
                        }
                        className="mt-1 w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-1.5 text-xs text-white focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {/* Toggle Bank & Notes */}
                <label className="flex items-center gap-2 text-xs text-[#d8cce0] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showBankDetails}
                    onChange={(e) => setDraft({ ...draft, showBankDetails: e.target.checked })}
                    className="accent-[#9056a2]"
                  />
                  <span>Show bank details on invoice</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Optional payment notes or terms..."
                  value={draft.notes}
                  onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                  className="w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-3 py-2 text-xs text-white placeholder-[#7d6c87] focus:border-[#9056a2] focus:outline-none"
                />
              </div>
            )}

            {/* HISTORY TAB */}
            {tab === "history" && (
              <div className="space-y-2.5 max-h-[70vh] overflow-y-auto pr-1">
                {db.invoices.length === 0 ? (
                  <p className="py-8 text-center text-xs text-[#8d7c98]">No saved invoices yet.</p>
                ) : (
                  db.invoices.map((inv) => {
                    const t = calcTotals(inv);
                    return (
                      <div
                        key={inv.id}
                        className={`rounded-lg border p-3 transition-colors ${
                          draft.id === inv.id
                            ? "border-[#9056a2] bg-[#31122e]/40"
                            : "border-white/10 bg-[#110c17] hover:border-[#9056a2]/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setDraft(inv);
                              setTab("editor");
                            }}
                            className="flex-1 text-left"
                          >
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#c792da]">
                              {inv.kind} · #{inv.number}
                            </p>
                            <p className="text-sm font-semibold text-white">
                              {inv.clientName || "Untitled Client"}
                            </p>
                            <p className="mt-0.5 text-xs text-[#b6a3c2]">
                              {formatINR(t.grandTotal)} · {inv.status}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteInvoice(inv.id)}
                            className="text-red-400/70 hover:text-red-300"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* SETTINGS TAB */}
            {tab === "settings" && (
              <div className="space-y-5">
                <div className="space-y-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c792da]">
                    Studio &amp; Bank Details (Private)
                  </p>
                  {(
                    [
                      ["senderName", "Sender Name"],
                      ["address", "Studio Address"],
                      ["email", "Studio Email"],
                      ["phone", "Phone"],
                      ["bankBranch", "Bank Branch"],
                      ["accountNo", "Account Number"],
                      ["ifscCode", "IFSC Code"],
                      ["upiId", "UPI ID (optional)"],
                      ["numberPrefix", "Invoice Prefix (e.g. GND/2026/)"],
                      ["footerMessage", "Footer Sign-off"],
                    ] as const
                  ).map(([key, label]) => (
                    <div key={key}>
                      <label className="text-[11px] text-[#b6a3c2]">{label}</label>
                      <input
                        type="text"
                        value={db.settings[key]}
                        onChange={(e) =>
                          setDb({
                            ...db,
                            settings: { ...db.settings, [key]: e.target.value },
                          })
                        }
                        className="mt-0.5 w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-1.5 text-xs text-white focus:border-[#9056a2] focus:outline-none"
                      />
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => void persistDb(db, "Studio & bank settings saved!")}
                    className="w-full rounded-md bg-[#9056a2] py-2 text-xs font-semibold text-white hover:bg-[#a667ba]"
                  >
                    Save Studio Settings
                  </button>
                </div>

                <form
                  onSubmit={(e) => void handleUpdateCreds(e)}
                  className="space-y-2.5 border-t border-[#9056a2]/20 pt-4"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c792da]">
                    Update Invoice Studio Login
                  </p>
                  <input
                    type="password"
                    required
                    placeholder="Current password"
                    value={curPw}
                    onChange={(e) => setCurPw(e.target.value)}
                    className="w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="New Login ID (optional)"
                    value={nextId}
                    onChange={(e) => setNextId(e.target.value)}
                    className="w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="password"
                    placeholder="New password (optional)"
                    value={nextPw}
                    onChange={(e) => setNextPw(e.target.value)}
                    className="w-full rounded-md border border-[#9056a2]/30 bg-[#110c17] px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-md border border-[#9056a2]/50 py-2 text-xs font-semibold text-white hover:bg-[#31122e]"
                  >
                    Update Login Credentials
                  </button>
                  {credMsg && <p className="text-[11px] text-[#c792da]">{credMsg}</p>}
                </form>
              </div>
            )}
          </aside>

          {/* RIGHT: AUTHENTIC GRAPHNDO A4 INVOICE PREVIEW */}
          <main className="flex justify-center overflow-x-auto pb-10 print:overflow-visible print:pb-0">
            <div className="print-sheet relative flex min-h-[297mm] w-[210mm] shrink-0 flex-col justify-between overflow-hidden bg-[#fffbfc] px-[14mm] py-[14mm] text-[#110c17] shadow-2xl">
              {/* Subtle Diagonal GD Watermark Pattern (Bottom Right) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-16 -right-12 grid rotate-[-30deg] grid-cols-3 gap-6 opacity-[0.045]"
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  <GraphndoMark key={i} className="h-14 w-auto" color="#31122e" />
                ))}
              </div>

              {/* TOP SECTION */}
              <div className="relative z-10 space-y-8">
                {/* Header Row: GD Mark + INVOICE */}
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

                {/* Sender Details */}
                <div className="space-y-0.5">
                  <p className="text-[28px] font-medium leading-tight text-[#110c17]">
                    {db.settings.senderName}
                  </p>
                  <p className="text-xs text-[#645c67]">{db.settings.address}</p>
                  <p className="text-xs text-[#645c67]">Email : {db.settings.email}</p>
                  <p className="text-xs text-[#645c67]">Phone : {db.settings.phone}</p>
                </div>

                {/* BILL TO + DATES */}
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
                    <span className="text-[#7e7282] text-right">Invoice Date :</span>
                    <span className="font-semibold text-[#110c17]">{draft.invoiceDate}</span>
                    <span className="text-[#7e7282] text-right">Due Date :</span>
                    <span className="font-semibold text-[#110c17] max-w-[160px]">
                      {draft.dueDate}
                    </span>
                  </div>
                </div>

                {/* LINE ITEMS TABLE — Exact Orchid/Plum Header */}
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

                  {/* TOTALS BLOCK */}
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

              {/* BOTTOM SECTION: Bank Details + Footer */}
              <div className="relative z-10 mt-14 space-y-6">
                {draft.notes && (
                  <p className="rounded-md bg-[#f6f1f8] px-4 py-2.5 text-xs text-[#4b3f50]">
                    <span className="font-semibold text-[#31122e]">Notes:</span> {draft.notes}
                  </p>
                )}

                {draft.showBankDetails && (
                  <div className="space-y-2.5 text-xs text-[#645c67]">
                    {db.settings.bankBranch && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#928799]">
                          Branch
                        </p>
                        <p className="text-sm font-medium text-[#110c17]">
                          {db.settings.bankBranch}
                        </p>
                      </div>
                    )}
                    {db.settings.accountNo && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#928799]">
                          Account No.
                        </p>
                        <p className="text-sm font-medium text-[#110c17]">
                          {db.settings.accountNo}
                        </p>
                      </div>
                    )}
                    {db.settings.ifscCode && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#928799]">
                          IFSC Code
                        </p>
                        <p className="text-sm font-medium text-[#110c17]">
                          {db.settings.ifscCode}
                        </p>
                      </div>
                    )}
                    {db.settings.upiId && (
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-[#928799]">
                          UPI ID
                        </p>
                        <p className="text-sm font-medium text-[#110c17]">
                          {db.settings.upiId}
                        </p>
                      </div>
                    )}
                    {!db.settings.accountNo && !db.settings.ifscCode && (
                      <p className="no-print text-[11px] italic text-[#9056a2]">
                        Tip: Add your Bank Account No., IFSC &amp; UPI ID in the Settings tab.
                      </p>
                    )}
                  </div>
                )}

                <div className="border-t border-[#31122e]/25 pt-4 text-center text-xs text-[#4b3f50]">
                  {db.settings.footerMessage}
                </div>
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
