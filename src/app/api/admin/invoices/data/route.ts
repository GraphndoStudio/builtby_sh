import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isInvoiceAuthenticated } from "@/lib/invoice-auth";
import { getInvoiceDatabase, saveInvoiceDatabase } from "@/lib/invoice-store";
import type { InvoiceDatabase } from "@/types/invoice";

export async function GET() {
  const [adminAuthed, invoiceAuthed] = await Promise.all([
    isAdminAuthenticated(),
    isInvoiceAuthenticated(),
  ]);
  if (!adminAuthed || !invoiceAuthed) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const db = await getInvoiceDatabase();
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
    const body = (await request.json()) as InvoiceDatabase;
    if (!body || !body.settings || !Array.isArray(body.invoices)) {
      return NextResponse.json({ message: "Invalid invoice database payload." }, { status: 400 });
    }
    const saved = await saveInvoiceDatabase(body);
    return NextResponse.json({ ok: true, database: saved });
  } catch {
    return NextResponse.json({ message: "Failed to save invoices." }, { status: 500 });
  }
}
