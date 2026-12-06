import type { Locale } from "@/lib/types/content";

/** Lien "Voir l'episode complet" : page de l'emission, video preselectionnee (?v=). Sans emission : aucun lien. */
export const clipEpisodeHref = (lang: Locale, showSlug: string | undefined, youtubeId: string | undefined) =>
  showSlug ? `/${lang}/shows/${showSlug}${youtubeId ? `?v=${encodeURIComponent(youtubeId)}` : ""}` : undefined;

/** Identifiant de la playlist automatique des Shorts d'une chaine YouTube (UCxxxx -> UUSHxxxx), sinon null. */
export const shortsPlaylistId = (channelId: string | undefined) =>
  channelId && /^UC[A-Za-z0-9_-]{22}$/.test(channelId) ? `UUSH${channelId.slice(2)}` : null;
