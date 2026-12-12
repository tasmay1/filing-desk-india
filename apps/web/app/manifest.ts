import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Filing Desk India",
    short_name: "Filing Desk",
    description:
      "Indian financial news, corporate filings, IPOs and calculators.",
    id: "/",
    start_url: "/",
    scope: "/",
    lang: "en-IN",
    display: "standalone",
    background_color: "#f5f7f9",
    theme_color: "#0c2037",
    icons: [
      { src: "/desk-192.png", sizes: "192x192", type: "image/png" },
      { src: "/desk-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/desk-mask.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Calculators", url: "/calculators" },
      { name: "Economic calendar", url: "/calendar" },
      { name: "Research", url: "/research" },
    ],
  };
}
