import type { LocalizedClip } from "@/lib/types/content";

// Extraits mis en avant dans le fil vertical (/[lang]/clips), dans l'ordre d'affichage.
// Pour ajouter un YouTube Short de la chaine officielle : copier son identifiant (youtube.com/shorts/<ID>)
// et ajouter { id, youtubeId: "<ID>", format: "short", show: "<slug de l'emission>", episodeYoutubeId: "<episode complet>" }.
// Pour decouper un extrait dans un episode : format "episode" avec start/end en secondes.
// Ne jamais inventer d'identifiant : chaque video doit exister sur la chaine officielle.
// Le fil complete automatiquement cette liste avec les Shorts de la chaine (YOUTUBE_CHANNEL_ID)
// et les dernieres videos des playlists des emissions (voir lib/services/clips.ts).
export const MOCK_CLIPS: LocalizedClip[] = [
  { id: "cctg-abigael", youtubeId: "KMVwUG03p7w", format: "episode", show: "come-close-to-god", officialTitle: "Come Close to God with Sister Abigael" },
  { id: "dia-rodrigue", youtubeId: "gtvLWngdXIg", format: "episode", show: "do-it-anyway", officialTitle: "Do It Anyway: The Renewal of Intelligence with Bro Rodrigue" },
  { id: "btg-francis", youtubeId: "xGKadgEURZo", format: "episode", show: "bridging-the-gap", officialTitle: "Bridging the Gap with Papa Francis" },
];
