import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n";
import { STATIC_PATHS, TYPE_SECTION } from "@/lib/routes";
import { contentService } from "@/lib/services";
import { CONTENT_TYPES } from "@/lib/types/content";

// Une entree par page et par langue, avec les alternates hreflang. Les rubriques encore vides sont exclues.
const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap =>
  LOCALES.map((l) => ({
    url: `${SITE_URL}/${l}${path}`,
    ...(lastModified ? { lastModified } : {}),
    alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${SITE_URL}/${x}${path}`])) },
  }));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [items, stories, types, events] = await Promise.all([contentService.listAll(DEFAULT_LOCALE), contentService.listAll(DEFAULT_LOCALE, "bible-story"), contentService.listTypes(), contentService.listEvents(DEFAULT_LOCALE)]);
  const empty = CONTENT_TYPES.filter((t) => t !== "video" && !types.includes(t)).map((t) => `/${TYPE_SECTION[t]}`);
  return [
    ...STATIC_PATHS.filter((p) => p !== "/search" && !empty.includes(p)).flatMap((p) => entry(p)),
    ...[...items, ...stories].flatMap((c) => entry(`/videos/${c.slug}`, c.publishedAt)),
    ...events.flatMap((e) => entry(`/events/${e.slug}`)),
  ];
}
