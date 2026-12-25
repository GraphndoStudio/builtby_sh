import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { list, put } from "@vercel/blob";
import type { InvoiceDatabase } from "@/types/invoice";

const BLOB_PATH = "portfolio/content/invoices.json";
const LOCAL_PATH = path.join(process.cwd(), "data", "invoices.json");

function hasBlobToken() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export const defaultInvoiceDatabase: InvoiceDatabase = {
  settings: {
    senderName: "Sharukh",
    address: "Athikaari vayal, Gudalur post, The Nilgiris - 643212",
    email: "studio.graphndo@gmail.com",
    phone: "+91 93633 19599",
    bankBranch: "Gudalur",
    accountNo: "",
    ifscCode: "",
    upiId: "",
    footerMessage: "Thank you for building with us.",
    numberPrefix: "GND/2026/",
    nextSequence: 2,
  },
  invoices: [
    {
      id: "inv-gnd-2026-001",
      kind: "INVOICE",
      number: "GND/2026/001",
      invoiceDate: "2026-09-27",
      dueDate: "Before project commencement",
      status: "PAID",
      clientName: "Rosh Eventos",
      clientAddress: "1st Mile, Gudalur post, The Nilgiris - 643212",
      clientPhone: "+91 93613 16216",
      clientEmail: "",
      items: [
        { id: "li-1", description: "Website development (portfolio)", qty: 1, rate: 4500 },
        { id: "li-2", description: "1 - year web Hosting", qty: 1, rate: 2500 },
        { id: "li-3", description: "Domain Registration", qty: 1, rate: 1000 },
      ],
      discountPercent: 0,
      taxPercent: 0,
      amountPaid: 8000,
      notes: "",
      showBankDetails: true,
      updatedAt: "2026-09-27T00:00:00.000Z",
    },
  ],
};

export async function getInvoiceDatabase(): Promise<InvoiceDatabase> {
  if (hasBlobToken()) {
    try {
      const { blobs } = await list({ prefix: BLOB_PATH, limit: 20 });
      if (blobs.length) {
        const latest = blobs.sort(
          (a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime(),
        )[0];
        const res = await fetch(`${latest.url}?v=${latest.uploadedAt.getTime()}`, {
          cache: "no-store",
        });
        if (res.ok) {
          return (await res.json()) as InvoiceDatabase;
        }
      }
    } catch {
      // fallback to local
    }
  }

  try {
    const raw = await readFile(LOCAL_PATH, "utf-8");
    return JSON.parse(raw) as InvoiceDatabase;
  } catch {
    return defaultInvoiceDatabase;
  }
}

export async function saveInvoiceDatabase(db: InvoiceDatabase): Promise<InvoiceDatabase> {
  if (hasBlobToken()) {
    await put(BLOB_PATH, JSON.stringify(db, null, 2), {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  }
  if (!hasBlobToken() || process.env.VERCEL !== "1") {
    await mkdir(path.dirname(LOCAL_PATH), { recursive: true });
    await writeFile(LOCAL_PATH, JSON.stringify(db, null, 2), "utf-8");
  }
  return db;
}
