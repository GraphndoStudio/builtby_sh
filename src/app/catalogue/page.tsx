import type { Metadata } from "next";
import { Download, ExternalLink, FileText } from "lucide-react";
import { getCatalogueDatabase } from "@/lib/catalogue-store";
import { GraphndoMark } from "@/components/admin/graphndo-logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "GRAPHNDO — Service Catalogue",
  description: "Official public service catalogue by GRAPHNDO Design & Creative Studio.",
};

export default async function PublicCataloguePage() {
  const db = await getCatalogueDatabase();
  const active =
    db.items.find((i) => i.id === db.activeId && i.isPublic) ??
    db.items.find((i) => i.isPublic) ??
    null;

  return (
    <div className="flex min-h-screen flex-col bg-[#09060D] text-[#F8F5FA]">
      {/* Clean Public Brand Header — zero admin/studio links! */}
      <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#0D0714]/95 px-4 py-3.5 backdrop-blur-xl md:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <GraphndoMark className="h-7 w-auto shrink-0" color="#F8F5FA" />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-[0.14em] text-white">
                {active?.title ?? "GRAPHNDO CATALOGUE"}
              </p>
              <p className="truncate text-[11px] text-[#b9a7c8]">
                {active?.subtitle ?? "Design & Creative Studio"}
              </p>
            </div>
          </div>

          {active && (
            <div className="flex items-center gap-2 shrink-0">
              <a
                href={active.fileUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-white hover:bg-white/[0.12]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Open Fullscreen</span>
              </a>
              {active.allowDownload && (
                <a
                  href={active.fileUrl}
                  download={active.fileName}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </a>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Public Viewer */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col p-4 md:p-6">
        {!active ? (
          <div className="my-auto flex flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#120b18] px-6 py-20 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-fuchsia-500/15 text-fuchsia-300">
              <FileText className="h-7 w-7" />
            </div>
            <h1 className="mt-5 text-xl font-semibold text-white">
              Catalogue Coming Soon
            </h1>
            <p className="mt-2 max-w-md text-sm text-[#a895b8]">
              Our updated service catalogue is being prepared. Please check back shortly or contact{" "}
              <a
                href="mailto:studio.graphndo@gmail.com"
                className="text-fuchsia-300 underline-offset-2 hover:underline"
              >
                studio.graphndo@gmail.com
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="flex flex-1 flex-col gap-4">
            {active.description && (
              <p className="text-sm text-[#c2b2cc]">{active.description}</p>
            )}

            {active.fileKind === "pdf" ? (
              <>
                {/* Mobile quick-open banner since mobile browsers restrict inline PDF iframes */}
                <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-fuchsia-400/25 bg-[#120b18] p-6 text-center md:hidden">
                  <FileText className="h-9 w-9 text-fuchsia-300" />
                  <p className="text-sm font-medium text-white">{active.fileName}</p>
                  <a
                    href={active.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#a855f7] to-[#ec4899] px-6 py-3 text-xs font-semibold text-white"
                  >
                    <ExternalLink className="h-4 w-4" /> View PDF Catalogue
                  </a>
                </div>

                {/* Desktop embedded full-height PDF reader */}
                <div className="hidden flex-1 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#120b18] md:block min-h-[78vh]">
                  <iframe
                    src={`${active.fileUrl}#view=FitH`}
                    title={active.title}
                    className="h-[78vh] w-full border-0 bg-white"
                  />
                </div>
              </>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#120b18] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={active.fileUrl}
                  alt={active.title}
                  className="mx-auto max-h-[82vh] w-auto rounded-xl object-contain"
                />
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-white/[0.08] px-4 py-4 text-center text-[11px] text-[#8d7c98]">
        © {new Date().getFullYear()} GRAPHNDO Design &amp; Creative Studio · studio.graphndo@gmail.com
      </footer>
    </div>
  );
}
