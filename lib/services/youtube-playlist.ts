import type { OfficialVideo } from "@/lib/types/content";

// Videos d'une playlist YouTube officielle, lues cote serveur et mises en cache (ISR).
// - Sans cle : flux public RSS de la playlist (les 15 dernieres videos, aucune cle necessaire).
// - Avec YOUTUBE_API_KEY (variable d'environnement serveur) : API YouTube Data v3, toute la playlist.
// En cas d'echec (reseau, playlist privee ou introuvable), on retombe sur les videos enregistrees de l'emission :
// la page reste toujours fonctionnelle.

const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 5000;
const MAX_API_VIDEOS = 200;
const ID = /^[A-Za-z0-9_-]{6,64}$/;

const decode = (s: string) =>
  s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .trim();

const day = (iso?: string) => (iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? iso.slice(0, 10) : undefined);

/** Analyse le flux Atom d'une playlist YouTube (exporte pour les tests). */
export function parsePlaylistFeed(xml: string): OfficialVideo[] {
  const out: OfficialVideo[] = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const youtubeId = /<yt:videoId>([^<]+)<\/yt:videoId>/.exec(entry)?.[1]?.trim();
    const title = /<title>([\s\S]*?)<\/title>/.exec(entry)?.[1];
    if (!youtubeId || !ID.test(youtubeId) || !title) continue;
    out.push({ youtubeId, title: decode(title), publishedAt: day(/<published>([^<]+)<\/published>/.exec(entry)?.[1]) });
  }
  return out;
}

async function get(url: string): Promise<Response | null> {
  try {
    const res = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    return res.ok ? res : null;
  } catch { return null; }
}

async function fromFeed(playlistId: string): Promise<OfficialVideo[]> {
  const res = await get(`https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`);
  return res ? parsePlaylistFeed(await res.text()) : [];
}

type ApiPage = { nextPageToken?: string; items?: { snippet?: { title?: string; publishedAt?: string; resourceId?: { videoId?: string } }; contentDetails?: { videoPublishedAt?: string } }[] };

async function fromApi(playlistId: string, key: string): Promise<OfficialVideo[]> {
  const out: OfficialVideo[] = [];
  let token = "";
  do {
    const res = await get(`https://www.googleapis.com/youtube/v3/playlistItems?part=snippet,contentDetails&maxResults=50&playlistId=${encodeURIComponent(playlistId)}&key=${encodeURIComponent(key)}${token ? `&pageToken=${encodeURIComponent(token)}` : ""}`);
    if (!res) break;
    const page = (await res.json()) as ApiPage;
    for (const it of page.items ?? []) {
      const youtubeId = it.snippet?.resourceId?.videoId, title = it.snippet?.title;
      // Les videos privees ou supprimees restent dans la playlist avec ces titres : on les ignore.
      if (!youtubeId || !ID.test(youtubeId) || !title || title === "Private video" || title === "Deleted video") continue;
      out.push({ youtubeId, title, publishedAt: day(it.contentDetails?.videoPublishedAt ?? it.snippet?.publishedAt) });
    }
    token = page.nextPageToken ?? "";
  } while (token && out.length < MAX_API_VIDEOS);
  return out;
}

/** Videos de la playlist, dans l'ordre de la playlist. Repli : `fallback` (videos enregistrees de l'emission). */
export async function getPlaylistVideos(playlistId: string | undefined, fallback: OfficialVideo[]): Promise<OfficialVideo[]> {
  if (!playlistId || !ID.test(playlistId)) return fallback;
  const key = process.env.YOUTUBE_API_KEY;
  let videos = key ? await fromApi(playlistId, key) : [];
  if (!videos.length) videos = await fromFeed(playlistId);
  if (!videos.length) return fallback;
  // Les titres enregistres (officiels) restent prioritaires ; les videos enregistrees absentes du flux sont gardees.
  const known = new Map(fallback.map((v) => [v.youtubeId, v]));
  const merged = videos.map((v) => ({ ...v, title: known.get(v.youtubeId)?.title ?? v.title }));
  const seen = new Set(merged.map((v) => v.youtubeId));
  return [...merged, ...fallback.filter((v) => !seen.has(v.youtubeId))];
}
