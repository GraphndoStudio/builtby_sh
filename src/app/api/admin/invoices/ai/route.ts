import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isInvoiceAuthenticated } from "@/lib/invoice-auth";
import { getInvoiceDatabase } from "@/lib/invoice-store";

const GEMINI_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

async function callGeminiJson(systemPrompt: string, userPrompt: string) {
  const apiKey = (process.env.GEMINI_API_KEY ?? "").trim();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set yet. Add GEMINI_API_KEY to .env.local (and Vercel Environment Variables) to enable AI Quick Create.",
    );
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.25,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 200)}`);
  }

  const payload = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const raw = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!raw) throw new Error("Gemini returned an empty response.");
  return JSON.parse(raw) as Record<string, unknown>;
}

export async function POST(request: Request) {
  const [adminAuthed, invoiceAuthed] = await Promise.all([
    isAdminAuthenticated(),
    isInvoiceAuthenticated(),
  ]);
  if (!adminAuthed || !invoiceAuthed) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    docType?: "invoice" | "letterhead" | "proposal";
    prompt?: string;
  };
  const docType = body.docType ?? "invoice";
  const prompt = (body.prompt ?? "").trim();

  if (!prompt) {
    return NextResponse.json({ message: "Please enter a prompt." }, { status: 400 });
  }

  const today = new Date().toISOString().slice(0, 10);
  const monthLabel = new Date()
    .toLocaleDateString("en-US", { month: "short", year: "numeric" })
    .toUpperCase();

  try {
    if (docType === "invoice") {
      const db = await getInvoiceDatabase();
      const nextNum = `${db.settings.numberPrefix}${String(db.settings.nextSequence).padStart(3, "0")}`;
      const system = `You are the GRAPHNDO Studio billing assistant. Convert the user's message into a single valid JSON object matching this exact schema (no markdown, no extra keys):
{
  "kind": "INVOICE" | "RECEIPT" | "QUOTATION",
  "number": "${nextNum}",
  "invoiceDate": "${today}",
  "dueDate": "string (e.g. Before project commencement or YYYY-MM-DD)",
  "status": "UNPAID" | "PARTIAL" | "PAID",
  "clientName": "string",
  "clientAddress": "string",
  "clientPhone": "string",
  "clientEmail": "string",
  "items": [{ "description": "string", "qty": number, "rate": number }],
  "discountPercent": number,
  "taxPercent": number,
  "amountPaid": number,
  "notes": "string",
  "showBankDetails": true
}
Always use realistic INR numbers from the prompt, default qty to 1, default discount/tax/amountPaid to 0 unless mentioned.`;

      const draft = await callGeminiJson(system, prompt);
      return NextResponse.json({ ok: true, docType, draft });
    }

    if (docType === "letterhead") {
      const system = `You are the GRAPHNDO Design & Creative Studio executive writer. Convert the user's request into a polished, concise, formal official letter as JSON (no markdown, no extra keys):
{
  "date": "${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}",
  "recipientName": "string",
  "recipientAddress": "string",
  "salutation": "Dear <Name>,",
  "body": "2-4 clean formal paragraphs separated by \\n\\n",
  "signOff": "Regards,",
  "senderName": "Sharukh",
  "senderRole": "CREATIVE DIRECTOR"
}`;
      const draft = await callGeminiJson(system, prompt);
      return NextResponse.json({ ok: true, docType, draft });
    }

    // Proposal
    const system = `You are the GRAPHNDO Design & Creative Studio strategist. Convert the user's request into a comprehensive client project proposal & quotation JSON (no markdown, no extra keys):
{
  "quotationNo": "GND-QTN-002",
  "monthLabel": "${monthLabel}",
  "projectName": "string",
  "projectSubtitle": "string",
  "preparedBy": "Sharukh",
  "preparedFor": "string",
  "sections": [
    { "title": "Introduction", "content": "string" },
    { "title": "Understanding the Requirements", "content": "string" },
    { "title": "Proposed Solution", "content": "string" },
    { "title": "Deliverables & Modules", "content": "string" },
    { "title": "Technology & Process", "content": "string" },
    { "title": "Scope & Terms", "content": "string" }
  ],
  "standardValue": number,
  "concession": number,
  "paymentTerms": "string",
  "showApprovalPage": true
}`;
    const draft = await callGeminiJson(system, prompt);
    return NextResponse.json({ ok: true, docType, draft });
  } catch (err) {
    return NextResponse.json(
      { message: err instanceof Error ? err.message : "AI generation failed." },
      { status: 500 },
    );
  }
}
