import type { Metadata, Viewport } from "next";
import "@fontsource-variable/schibsted-grotesk";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/caveat/latin-600.css";
import { SHARE_LINE, SHARE_TITLE, SHARE_UNDER, pageMeta } from "@/lib/meta";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://aiss.studio"),
  applicationName: "AISS",
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  formatDetection: { telephone: false },
  ...pageMeta({ url: "https://aiss.studio/", title: "AISS | Frontier AI and automation for your business", description: SHARE_LINE, share: SHARE_TITLE, under: SHARE_UNDER }),
};

// Lets search engines read who we are and what we offer.
const ORG = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "AISS",
  url: "https://aiss.studio",
  logo: "https://aiss.studio/apple-touch-icon.png",
  description: SHARE_LINE,
  areaServed: "Worldwide",
  knowsAbout: ["AI automation", "Bespoke software", "Email automation", "Password management", "SEO"],
};

export const viewport: Viewport = { themeColor: "#0B1524" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG) }} />
      </body>
    </html>
  );
}
