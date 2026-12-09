import type { Metadata } from "next";
import { JetBrains_Mono, Lora } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "02.17 Defteri",
    template: "%s — 02.17 Defteri",
  },
  description:
    "Gece yarısı sessizliğinde kâğıda düşen dizeler. Minimalist, edebi bir dijital şiir defteri ve atölye platformu.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      data-scroll-behavior="smooth"
      className={`${lora.variable} ${jetbrainsMono.variable} h-full`}
    >
      <body className="min-h-full flex flex-col bg-[#0B0D10] text-[#EDE7DB] font-serif">
        {/* Atmospheric background layers: subtle architectural grid & paper grain */}
        <div
          aria-hidden="true"
          className="desk-grid-overlay pointer-events-none fixed inset-0 z-0"
        />
        <div
          aria-hidden="true"
          className="paper-noise-overlay pointer-events-none fixed inset-0 z-0"
        />

        <div className="relative z-10 flex min-h-full flex-1 flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
