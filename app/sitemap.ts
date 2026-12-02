import type { MetadataRoute } from "next";
import { API_URL } from "@/lib/api";
import { LOCALES } from "@/lib/i18n";
import { SECTIONS } from "@/lib/sections";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// Une entree par langue, chacune declarant ses equivalents (hreflang).
const entries = (path: string, lastModified?: string): MetadataRoute.Sitemap =>
  LOCALES.map((l) => ({
    url: `${SITE}/${l}${path}`, lastModified,
    alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${SITE}/${x}${path}`])) },
  }));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "/videos", "/shows", ...SECTIONS.map((s) => `/${s.slug}`), "/about", "/support", "/privacy", "/terms"];
  const out = paths.flatMap((p) => entries(p));
  try {
    const r = await fetch(`${API_URL}/api/v1/contents?limit=100`, { next: { revalidate: 3600 } });
    if (r.ok) {
      const { items } = (await r.json()) as { items: { slug: string; published_at: string | null }[] };
      for (const i of items) out.push(...entries(`/videos/${i.slug}`, i.published_at ?? undefined));
    }
    const sr = await fetch(`${API_URL}/api/v1/shows`, { next: { revalidate: 3600 } });
    if (sr.ok) for (const sh of (await sr.json()) as { slug: string }[]) out.push(...entries(`/shows/${sh.slug}`));
  } catch { /* API indisponible : sitemap statique uniquement */ }
  return out;
}
