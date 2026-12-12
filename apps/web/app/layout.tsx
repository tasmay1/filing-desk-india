import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { siteOrigin } from "@/lib/config";
import { isDemo } from "@/lib/demo";
import "./globals.css";
const origin = siteOrigin();
export const metadata: Metadata = {
  metadataBase: origin ? new URL(origin) : undefined,
  title: { default: "Filing Desk India", template: "%s | Filing Desk India" },
  description:
    "Financial Markets. Simplified. Indian financial news, IPOs, corporate filings and economic events.",
  openGraph: {
    siteName: "Filing Desk India",
    type: "website",
    locale: "en_IN",
    title: "Filing Desk India",
  },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
  robots: isDemo() ? { index: false, follow: false } : undefined,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={GeistSans.variable + " " + GeistMono.variable}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
