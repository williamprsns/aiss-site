import type { Metadata, Viewport } from "next";
import "@fontsource-variable/schibsted-grotesk";
import "./globals.css";

export const metadata: Metadata = {
  title: "AISS | AI and automation that gives your team its week back",
  description:
    "AISS builds AI tools and automations that take the repetitive work off your team. You ask, it's done.",
  icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  metadataBase: new URL("https://aiss.studio"),
};

export const viewport: Viewport = { themeColor: "#13233A" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
