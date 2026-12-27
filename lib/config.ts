// Configuration publique du site. Uniquement des variables NEXT_PUBLIC_* non sensibles :
// aucune cle API ni secret ne doit jamais etre place ici (elles seraient envoyees au navigateur).
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Talk The Talk";
export const DEFAULT_LOCALE_CONFIG = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || "fr";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
/** Adresse de l'API Talk The Talk, sans /api/v1 (ex. https://api.exemple.org). Vide = donnees de demonstration. */
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(/\/$/, "");
/** Video YouTube publique utilisee par le lecteur de demonstration. */
export const DEMO_YOUTUBE_ID = process.env.NEXT_PUBLIC_DEMO_YOUTUBE_ID || "GQI72THyO5I";
/** Coordonnees de contact publiques : vides tant qu'elles ne sont pas validees. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
/** Chaine YouTube officielle (playlists des emissions). */
export const CHANNEL_NAME = "Talk the talk Podcast VVCL";
export const CHANNEL_URL = "https://www.youtube.com/@TalkthetalkPodcastVVCL";
/** Slogan de la marque (garde en anglais dans toutes les langues). */
export const SLOGAN = "Do what you say";
/** Reseaux sociaux. YouTube : chaine officielle connue. Les autres restent vides (non affiches) tant que l'equipe
 *  n'a pas fourni les liens officiels : NEXT_PUBLIC_FACEBOOK_URL, NEXT_PUBLIC_WHATSAPP_URL (lien wa.me ou chaine), NEXT_PUBLIC_TIKTOK_URL. */
export type SocialId = "youtube" | "facebook" | "instagram" | "tiktok" | "whatsapp";
// Liens officiels fournis par hap (2026-12-06), parametres de suivi retires.
// Surchargables par variable d'environnement. WhatsApp : en attente du lien officiel.
export const SOCIAL_LINKS: { id: SocialId; label: string; url: string }[] = [
  { id: "youtube" as const, label: "YouTube", url: CHANNEL_URL },
  { id: "facebook" as const, label: "Facebook", url: process.env.NEXT_PUBLIC_FACEBOOK_URL || "https://www.facebook.com/share/1FSs3Vc2m4/" },
  { id: "instagram" as const, label: "Instagram", url: process.env.NEXT_PUBLIC_INSTAGRAM_URL || "https://www.instagram.com/talkthetalk_podacast_vvcl/" },
  { id: "tiktok" as const, label: "TikTok", url: process.env.NEXT_PUBLIC_TIKTOK_URL || "https://www.tiktok.com/@talkthetalkpodcas" },
  { id: "whatsapp" as const, label: "WhatsApp", url: process.env.NEXT_PUBLIC_WHATSAPP_URL || "" },
].filter((s) => /^https:\/\//.test(s.url));
/** Fuseau horaire de l'eglise pour l'affichage des evenements (heure locale). Eglise a Lusaka (Zambie). */
export const EVENT_TIMEZONE = process.env.NEXT_PUBLIC_EVENT_TIMEZONE || "Africa/Lusaka";
/** Decalage UTC correspondant (sans heure d'ete), utilise pour dater les evenements de demonstration. */
export const EVENT_UTC_OFFSET = process.env.NEXT_PUBLIC_EVENT_UTC_OFFSET || "+02:00";
/** Diffusion en direct des cultes (compte TikTok de l'eglise, fourni par hap le 2026-12-06, parametres de suivi retires). */
export const CHURCH_LIVE_URL = process.env.NEXT_PUBLIC_CHURCH_LIVE_URL || "https://www.tiktok.com/@viensetvoischurchlusaka";
/** Ville de l'eglise (l'adresse precise reste a communiquer). */
export const CHURCH_CITY = "Lusaka";
