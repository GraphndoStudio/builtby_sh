import type { Metadata } from "next";
import {
  Inter,
  Instrument_Serif,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";

const bodyFont = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const numberFont = Space_Grotesk({
  variable: "--font-numbers",
  subsets: ["latin"],
  display: "swap",
});

const editorialFont = Instrument_Serif({
  variable: "--font-editorial",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const monoFont = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://builtby-sh.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "BUILT BY SH — Graphic Designer & Creative Developer",
    template: "%s | BUILT BY SH",
  },
  description:
    "Portfolio of Sharukh H (BUILT BY SH) — Graphic Designer, Creative Developer, and Digital Designer crafting distinctive visual identities and immersive web experiences.",
  keywords: [
    "Sharukh H",
    "BUILT BY SH",
    "builtby_sh",
    "graphic designer portfolio",
    "creative developer portfolio",
    "frontend developer",
    "UI design",
    "brand identity",
    "motion design",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "BUILT BY SH",
    title: "BUILT BY SH — Graphic Designer & Creative Developer",
    description:
      "Designing digital experiences that connect. Graphic design + creative development by Sharukh H.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "BUILT BY SH — Creative Portfolio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "BUILT BY SH — Graphic Designer & Creative Developer",
    description:
      "Designing digital experiences that connect. Graphic design + creative development by Sharukh H.",
    images: ["/twitter-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bodyFont.variable} ${numberFont.variable} ${editorialFont.variable} ${monoFont.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#060606] text-[#F4F1EA] flex flex-col">
        {children}
      </body>
    </html>
  );
}
