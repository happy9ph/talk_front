import type { Clip, Locale, OfficialVideo, Show } from "@/lib/types/content";
import { clipEpisodeHref, shortsPlaylistId, tidyClipTitle } from "@/lib/utils/clips";
import { contentService } from "./index";
import { getPlaylistVideos } from "./youtube-playlist";

const MAX_CLIPS = 40;

type Sources = { curated: Clip[]; shorts: OfficialVideo[]; shows: { show: Show; videos: OfficialVideo[] }[] };

/** Assemble le fil (exporte pour les tests) : Shorts de la chaine d'abord (format vertical natif), puis les extraits
 * choisis, puis les videos des emissions en alternance (une par emission a tour de role). Sans doublon. */
export function buildClipFeed({ curated, shorts, shows }: Sources, lang: Locale): Clip[] {
  const out: Clip[] = [];
  const seen = new Set<string>();
  const push = (c: Clip) => { if (!seen.has(c.youtubeId) && out.length < MAX_CLIPS) { seen.add(c.youtubeId); out.push(c); } };
  shorts.forEach((v) => push({ id: `short-${v.youtubeId}`, youtubeId: v.youtubeId, format: "short", title: tidyClipTitle(v.title), publishedAt: v.publishedAt }));
  curated.forEach((c) => push({ ...c, title: tidyClipTitle(c.title, c.show?.title) }));
  const longest = Math.max(0, ...shows.map((s) => s.videos.length));
  for (let i = 0; i < longest; i++) {
    for (const { show, videos } of shows) {
      const v = videos[i];
      if (v) push({
        id: `${show.slug}-${v.youtubeId}`, youtubeId: v.youtubeId, format: "episode", title: tidyClipTitle(v.title, show.title), publishedAt: v.publishedAt,
        show: { slug: show.slug, title: show.title, tone: show.tone }, episodeHref: clipEpisodeHref(lang, show.slug, v.youtubeId),
      });
    }
  }
  return out;
}

/** Fil d'extraits verticaux. Sources : Shorts de la chaine (si YOUTUBE_CHANNEL_ID est renseigne), extraits choisis,
 * dernieres videos des playlists des emissions (flux public, cache 1 h). Tout echec reseau retombe sur les donnees locales. */
export async function getClipFeed(lang: Locale): Promise<Clip[]> {
  const shortsId = shortsPlaylistId(process.env.YOUTUBE_CHANNEL_ID);
  const [curated, shows, shorts] = await Promise.all([
    contentService.listClips(lang), contentService.getShows(lang), shortsId ? getPlaylistVideos(shortsId, []) : Promise.resolve([]),
  ]);
  const withVideos = await Promise.all(shows.map(async (show) => ({ show, videos: await getPlaylistVideos(show.playlistId, show.videos) })));
  return buildClipFeed({ curated, shorts, shows: withVideos }, lang);
}
