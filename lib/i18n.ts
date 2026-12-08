import fr from "@/dictionaries/fr.json";
import en from "@/dictionaries/en.json";
import sw from "@/dictionaries/sw.json";
import ny from "@/dictionaries/ny.json";
import { LOCALES, type Locale } from "@/lib/types/content";
import { DEFAULT_LOCALE_CONFIG } from "@/lib/config";

export { LOCALES, type Locale };
export const DEFAULT_LOCALE: Locale = (LOCALES as readonly string[]).includes(DEFAULT_LOCALE_CONFIG) ? (DEFAULT_LOCALE_CONFIG as Locale) : "fr";

export type Dict = typeof fr;
// Les quatre dictionnaires partagent les memes cles : verifie par le typage ci-dessous et par tests/i18n.test.ts.
const dicts: Record<Locale, Dict> = { fr, en, sw, ny };

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);
export const getDict = (l: Locale): Dict => dicts[l];
export const LOCALE_NAMES: Record<Locale, string> = { fr: "Français", en: "English", sw: "Kiswahili", ny: "Chinyanja" };
export const LANG_COOKIE = "ttt_lang";

/** Detecte la langue a partir d'un chemin (/fr/videos -> fr). */
export const localeFromPath = (pathname: string): Locale =>
  LOCALES.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`)) ?? DEFAULT_LOCALE;

// Sous-ensembles de dictionnaire transmis aux composants client : seules les cles utiles sont envoyees au navigateur.
export type CardDict = { types: Dict["types"]; detail: Pick<Dict["detail"], "demoBadge" | "aiBadge">; podcasts: Pick<Dict["podcasts"], "episode"> };
export type ExplorerDict = CardDict & { catalog: Dict["catalog"]; a11y: Pick<Dict["a11y"], "pagination"> };
export type SearchDict = ExplorerDict & { search: Dict["search"]; nav: Pick<Dict["nav"], "videos"> };
export type HeaderDict = { nav: Dict["nav"]; a11y: Pick<Dict["a11y"], "mainNav" | "menu" | "closeMenu" | "darkMode">; lang: Dict["lang"]; search: Pick<Dict["search"], "placeholder"> };

export const explorerDict = (d: Dict): ExplorerDict => ({
  types: d.types, detail: { demoBadge: d.detail.demoBadge, aiBadge: d.detail.aiBadge }, podcasts: { episode: d.podcasts.episode },
  catalog: d.catalog, a11y: { pagination: d.a11y.pagination },
});
export const searchDict = (d: Dict): SearchDict => ({ ...explorerDict(d), search: d.search, nav: { videos: d.nav.videos } });
export const headerDict = (d: Dict): HeaderDict => ({
  nav: d.nav, a11y: { mainNav: d.a11y.mainNav, menu: d.a11y.menu, closeMenu: d.a11y.closeMenu, darkMode: d.a11y.darkMode }, lang: d.lang, search: { placeholder: d.search.placeholder },
});
