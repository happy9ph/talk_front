import fr from "@/dictionaries/fr.json";
import en from "@/dictionaries/en.json";
import sw from "@/dictionaries/sw.json";

export const LOCALES = ["fr", "en", "sw"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "fr"; // a valider avec le proprietaire

export type Dict = typeof fr;
const dicts: Record<Locale, Dict> = { fr, en, sw };

export const isLocale = (v: string): v is Locale => (LOCALES as readonly string[]).includes(v);
export const getDict = (l: Locale): Dict => dicts[l];
export const LOCALE_NAMES: Record<Locale, string> = { fr: "Français", en: "English", sw: "Kiswahili" };
