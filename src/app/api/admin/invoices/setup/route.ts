import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  clearInvoiceSessionCookie,
  hasInvoiceCredentials,
  isInvoiceAuthenticated,
  registerInvoiceCredentials,
  setInvoiceSessionCookie,
  updateInvoiceCredentials,
  verifyInvoiceCredentials,
} from "@/lib/invoice-auth";

export async function GET() {
  const adminAuthed = await isAdminAuthenticated();
  if (!adminAuthed) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const [registered, authenticated] = await Promise.all([
    hasInvoiceCredentials(),
    isInvoiceAuthenticated(),
  ]);
  return NextResponse.json({ registered, authenticated });
}

export async function POST(request: Request) {
  const adminAuthed = await isAdminAuthenticated();
  if (!adminAuthed) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const body = (await request.json()) as {
    action?: "register" | "login" | "logout" | "update";
    loginId?: string;
    password?: string;
    currentPassword?: string;
    nextLoginId?: string;
    nextPassword?: string;
  };

  if (body.action === "logout") {
    await clearInvoiceSessionCookie();
    return NextResponse.json({ ok: true });
  }

  if (body.action === "register") {
    const result = await registerInvoiceCredentials(
      body.loginId ?? "",
      body.password ?? "",
    );
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: 400 });
    }
    await setInvoiceSessionCookie(result.loginId);
    return NextResponse.json({ ok: true, loginId: result.loginId });
  }

  if (body.action === "update") {
    const authed = await isInvoiceAuthenticated();
    if (!authed) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const result = await updateInvoiceCredentials(
      body.currentPassword ?? "",
      body.nextLoginId ?? "",
      body.nextPassword ?? "",
    );
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: 400 });
    }
    await setInvoiceSessionCookie(result.loginId);
    return NextResponse.json({ ok: true, message: "Invoice Studio login updated." });
  }

  // Default: login
  const registered = await hasInvoiceCredentials();
  if (!registered) {
    return NextResponse.json(
      { message: "Create your Invoice Studio ID first." },
      { status: 409 },
    );
  }
  const ok = await verifyInvoiceCredentials(body.loginId ?? "", body.password ?? "");
  if (!ok) {
    return NextResponse.json(
      { message: "Invalid Invoice Studio ID or password." },
      { status: 401 },
    );
  }
  await setInvoiceSessionCookie(body.loginId ?? "");
  return NextResponse.json({ ok: true });
}
