import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { APP_NAME } from "./config";
import { DATA_SOURCE } from "./services";
import { DEFAULT_LOCALE, LOCALES, getDict, isLocale, type Dict, type Locale } from "./i18n";

export type LangParams = { params: Promise<{ lang: string }> };

// hreflang + canonical corrects PAR PAGE (path = "" pour l'accueil, "/videos", "/videos/mon-slug"...).
export function pageAlternates(lang: Locale, path = ""): NonNullable<Metadata["alternates"]> {
  return {
    canonical: `/${lang}${path}`,
    languages: { ...Object.fromEntries(LOCALES.map((l) => [l, `/${l}${path}`])), "x-default": `/${DEFAULT_LOCALE}${path}` },
  };
}

const OG_LOCALE: Record<Locale, string> = { fr: "fr_FR", en: "en_GB", sw: "sw_TZ", ny: "ny_MW" };

/** Metadonnees completes d'une page : title, description, canonical, hreflang, Open Graph, Twitter. */
export function pageMetadata(lang: Locale, path: string, title: string | undefined, description: string, extra: Partial<Metadata> = {}): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: pageAlternates(lang, path),
    openGraph: {
      type: "website", siteName: APP_NAME, locale: OG_LOCALE[lang], url: `/${lang}${path}`,
      title: title ? `${title} · ${APP_NAME}` : APP_NAME, description,
      alternateLocale: LOCALES.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
      ...(extra.openGraph ?? {}),
    },
    twitter: { card: "summary_large_image", title: title ?? APP_NAME, description },
    ...Object.fromEntries(Object.entries(extra).filter(([k]) => k !== "openGraph")),
    // Mode demonstration : noindex sur chaque page, place en dernier pour qu'aucune page ne puisse le lever.
    ...(DATA_SOURCE === "mock" ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Valide le parametre de langue d'une page (404 sinon) et renvoie le dictionnaire. */
export async function resolveLang(params: Promise<{ lang: string }>): Promise<{ lang: Locale; d: Dict }> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return { lang, d: getDict(lang) };
}

/** Variante pour generateMetadata : null si la langue est invalide. */
export async function metaLang(params: Promise<{ lang: string }>): Promise<{ lang: Locale; d: Dict } | null> {
  const { lang } = await params;
  return isLocale(lang) ? { lang, d: getDict(lang) } : null;
}
