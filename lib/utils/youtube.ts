/** Miniature officielle d'une video YouTube. "maxres" (1280x720, 16:9) n'existe pas pour toutes les videos ;
 * "hq" (480x360, 4:3 avec bandes) existe toujours : a afficher recadree dans un cadre 16:9 (img.yt). */
export const ytThumb = (id: string, quality: "maxres" | "hq" = "hq") =>
  `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${quality === "maxres" ? "maxresdefault" : "hqdefault"}.jpg`;

/** Identifiant YouTube d'une URL de miniature i.ytimg.com, sinon null. */
export const ytIdFromThumb = (src: string) => /^https:\/\/i\.ytimg\.com\/vi\/([^/]+)\//.exec(src)?.[1] ?? null;

/** Page publique de la video, pour le visiteur qui choisit d'aller sur YouTube. */
export const ytWatchUrl = (id: string) => `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;

/** Lecteur integre au site. playsinline : sur iPhone, la video joue dans la page au lieu de passer en plein ecran. */
export function ytEmbedUrl(id: string, { playlistId, origin }: { playlistId?: string; origin?: string } = {}) {
  const q = new URLSearchParams({ autoplay: "1", playsinline: "1", rel: "0", enablejsapi: "1" });
  if (playlistId) q.set("list", playlistId);
  if (origin) q.set("origin", origin);
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?${q}`;
}
