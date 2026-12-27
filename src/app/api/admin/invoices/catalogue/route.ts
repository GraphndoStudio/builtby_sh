import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { isInvoiceAuthenticated } from "@/lib/invoice-auth";
import {
  getCatalogueDatabase,
  saveCatalogueDatabase,
} from "@/lib/catalogue-store";
import type { CatalogueDatabase } from "@/types/catalogue";

function sanitizeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
}

function hasBlobToken() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function isAuthorized() {
  const [adminAuthed, invoiceAuthed] = await Promise.all([
    isAdminAuthenticated(),
    isInvoiceAuthenticated(),
  ]);
  return adminAuthed && invoiceAuthed;
}

export async function GET() {
  if (!(await isAuthorized())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  const db = await getCatalogueDatabase();
  return NextResponse.json(db);
}

export async function PUT(request: Request) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as CatalogueDatabase;
    if (!body || !Array.isArray(body.items)) {
      return NextResponse.json({ message: "Invalid catalogue payload." }, { status: 400 });
    }
    const saved = await saveCatalogueDatabase(body);
    return NextResponse.json({ ok: true, database: saved });
  } catch {
    return NextResponse.json({ message: "Failed to save catalogue." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAuthorized())) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ message: "File is required." }, { status: 400 });
    }

    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isImage = file.type.startsWith("image/");

    if (!isPdf && !isImage) {
      return NextResponse.json(
        { message: "Only PDF or image files (PNG, JPG, WebP) are supported." },
        { status: 400 },
      );
    }

    if (file.size > 100 * 1024 * 1024) {
      return NextResponse.json(
        { message: "File is too large. Max 100MB allowed." },
        { status: 400 },
      );
    }

    const timestamp = Date.now();
    const cleanName = sanitizeName(file.name || `catalogue-${timestamp}.pdf`);
    const pathname = `portfolio/catalogue/${timestamp}-${cleanName}`;

    if (hasBlobToken()) {
      const blob = await put(pathname, file, {
        access: "public",
        addRandomSuffix: false,
        allowOverwrite: false,
        contentType: isPdf ? "application/pdf" : file.type || "image/png",
      });

      return NextResponse.json({
        url: blob.url,
        fileName: file.name || cleanName,
        fileKind: isPdf ? "pdf" : "image",
        fileSizeBytes: file.size,
      });
    }

    const dir = path.join(process.cwd(), "public", "uploads", "catalogue");
    await mkdir(dir, { recursive: true });
    const localName = `${timestamp}-${cleanName}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(dir, localName), buffer);

    return NextResponse.json({
      url: `/uploads/catalogue/${localName}`,
      fileName: file.name || cleanName,
      fileKind: isPdf ? "pdf" : "image",
      fileSizeBytes: file.size,
    });
  } catch {
    return NextResponse.json({ message: "Failed to upload catalogue file." }, { status: 500 });
  }
}
