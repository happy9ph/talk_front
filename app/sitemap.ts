import type { MetadataRoute } from "next";
import { API_URL } from "@/lib/api";
import { LOCALES } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site";

const STATIC = ["", "/videos", "/preachings", "/teachings", "/podcasts", "/bible-stories", "/about", "/support", "/contact", "/privacy", "/terms", "/legal"];

// Une entree par page et par langue, avec les alternates hreflang.
const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap =>
  LOCALES.map((l) => ({
    url: `${SITE_URL}/${l}${path}`,
    ...(lastModified ? { lastModified } : {}),
    alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${SITE_URL}/${x}${path}`])) },
  }));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC.flatMap((p) => entry(p));
  try {
    for (let offset = 0, total = 1; offset < total && offset < 1000; offset += 100) {
      const r = await fetch(`${API_URL}/api/v1/contents?limit=100&offset=${offset}`, { next: { revalidate: 3600 } });
      if (!r.ok) break;
      const page = (await r.json()) as { items: { slug: string; published_at: string | null }[]; total: number };
      total = page.total;
      for (const i of page.items) entries.push(...entry(`/videos/${i.slug}`, i.published_at ?? undefined));
    }
  } catch { /* sitemap statique seulement si l'API est indisponible */ }
  return entries;
}
