import type { Locale } from "@/lib/types/content";

/** Lien "Voir l'episode complet" : page de l'emission, video preselectionnee (?v=). Sans emission : aucun lien. */
export const clipEpisodeHref = (lang: Locale, showSlug: string | undefined, youtubeId: string | undefined) =>
  showSlug ? `/${lang}/shows/${showSlug}${youtubeId ? `?v=${encodeURIComponent(youtubeId)}` : ""}` : undefined;

/** Identifiant de la playlist automatique des Shorts d'une chaine YouTube (UCxxxx -> UUSHxxxx), sinon null. */
export const shortsPlaylistId = (channelId: string | undefined) =>
  channelId && /^UC[A-Za-z0-9_-]{22}$/.test(channelId) ? `UUSH${channelId.slice(2)}` : null;

// Mots courts laisses en minuscules au milieu d'un titre (anglais et francais), comme le fait la chaine.
const SMALL = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "of", "on", "or", "the", "to", "with",
  "à", "au", "aux", "de", "des", "du", "en", "et", "la", "le", "les", "ou", "un", "une"]);
// Sigles a garder en capitales (VVCL : Viens et Vois Church Lusaka).
const ACRONYMS = new Set(["vvcl"]);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Titre propre pour l'affichage : retire "New episode" et le nom de l'emission place en prefixe (deja affiche a cote),
 * et remet en casse de titre les titres ecrits en MAJUSCULES. Un titre deja soigne reste tel quel. */
export function tidyClipTitle(raw: string, showTitle?: string): string {
  let t = raw.trim().replace(/\s+/g, " ").replace(/\s+([:,;!?])/g, "$1");
  t = t.replace(/^(new episode|nouvel [ée]pisode)\s*[:,|–—-]?\s*/i, "");
  // Faute de frappe recurrente de la chaine dans le nom de l'emission "Bridging the Gap".
  t = t.replace(/\b(bridging the gap)e\b/gi, "$1");
  if (showTitle) {
    const rest = t.replace(new RegExp(`^${escapeRe(showTitle)}\\s*[:|–—-]\\s*`, "i"), "");
    if (rest.length >= 8) t = rest;
  }
  const letters = t.replace(/[^\p{L}]/gu, "");
  const upper = letters.replace(/[^\p{Lu}]/gu, "").length;
  if (letters.length >= 6 && upper / letters.length > 0.7) {
    t = t.toLowerCase().replace(/[\p{L}\p{N}']+/gu, (w, i: number) => {
      if (ACRONYMS.has(w)) return w.toUpperCase();
      const atStart = i === 0 || /[:–—-]\s*$/.test(t.slice(0, i));
      return !atStart && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1);
    });
  }
  return t.charAt(0).toUpperCase() + t.slice(1);
}
