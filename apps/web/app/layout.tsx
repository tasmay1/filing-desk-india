import "@fontsource-variable/source-serif-4";
import Script from "next/script";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteOrigin } from "@/lib/config";
import { headers } from "next/headers";
import { canIndex } from "@/lib/config";
import { freeBrandedEmbedsEnabled, revealFramesScript, widgetHost } from "@/lib/widgets";
import "./globals.css";
import "./desk.css";
import "./research.css";
import "./sprint.css";
import "./terminal.css";
const GeistSans = localFont({
  src: "../../../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
  preload: false,
  display: "swap",
});
const GeistMono = localFont({
  src: "../../../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  preload: false,
  display: "swap",
});
const origin = siteOrigin();
// AdSense publisher ID (public, not a secret). Used for site verification and ads.txt.
const ADSENSE_CLIENT = "ca-pub-1865344120262152";
export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F6F8" },
    { media: "(prefers-color-scheme: dark)", color: "#080D12" },
  ],
};
export const metadata: Metadata = {
  applicationName: "Filing Desk India",
  icons: { apple: "/desk-192.png" },
  metadataBase: origin ? new URL(origin) : undefined,
  title: { default: "Filing Desk India", template: "%s | Filing Desk India" },
  description:
    "Financial Markets. Simplified. Indian financial news, IPOs, corporate filings and economic events.",
  openGraph: {
    siteName: "Filing Desk India",
    images: [
      {
        url: "/social.png",
        width: 1200,
        height: 630,
        alt: "Filing Desk India",
      },
    ],
    type: "website",
    locale: "en_IN",
    title: "Filing Desk India",
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    // Bing Webmaster Tools ownership token (public). Keep it after verification.
    other: { "msvalidate.01": "D378C51511880EB9874833FEF0A2BAC8" },
  },
  other: { "google-adsense-account": ADSENSE_CLIENT },
  robots: !canIndex() ? { index: false, follow: false } : undefined,
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="en-IN"
      className={GeistSans.variable + " " + GeistMono.variable}
      suppressHydrationWarning
    >
      <body>
        {/* Rendered in the shell so React hoists it into <head>: the browser opens
            the TradingView connection before the widget frames are parsed. */}
        {freeBrandedEmbedsEnabled(process.env.DEPLOYMENT_STAGE, process.env.TRADINGVIEW_FREE_EMBEDS) && (
          <link rel="preconnect" href={widgetHost} />
        )}
        {/* AdSense loader; React hoists async scripts into <head>. Nonce lets it pass the CSP. */}
        <script
          async
          nonce={nonce}
          src={"https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + ADSENSE_CLIENT}
          crossOrigin="anonymous"
        />
        {origin && (
          <script
            nonce={nonce}
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Organization",
                name: "Filing Desk India",
                url: origin,
                logo: origin + "/icon.svg",
              }).replace(/</g, "\\u003c"),
            }}
          />
        )}
        <Script
          nonce={nonce}
          id="desk-theme"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `try{const t=localStorage.getItem('desk-theme'),d=localStorage.getItem('desk-density'),r=document.documentElement;r.dataset.theme=t==='dark'||((!t||t==='system')&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light';r.dataset.themeMode=t==='dark'||t==='light'?t:'system';r.dataset.density=d==='compact'?'compact':'comfortable';document.cookie='desk-dark='+(r.dataset.theme==='dark'?1:0)+';path=/;max-age=31536000;samesite=lax'}catch{}`,
          }}
        />
        {/* Plain inline script, not next/script: it must run during HTML parsing,
            before the first widget frame arrives. */}
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: revealFramesScript }} />
        {children}
      </body>
    </html>
  );
}
