import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { InvoiceStudio } from "@/components/admin/invoice-studio";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { hasInvoiceCredentials, isInvoiceAuthenticated } from "@/lib/invoice-auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Private Module",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function AdminInvoicesPage() {
  // Layer 1: Must be signed into the main /admin panel first
  const adminAuthed = await isAdminAuthenticated();
  if (!adminAuthed) {
    redirect("/admin/login");
  }

  // Layer 2: Separate Invoice Studio ID & Password gate
  const [registered, authenticated] = await Promise.all([
    hasInvoiceCredentials(),
    isInvoiceAuthenticated(),
  ]);

  return (
    <InvoiceStudio
      initialRegistered={registered}
      initialAuthenticated={authenticated}
    />
  );
}
