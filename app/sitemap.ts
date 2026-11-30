import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/i18n";
import { API_URL } from "@/lib/api";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = LOCALES.flatMap((l) => ["", "/videos", "/about", "/support"].map((p) => ({ url: `${SITE}/${l}${p}` })));
  try {
    const r = await fetch(`${API_URL}/api/v1/contents?limit=100`, { next: { revalidate: 3600 } });
    if (r.ok) {
      const { items } = (await r.json()) as { items: { slug: string }[] };
      for (const l of LOCALES) for (const i of items) entries.push({ url: `${SITE}/${l}/videos/${i.slug}` });
    }
  } catch { /* sitemap statique seulement */ }
  return entries;
}
