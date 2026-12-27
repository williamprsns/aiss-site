import type { Metadata, Viewport } from "next";
import "@fontsource-variable/schibsted-grotesk";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/caveat/latin-600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "AISS | Frontier AI and automation that gives your team its week back",
  description:
    "AISS builds frontier AI tools and automations that take the repetitive work off your team. You ask, it's done.",
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  metadataBase: new URL("https://aiss.studio"),
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: "AISS",
    title: "AISS | You ask. It's done.",
    description: "AI tools and automations that take the repetitive work off your team. Try them in the sandbox.",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "AISS: You ask. It's done." }],
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title: "AISS | You ask. It's done.", images: ["/og.jpg"] },
};

// Lets search engines read who we are and what we offer.
const ORG = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "AISS",
  url: "https://aiss.studio",
  logo: "https://aiss.studio/apple-touch-icon.png",
  description: "Frontier AI tools and automations built around how a business already works.",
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
