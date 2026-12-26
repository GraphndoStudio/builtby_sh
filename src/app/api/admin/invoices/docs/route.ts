import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isInvoiceAuthenticated } from "@/lib/invoice-auth";
import {
  getDocumentsDatabase,
  saveDocumentsDatabase,
} from "@/lib/documents-store";
import type { StudioDocumentsDatabase } from "@/types/documents";

export async function GET() {
  const [adminAuthed, invoiceAuthed] = await Promise.all([
    isAdminAuthenticated(),
    isInvoiceAuthenticated(),
  ]);
  if (!adminAuthed || !invoiceAuthed) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const db = await getDocumentsDatabase();
  return NextResponse.json(db);
}

export async function PUT(request: Request) {
  const [adminAuthed, invoiceAuthed] = await Promise.all([
    isAdminAuthenticated(),
    isInvoiceAuthenticated(),
  ]);
  if (!adminAuthed || !invoiceAuthed) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as StudioDocumentsDatabase;
    if (!body || !Array.isArray(body.letterheads) || !Array.isArray(body.proposals)) {
      return NextResponse.json({ message: "Invalid documents payload." }, { status: 400 });
    }
    const saved = await saveDocumentsDatabase(body);
    return NextResponse.json({ ok: true, database: saved });
  } catch {
    return NextResponse.json({ message: "Failed to save documents." }, { status: 500 });
  }
}
