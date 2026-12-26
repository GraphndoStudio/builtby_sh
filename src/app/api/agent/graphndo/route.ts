import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { getInvoiceDatabase, saveInvoiceDatabase } from "@/lib/invoice-store";
import { getDocumentsDatabase, saveDocumentsDatabase } from "@/lib/documents-store";
import type { InvoiceRecord } from "@/types/invoice";
import type { LetterheadRecord, ProposalRecord } from "@/types/documents";

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

function checkAgentKey(request: Request) {
  const configured = (process.env.GRAPHNDO_AGENT_API_KEY ?? "").trim();
  if (!configured) return false;
  const auth = request.headers.get("authorization") ?? "";
  const headerKey =
    request.headers.get("x-agent-key") ??
    (auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "");
  if (!headerKey) return false;
  const a = Buffer.from(configured);
  const b = Buffer.from(headerKey);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function generateWithGemini(systemPrompt: string, userPrompt: string) {
  const apiKey = (process.env.GEMINI_API_KEY ?? "").trim();
  if (!apiKey) throw new Error("GEMINI_API_KEY is not configured.");
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.25, responseMimeType: "application/json" },
      }),
    },
  );
  if (!res.ok) throw new Error(`Gemini error ${res.status}`);
  const payload = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const raw = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("Empty Gemini response.");
  return JSON.parse(raw) as Record<string, unknown>;
}

/**
 * External AI Agent / Bot Endpoint (Telegram, WhatsApp, n8n, MCP)
 * Protected by GRAPHNDO_AGENT_API_KEY (`Authorization: Bearer <key>` or `x-agent-key`)
 */
export async function GET(request: Request) {
  if (!checkAgentKey(request)) {
    return NextResponse.json({ message: "Unauthorized agent key." }, { status: 401 });
  }
  const [invDb, docDb] = await Promise.all([
    getInvoiceDatabase(),
    getDocumentsDatabase(),
  ]);
  const totalBilled = invDb.invoices.reduce(
    (sum, inv) =>
      sum + inv.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0),
    0,
  );
  return NextResponse.json({
    ok: true,
    summary: {
      invoiceCount: invDb.invoices.length,
      letterheadCount: docDb.letterheads.length,
      proposalCount: docDb.proposals.length,
      totalBilled,
    },
    invoices: invDb.invoices.slice(0, 20),
    letterheads: docDb.letterheads.slice(0, 10),
    proposals: docDb.proposals.slice(0, 10),
  });
}

export async function POST(request: Request) {
  if (!checkAgentKey(request)) {
    return NextResponse.json({ message: "Unauthorized agent key." }, { status: 401 });
  }

  const body = (await request.json()) as {
    action?: "create_invoice" | "create_letterhead" | "create_proposal" | "mark_paid";
    prompt?: string;
    invoiceNumber?: string;
  };

  try {
    if (body.action === "mark_paid" && body.invoiceNumber) {
      const db = await getInvoiceDatabase();
      const target = db.invoices.find(
        (i) => i.number.toLowerCase() === body.invoiceNumber!.trim().toLowerCase(),
      );
      if (!target) {
        return NextResponse.json({ message: "Invoice not found." }, { status: 404 });
      }
      const total = target.items.reduce((s, i) => s + i.qty * i.rate, 0);
      const updated: InvoiceRecord = {
        ...target,
        status: "PAID",
        amountPaid: total,
        updatedAt: new Date().toISOString(),
      };
      await saveInvoiceDatabase({
        ...db,
        invoices: db.invoices.map((i) => (i.id === target.id ? updated : i)),
      });
      return NextResponse.json({ ok: true, invoice: updated });
    }

    if (!body.prompt?.trim()) {
      return NextResponse.json({ message: "Prompt is required." }, { status: 400 });
    }

    if (body.action === "create_invoice") {
      const db = await getInvoiceDatabase();
      const number = `${db.settings.numberPrefix}${String(db.settings.nextSequence).padStart(3, "0")}`;
      const raw = await generateWithGemini(
        `Return strict JSON for a GRAPHNDO invoice: { "kind":"INVOICE"|"RECEIPT"|"QUOTATION", "dueDate":"string", "status":"UNPAID"|"PARTIAL"|"PAID", "clientName":"string", "clientAddress":"string", "clientPhone":"string", "clientEmail":"string", "items":[{"description":"string","qty":number,"rate":number}], "discountPercent":number, "taxPercent":number, "amountPaid":number, "notes":"string" }`,
        body.prompt,
      );
      const items = Array.isArray(raw.items)
        ? raw.items.map((it: { description?: string; qty?: number; rate?: number }, idx: number) => ({
            id: `li-${Date.now()}-${idx}`,
            description: String(it.description ?? ""),
            qty: Number(it.qty) || 1,
            rate: Number(it.rate) || 0,
          }))
        : [];
      const record: InvoiceRecord = {
        id: `inv-${Date.now()}`,
        kind: (raw.kind as InvoiceRecord["kind"]) ?? "INVOICE",
        number,
        invoiceDate: new Date().toISOString().slice(0, 10),
        dueDate: String(raw.dueDate ?? "Before project commencement"),
        status: (raw.status as InvoiceRecord["status"]) ?? "UNPAID",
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
      };
      await saveInvoiceDatabase({
        ...db,
        settings: { ...db.settings, nextSequence: db.settings.nextSequence + 1 },
        invoices: [record, ...db.invoices],
      });
      return NextResponse.json({
        ok: true,
        record,
        url: "/admin/invoices",
      });
    }

    if (body.action === "create_letterhead") {
      const db = await getDocumentsDatabase();
      const raw = await generateWithGemini(
        `Return strict JSON for a GRAPHNDO letterhead: { "recipientName":"string", "recipientAddress":"string", "salutation":"string", "body":"paragraphs separated by \\n\\n", "signOff":"Regards,", "senderName":"Sharukh", "senderRole":"CREATIVE DIRECTOR" }`,
        body.prompt,
      );
      const record: LetterheadRecord = {
        id: `ltr-${Date.now()}`,
        date: new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        recipientName: String(raw.recipientName ?? ""),
        recipientAddress: String(raw.recipientAddress ?? ""),
        salutation: String(raw.salutation ?? "Dear Client,"),
        body: String(raw.body ?? ""),
        signOff: String(raw.signOff ?? "Regards,"),
        senderName: String(raw.senderName ?? "Sharukh"),
        senderRole: String(raw.senderRole ?? "CREATIVE DIRECTOR"),
        updatedAt: new Date().toISOString(),
      };
      await saveDocumentsDatabase({ ...db, letterheads: [record, ...db.letterheads] });
      return NextResponse.json({ ok: true, record, url: "/admin/invoices" });
    }

    if (body.action === "create_proposal") {
      const db = await getDocumentsDatabase();
      const raw = await generateWithGemini(
        `Return strict JSON for a GRAPHNDO project proposal: { "projectName":"string", "projectSubtitle":"string", "preparedFor":"string", "sections":[{"title":"string","content":"string"}], "standardValue":number, "concession":number, "paymentTerms":"string" }`,
        body.prompt,
      );
      const record: ProposalRecord = {
        id: `prop-${Date.now()}`,
        quotationNo: `GND-QTN-${String(db.proposals.length + 1).padStart(3, "0")}`,
        monthLabel: new Date()
          .toLocaleDateString("en-US", { month: "short", year: "numeric" })
          .toUpperCase(),
        projectName: String(raw.projectName ?? "New Project"),
        projectSubtitle: String(raw.projectSubtitle ?? ""),
        preparedBy: "Sharukh",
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
      };
      await saveDocumentsDatabase({ ...db, proposals: [record, ...db.proposals] });
      return NextResponse.json({ ok: true, record, url: "/admin/invoices" });
    }

    return NextResponse.json({ message: "Unsupported action." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : "Agent action failed." },
      { status: 500 },
    );
  }
}
