import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { GraphndoMark } from "@/components/admin/graphndo-logo";

export const metadata: Metadata = {
  title: "GRAPHNDO — Private Catalogue",
  robots: { index: false, follow: false },
};

export default function CatalogueRootPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#09060D] text-[#F8F5FA]">
      <header className="border-b border-white/[0.08] bg-[#0D0714] px-4 py-3.5 md:px-8">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <GraphndoMark className="h-7 w-auto" color="#F8F5FA" />
          <div>
            <p className="text-sm font-bold tracking-[0.14em] text-white">GRAPHNDO</p>
            <p className="text-[11px] text-[#b9a7c8]">Design &amp; Creative Studio</p>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center justify-center p-6">
        <div className="flex max-w-md flex-col items-center rounded-2xl border border-white/[0.08] bg-[#120b18] px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-fuchsia-500/15 text-fuchsia-300">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-lg font-semibold text-white">
            Private Link Required
          </h1>
          <p className="mt-2 text-sm text-[#a895b8]">
            Please open the full secret catalogue link shared with you by GRAPHNDO.
          </p>
        </div>
      </main>
    </div>
  );
}
