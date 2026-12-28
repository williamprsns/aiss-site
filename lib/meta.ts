import type { Metadata } from "next";

// What people see when a link is shared (William, 27 Dec 2026).
export const SHARE_TITLE = "You ask. It’s done";
export const SHARE_LINE = "Frontier AI and automation, built around how your business already works.";
// Messaging apps keep a copy of the picture, so give it a new name whenever it changes.
const PICTURE = { url: "https://aiss.studio/share-2026-12-28b.jpg", width: 1200, height: 630, type: "image/jpeg", alt: `${SHARE_TITLE}. Morning over London through a rainy window, with "night shift" ticked off on the glass.` };

/** Tags for one page: `title` is for search results and the browser tab, `share` for link previews. */
export function pageMeta(p: { url: string; title: string; description: string; share: string }): Metadata {
  return {
    title: p.title,
    description: p.description,
    alternates: { canonical: p.url },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
    openGraph: { type: "website", siteName: "AISS", locale: "en_GB", url: p.url, title: p.share, description: p.description, images: [PICTURE] },
    twitter: { card: "summary_large_image", title: p.share, description: p.description, images: [{ url: PICTURE.url, alt: PICTURE.alt }] },
  };
}
