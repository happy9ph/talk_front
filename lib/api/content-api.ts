// Contenus reels lus sur l'API Talk The Talk (FastAPI, depot talk_back), cote serveur uniquement.
// Regles :
// - seuls les contenus publies s'affichent : une rubrique vide reste vide, rien n'est invente ;
// - si l'API ne repond pas, l'erreur remonte et Next.js garde la derniere page valide ; pendant un build, qui n'a pas de
//   page precedente, le site part des videos officielles des emissions.
import { API_BASE_URL, CHURCH_CITY } from "@/lib/config";
import { CATEGORIES, SHOWS } from "@/lib/catalog/taxonomy";
import type { ContentSource } from "@/lib/services/build-content-service";
import type { ContentType, LocalizedChurchEvent, LocalizedContent, LocalizedText, NewsItem } from "@/lib/types/content";
import { tidyClipTitle } from "@/lib/utils/clips";
import { ytThumb } from "@/lib/utils/youtube";

const REVALIDATE_SECONDS = 900;
/**
 * L'API gratuite s'endort sans visite et met jusqu'a une minute a redemarrer. Les pages se regenerent en arriere-plan :
 * attendre ne ralentit pas le visiteur.
 */
const TIMEOUT_MS = 75_000;
/** En dessous, ce sont des generiques, logos et annonces de la chaine, pas des emissions. */
const MIN_VIDEO_SECONDS = 300;
/** L'API ne rend pas la fin obligatoire : duree supposee pour l'agenda et le fichier .ics. */
const DEFAULT_EVENT_MS = 2 * 3600_000;

export type ApiVideo = { id: string; title: string; description: string; thumbnail_url: string; published_at: string; duration_seconds: number | null };
export type ApiMedia = {
  id: string; kind: "predication" | "podcast" | "priere" | "temoignage" | "mot_du_jour"; media_type: "video" | "audio";
  title: Record<string, string>; description: Record<string, string>; category: string | null; speaker_name: string | null;
  duration_seconds: number | null; published_at: string; file_url: string; thumbnail_url: string | null;
};
export type ApiEvent = { id: string; title: string; description: string | null; location: string | null; start_at: string; end_at: string | null; cover_url?: string | null };
export type ApiFeedItem = {
  id: string; kind: "event_promo" | "pastor_status" | "child_story"; title: string; description: string | null; author_name: string | null;
  video_url: string | null; youtube_id: string | null; tiktok_id: string | null; facebook_url: string | null; thumbnail_url: string | null;
  duration_seconds: number | null; aspect_ratio: number | null; event_id: string | null; published_at: string; expires_at: string | null;
};
export type ApiStory = {
  id: string; title: string; summary: string; verse_reference: string; verse_text: string; language: "fr" | "en"; age_group: string;
  pages: { text: string }[]; lesson: string; questions: string[]; prayer: string; published_at: string;
};

/** Playlists de la chaine suivies par l'API -> emission du site. */
const RUBRIQUES = { come_close_to_god: "come-close-to-god", do_it_anyway: "do-it-anyway", bridging_the_gap: "bridging-the-gap" } as const;

async function apiGet<T>(path: string, fresh = false): Promise<T> {
  const res = await fetch(`${API_BASE_URL}/api/v1${path}`, { ...(fresh ? { cache: "no-store" as const } : { next: { revalidate: REVALIDATE_SECONDS } }), signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`API ${res.status} sur ${path}`);
  return (await res.json()) as T;
}

/** Repli reserve au build ; en ligne, l'erreur remonte pour garder la derniere page valide. */
const buildFallback = <T>(fallback: T) => (e: unknown): T => {
  if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
  console.error("API injoignable pendant le build", e);
  return fallback;
};

/* ---------- Fichiers du stockage ----------
 * L'API donne des liens signes qui expirent apres quelques heures, alors qu'une page peut rester en cache plus longtemps.
 * Les pages pointent donc vers /api/media/..., qui redirige vers un lien encore valable. */
const FILES = {
  feed: { path: "/site/feed", fields: { video: "video_url", image: "thumbnail_url" } },
  media: { path: "/site/medias", fields: { file: "file_url", image: "thumbnail_url" } },
  event: { path: "/events", fields: { image: "cover_url" } },
} as const;
type FileKind = keyof typeof FILES;
const fileHref = (kind: FileKind, id: string, file: string) => `/api/media/${kind}/${id}/${file}`;
/** Les miniatures YouTube sont publiques et stables : elles gardent leur adresse. */
const imageOf = (kind: FileKind, id: string, url?: string | null) => (!url ? undefined : url.includes("ytimg.com") ? url : fileHref(kind, id, "image"));

/** Il reste au moins un quart d'heure au lien signe. */
export const isLinkFresh = (url: string, now = Date.now()) => {
  const q = new URL(url).searchParams;
  const m = /^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z$/.exec(q.get("X-Amz-Date") ?? "");
  if (!m) return true;
  return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) + Number(q.get("X-Amz-Expires")) * 1000 - now > 15 * 60_000;
};

/** Lien valable d'un fichier publie, null s'il n'existe pas ou n'est plus visible. */
export async function resolveFile(kind: string, id: string, file: string): Promise<string | null> {
  const source = Object.hasOwn(FILES, kind) ? FILES[kind as FileKind] : null;
  const fields: Record<string, string> = source?.fields ?? {};
  if (!API_BASE_URL || !source || !Object.hasOwn(fields, file)) return null;
  const find = async (fresh: boolean) => {
    const item = (await apiGet<(Record<string, string | null> & { id: string })[]>(source.path, fresh)).find((x) => x.id === id);
    return item && !(item.expires_at && Date.parse(item.expires_at) <= Date.now()) ? item[fields[file]] : null;
  };
  const cached = await find(false);
  return cached && !isLinkFresh(cached) ? find(true) : cached;
}

/** L'API ne traduit pas tous les textes : la langue manquante reprend celle qui existe. */
const localized = (t: Record<string, string>): LocalizedText => {
  const any = t.fr ?? t.en ?? Object.values(t)[0] ?? "";
  return { fr: t.fr ?? any, en: t.en ?? any, sw: t.sw ?? t.en ?? any, ...(t.ny ? { ny: t.ny } : {}) };
};
const same = (s: string): LocalizedText => ({ fr: s, en: s, sw: s });
const day = (iso: string) => iso.slice(0, 10);
const slugify = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-$/, "");
/** Slug lisible et stable : le titre peut se repeter d'une video a l'autre, l'identifiant non. */
const slugOf = (title: string, id: string) => [slugify(title), id].filter(Boolean).join("-");

export function videoToContent(v: ApiVideo, showSlug?: string): LocalizedContent {
  const show = SHOWS.find((s) => s.slug === showSlug);
  const title = tidyClipTitle(v.title, show?.title);
  return {
    id: `yt-${v.id}`, slug: slugOf(title, v.id), type: "video", tone: show?.tone ?? 0,
    title: same(title), description: same(v.description), thumbnail: v.thumbnail_url, youtubeId: v.id, show: show?.slug,
    categories: show ? [show.category] : [], language: "en", durationSeconds: v.duration_seconds ?? undefined, publishedAt: day(v.published_at),
  };
}

const mediaType = (m: ApiMedia): ContentType => (m.kind === "predication" ? "preaching" : m.media_type === "audio" ? "podcast" : "video");

export function mediaToContent(m: ApiMedia): LocalizedContent {
  const title = localized(m.title);
  return {
    id: m.id, slug: slugOf(title.fr, m.id.slice(0, 8)), type: mediaType(m), tone: 0,
    title, description: localized(m.description), thumbnail: imageOf("media", m.id, m.thumbnail_url),
    [m.media_type === "audio" ? "audioUrl" : "videoUrl"]: fileHref("media", m.id, "file"),
    categories: CATEGORIES.some((c) => c.slug === m.category) ? [m.category!] : [], language: m.title.fr ? "fr" : "en",
    speaker: m.speaker_name ?? undefined, durationSeconds: m.duration_seconds ?? undefined, publishedAt: day(m.published_at),
  };
}

export function eventToChurchEvent(e: ApiEvent): LocalizedChurchEvent {
  const text = same(e.description ?? "");
  return {
    id: e.id, slug: slugOf(e.title, e.id.slice(0, 8)), kind: "event", tone: 0, image: imageOf("event", e.id, e.cover_url),
    title: same(e.title), summary: text, description: text,
    startsAt: e.start_at, endsAt: e.end_at ?? new Date(Date.parse(e.start_at) + DEFAULT_EVENT_MS).toISOString(),
    venue: { name: e.location ?? "Viens et Vois Church", address: null, city: CHURCH_CITY },
  };
}

const playable = (v: ApiFeedItem) => ({
  youtubeId: v.youtube_id ?? undefined, tiktokId: v.tiktok_id ?? undefined, facebookUrl: v.facebook_url ?? undefined,
  videoUrl: v.video_url ? fileHref("feed", v.id, "video") : undefined, thumbnail: imageOf("feed", v.id, v.thumbnail_url), aspectRatio: v.aspect_ratio ?? undefined,
});

/** Video Bible Stories publiee dans l'app ou lue dans sa playlist. */
export function childVideoToContent(v: ApiFeedItem): LocalizedContent {
  return {
    id: v.id, slug: slugOf(v.title, v.youtube_id ?? v.id.slice(-8)), type: "bible-story", tone: 3, title: same(v.title), description: same(v.description ?? ""),
    ...playable(v), channelName: v.author_name ?? undefined, categories: [], language: "en", durationSeconds: v.duration_seconds ?? undefined, publishedAt: day(v.published_at),
  };
}

/** Histoire a lire, redigee avec l'aide de l'IA puis relue par l'equipe avant publication. */
export function storyToContent(s: ApiStory): LocalizedContent {
  return {
    id: s.id, slug: slugOf(s.title, s.id.slice(0, 8)), type: "bible-story", tone: 3, title: same(s.title), description: same(s.summary),
    bibleReference: s.verse_reference, aiGenerated: true, categories: [], language: s.language, publishedAt: day(s.published_at),
    story: { verseText: s.verse_text, pages: s.pages.map((p) => p.text), lesson: s.lesson, questions: s.questions, prayer: s.prayer, ageGroup: s.age_group },
  };
}

export function feedToNews(v: ApiFeedItem): NewsItem {
  return {
    id: v.id, kind: v.kind === "pastor_status" ? "exhortation" : "announcement", title: v.title, description: v.description ?? "",
    author: v.kind === "pastor_status" ? v.author_name ?? undefined : undefined, ...playable(v),
    eventId: v.event_id ?? undefined, publishedAt: v.published_at, expiresAt: v.expires_at ?? undefined,
  };
}

/** Liste vide si l'API en ligne ne connait pas encore la route : le site et l'API se deploient separement. */
const listOrNone = <T>(path: string) => apiGet<T[]>(path).catch((e: unknown) => {
  if (e instanceof Error && e.message.startsWith("API 404")) return [];
  return buildFallback<T[]>([])(e);
});
const getFeed = () => listOrNone<ApiFeedItem>("/site/feed");

/** Videos officielles des emissions, connues du site sans passer par l'API. */
const OFFICIAL_VIDEOS: LocalizedContent[] = SHOWS.flatMap((s) => s.videos.map((v) => videoToContent({
  id: v.youtubeId, title: v.title, description: "", thumbnail_url: ytThumb(v.youtubeId), published_at: v.publishedAt, duration_seconds: v.durationSeconds,
}, s.slug)));

/** Sans API configuree (developpement, tests). */
export const officialSource: ContentSource = { contents: async () => OFFICIAL_VIDEOS, events: async () => [], news: async () => [] };

export const apiSource: ContentSource = {
  async contents() {
    const slugs = Object.entries(RUBRIQUES);
    const [videos, medias, feed, stories, ...lists] = await Promise.all([
      apiGet<{ items: ApiVideo[] }>("/youtube-latest?max_results=50").then((r) => r.items).catch(buildFallback(null)),
      apiGet<ApiMedia[]>("/site/medias").catch(buildFallback<ApiMedia[]>([])),
      getFeed(),
      listOrNone<ApiStory>("/site/stories"),
      // Le classement par emission est un plus : son absence ne doit pas bloquer la page.
      ...slugs.map(([rubrique]) => apiGet<{ items: ApiVideo[] }>(`/youtube-latest?max_results=50&rubrique=${rubrique}`).then((r) => r.items, () => [])),
    ]);
    const showOf = new Map([
      ...SHOWS.flatMap((s) => s.videos.map((v) => [v.youtubeId, s.slug] as const)),
      ...lists.flatMap((l, i) => l.map((v) => [v.id, slugs[i][1]] as const)),
    ]);
    // Une video de la chaine publiee comme annonce, exhortation ou Bible Story ne s'affiche pas deux fois.
    const inFeed = new Set(feed.map((v) => v.youtube_id));
    const channel = videos?.filter((v) => !inFeed.has(v.id) && (v.duration_seconds ?? 0) >= MIN_VIDEO_SECONDS).map((v) => videoToContent(v, showOf.get(v.id)));
    return [...(channel ?? OFFICIAL_VIDEOS), ...medias.map(mediaToContent), ...feed.filter((v) => v.kind === "child_story").map(childVideoToContent), ...stories.map(storyToContent)];
  },
  async events() {
    return (await apiGet<ApiEvent[]>("/events").catch(buildFallback<ApiEvent[]>([]))).map(eventToChurchEvent);
  },
  async news() {
    return (await getFeed()).filter((v) => v.kind !== "child_story").map(feedToNews);
  },
};
