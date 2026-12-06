import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n";
import { STATIC_PATHS } from "@/lib/routes";
import { contentService } from "@/lib/services";

// Une entree par page et par langue, avec les alternates hreflang. Contenus fournis par le service (demo aujourd'hui, API demain).
// Les contenus et evenements de demonstration sont exclus (ils portent aussi un noindex).
const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap =>
  LOCALES.map((l) => ({
    url: `${SITE_URL}/${l}${path}`,
    ...(lastModified ? { lastModified } : {}),
    alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${SITE_URL}/${x}${path}`])) },
  }));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [items, events] = await Promise.all([contentService.listAll(DEFAULT_LOCALE), contentService.listEvents(DEFAULT_LOCALE)]);
  return [
    ...STATIC_PATHS.filter((p) => p !== "/search").flatMap((p) => entry(p)),
    ...items.filter((c) => !c.isDemo).flatMap((c) => entry(`/videos/${c.slug}`, c.publishedAt)),
    ...events.filter((e) => !e.isDemo).flatMap((e) => entry(`/events/${e.slug}`)),
  ];
}
