import type { Metadata } from "next";
import { LOCALES, type Locale } from "./i18n";

export const OG_LOCALE: Record<Locale, string> = { fr: "fr_FR", en: "en_US", sw: "sw_KE" };

// `path` commence par "/" (ou vaut "" pour l'accueil), sans prefixe de langue.
export function alternatesFor(lang: Locale, path: string) {
  return {
    canonical: `/${lang}${path}`,
    languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}${path}`])),
  };
}

/** Metadonnees d'une page : title, description, hreflang et Open Graph coherents. */
export function pageMetadata(lang: Locale, o: { title: string; description?: string; path: string; noindex?: boolean }): Metadata {
  return {
    title: o.title,
    ...(o.description ? { description: o.description } : {}),
    alternates: alternatesFor(lang, o.path),
    ...(o.noindex ? { robots: { index: false } } : {}),
    openGraph: { title: o.title, ...(o.description ? { description: o.description } : {}), url: `/${lang}${o.path}`, locale: OG_LOCALE[lang], siteName: "Talk The Talk", type: "website" },
  };
}
