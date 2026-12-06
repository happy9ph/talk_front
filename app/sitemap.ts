import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { LOCALES } from "@/lib/i18n";
import { STATIC_PATHS } from "@/lib/routes";
import { contentService } from "@/lib/services";

// Une entree par page et par langue, avec les alternates hreflang. Contenus fournis par le service (demo aujourd'hui, API demain).
const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap =>
  LOCALES.map((l) => ({
    url: `${SITE_URL}/${l}${path}`,
    ...(lastModified ? { lastModified } : {}),
    alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${SITE_URL}/${x}${path}`])) },
  }));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [slugs, events] = await Promise.all([contentService.listSlugs(), contentService.listEventSlugs()]);
  return [
    ...STATIC_PATHS.filter((p) => p !== "/search").flatMap((p) => entry(p)),
    ...slugs.flatMap((s) => entry(`/videos/${s.slug}`, s.publishedAt)),
    ...events.flatMap((s) => entry(`/events/${s}`)),
  ];
}
