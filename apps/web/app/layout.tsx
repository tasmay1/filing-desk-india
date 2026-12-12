import "@fontsource-variable/source-serif-4";
import Script from "next/script";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteOrigin } from "@/lib/config";
import { headers } from "next/headers";
import { canIndex } from "@/lib/config";
import "./globals.css";
import "./desk.css";
import "./research.css";
import "./sprint.css";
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
export const viewport = { themeColor: "#0c2037" };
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
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined },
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
            __html: `try{const t=localStorage.getItem('desk-theme');document.documentElement.dataset.theme=t==='dark'||(!t&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light'}catch{}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
