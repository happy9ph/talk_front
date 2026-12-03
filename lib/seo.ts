import type { Metadata } from "next";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "./i18n";

// hreflang + canonical corrects PAR PAGE (path = "" pour l'accueil, "/videos", "/videos/mon-slug"...).
export function pageAlternates(lang: Locale, path = ""): NonNullable<Metadata["alternates"]> {
  return {
    canonical: `/${lang}${path}`,
    languages: {
      ...Object.fromEntries(LOCALES.map((l) => [l, `/${l}${path}`])),
      "x-default": `/${DEFAULT_LOCALE}${path}`,
    },
  };
}
