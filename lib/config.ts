// Configuration publique du site. Uniquement des variables NEXT_PUBLIC_* non sensibles :
// aucune cle API ni secret ne doit jamais etre place ici (elles seraient envoyees au navigateur).
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Talk The Talk";
export const DEFAULT_LOCALE_CONFIG = process.env.NEXT_PUBLIC_DEFAULT_LOCALE || "fr";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
/** Reserve a la future integration FastAPI. Vide = services de demonstration. Aucun appel reseau n'est fait dans cette version. */
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "";
/** Video YouTube publique utilisee par le lecteur de demonstration. */
export const DEMO_YOUTUBE_ID = process.env.NEXT_PUBLIC_DEMO_YOUTUBE_ID || "GQI72THyO5I";
/** Coordonnees de contact publiques : vides tant qu'elles ne sont pas validees. */
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
/** Chaine YouTube officielle (playlists des emissions). */
export const CHANNEL_NAME = "Talk the talk Podcast VVCL";
export const CHANNEL_URL = "https://www.youtube.com/@TalkthetalkPodcastVVCL";
/** Slogan de la marque (garde en anglais dans toutes les langues). */
export const SLOGAN = "Do what you say";
