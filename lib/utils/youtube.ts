/** Miniature officielle d'une video YouTube. "maxres" (1280x720, 16:9) n'existe pas pour toutes les videos ;
 * "hq" (480x360, 4:3 avec bandes) existe toujours : a afficher recadree dans un cadre 16:9 (img.yt). */
export const ytThumb = (id: string, quality: "maxres" | "hq" = "hq") =>
  `https://i.ytimg.com/vi/${encodeURIComponent(id)}/${quality === "maxres" ? "maxresdefault" : "hqdefault"}.jpg`;

/** Identifiant YouTube d'une URL de miniature i.ytimg.com, sinon null. */
export const ytIdFromThumb = (src: string) => /^https:\/\/i\.ytimg\.com\/vi\/([^/]+)\//.exec(src)?.[1] ?? null;
