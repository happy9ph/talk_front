import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { APP_NAME, CHURCH_CITY, SITE_URL, SLOGAN, SOCIAL_LINKS } from "./config";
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

/**
 * Indexation par les moteurs de recherche. Verrou par defaut tant que le site affiche des contenus de demonstration :
 * on l'ouvre en passant aux donnees reelles (API) ou, avant cela, avec NEXT_PUBLIC_ALLOW_INDEXING=true.
 * Les deploiements d'apercu Vercel ne sont jamais indexes.
 */
export const INDEXABLE = process.env.NEXT_PUBLIC_IS_PRODUCTION !== "false"
  && (DATA_SOURCE === "api" || process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true");
const ROBOTS: Metadata["robots"] = INDEXABLE ? { index: true, follow: true } : { index: false, follow: true };

/** Image d'apercu generee (WhatsApp, Facebook, X...) : 1200x630, titre et surtitre de la page. */
export function ogImage(lang: Locale, title?: string, kicker?: string): { url: string; width: number; height: number; alt: string } {
  const q = new URLSearchParams();
  if (title) q.set("t", title.slice(0, 110));
  if (kicker) q.set("k", kicker.slice(0, 40));
  const qs = q.toString();
  return { url: `/${lang}/og${qs ? `?${qs}` : ""}`, width: 1200, height: 630, alt: title ? `${title} · ${APP_NAME}` : `${APP_NAME} — ${SLOGAN}` };
}

const OG_LOCALE: Record<Locale, string> = { fr: "fr_FR", en: "en_GB", sw: "sw_TZ", ny: "ny_MW" };

/** Metadonnees completes d'une page : title, description, canonical, hreflang, Open Graph, Twitter. */
export function pageMetadata(lang: Locale, path: string, title: string | undefined, description: string, extra: Partial<Metadata> & { kicker?: string } = {}): Metadata {
  const { kicker, ...rest } = extra;
  const image = ogImage(lang, title, kicker);
  const images = (rest.openGraph as { images?: unknown } | undefined)?.images ?? [image];
  return {
    ...(title ? { title } : {}),
    description,
    alternates: pageAlternates(lang, path),
    openGraph: {
      type: "website", siteName: APP_NAME, locale: OG_LOCALE[lang], url: `/${lang}${path}`,
      title: title ? `${title} · ${APP_NAME}` : APP_NAME, description,
      alternateLocale: LOCALES.filter((l) => l !== lang).map((l) => OG_LOCALE[l]),
      images,
      ...(rest.openGraph ?? {}),
    } as Metadata["openGraph"],
    twitter: { card: "summary_large_image", title: title ?? APP_NAME, description, images: images as never },
    ...Object.fromEntries(Object.entries(rest).filter(([k]) => k !== "openGraph")),
    // Verrou d'indexation, place en dernier pour qu'aucune page ne puisse le lever (une page peut seulement se retirer, ex. recherche).
    robots: INDEXABLE ? (rest.robots ?? ROBOTS) : ROBOTS,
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

/** Donnees structurees du site : l'organisation (avec l'eglise fondatrice) et le site multilingue avec sa recherche. */
export function siteJsonLd(lang: Locale, description: string) {
  const org = `${SITE_URL}/#organization`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization", "@id": org, name: APP_NAME, url: SITE_URL, slogan: SLOGAN,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.jpg`, width: 160, height: 160 },
        sameAs: SOCIAL_LINKS.map((s) => s.url),
        parentOrganization: { "@type": "Church", name: "Viens et Vois Church", address: { "@type": "PostalAddress", addressLocality: CHURCH_CITY, addressCountry: "ZM" } },
      },
      {
        "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: `${SITE_URL}/${lang}`, name: APP_NAME, description,
        inLanguage: LOCALES, publisher: { "@id": org },
        potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/${lang}/search?q={search_term_string}` }, "query-input": "required name=search_term_string" },
      },
    ],
  };
}
