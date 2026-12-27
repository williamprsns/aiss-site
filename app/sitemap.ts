import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "work/", "contact/"].map((p) => ({ url: `https://aiss.studio/${p}` }));
}
