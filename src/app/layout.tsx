import type { Metadata, Viewport } from "next";
import { Inter, Syne } from "next/font/google";

import { siteConfig } from "@/config/site";
import { siteUrl } from "@/lib/site-url";

import "./globals.css";

const syne = Syne({ subsets: ["latin"], variable: "--font-syne", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: siteConfig.brandName,
};

export const viewport: Viewport = {
  themeColor: "#09090B",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${syne.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-ink font-sans text-fg">{children}</body>
    </html>
  );
}
