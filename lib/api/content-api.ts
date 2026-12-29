// Contenus reels lus sur l'API Talk The Talk (FastAPI, depot talk_back), cote serveur uniquement.
// Regles :
// - seuls les contenus publies s'affichent : une rubrique vide reste vide, rien n'est invente ;
// - si l'API ne repond pas, l'erreur remonte et Next.js garde la derniere page valide ; pendant un build, qui n'a pas de
//   page precedente, le site part des videos officielles des emissions.
import { API_BASE_URL, CHURCH_CITY } from "@/lib/config";
import { CATEGORIES, SHOWS } from "@/lib/catalog/taxonomy";
import type { ContentSource } from "@/lib/services/build-content-service";
import type { ContentType, LocalizedChurchEvent, LocalizedContent, LocalizedText } from "@/lib/types/content";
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
export type ApiEvent = { id: string; title: string; description: string | null; location: string | null; start_at: string; end_at: string | null };

/** Playlists de la chaine suivies par l'API -> emission du site. */
const RUBRIQUES = { come_close_to_god: "come-close-to-god", do_it_anyway: "do-it-anyway", bridging_the_gap: "bridging-the-gap" } as const;

async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE_URL}/api/v1${path}`, { next: { revalidate: REVALIDATE_SECONDS }, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) throw new Error(`API ${res.status} sur ${path}`);
  return (await res.json()) as T;
}

/** Repli reserve au build ; en ligne, l'erreur remonte pour garder la derniere page valide. */
const buildFallback = <T>(fallback: T) => (e: unknown): T => {
  if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
  console.error("API injoignable pendant le build", e);
  return fallback;
};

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
    title, description: localized(m.description), thumbnail: m.thumbnail_url ?? undefined,
    ...(m.media_type === "audio" ? { audioUrl: m.file_url } : { videoUrl: m.file_url }),
    categories: CATEGORIES.some((c) => c.slug === m.category) ? [m.category!] : [], language: m.title.fr ? "fr" : "en",
    speaker: m.speaker_name ?? undefined, durationSeconds: m.duration_seconds ?? undefined, publishedAt: day(m.published_at),
  };
}

export function eventToChurchEvent(e: ApiEvent): LocalizedChurchEvent {
  const text = same(e.description ?? "");
  return {
    id: e.id, slug: slugOf(e.title, e.id.slice(0, 8)), kind: "worship", tone: 0,
    title: same(e.title), summary: text, description: text,
    startsAt: e.start_at, endsAt: e.end_at ?? new Date(Date.parse(e.start_at) + DEFAULT_EVENT_MS).toISOString(),
    venue: { name: e.location ?? "Viens et Vois Church", address: null, city: CHURCH_CITY },
  };
}

/** Videos officielles des emissions, connues du site sans passer par l'API. */
const OFFICIAL_VIDEOS: LocalizedContent[] = SHOWS.flatMap((s) => s.videos.map((v) => videoToContent({
  id: v.youtubeId, title: v.title, description: "", thumbnail_url: ytThumb(v.youtubeId), published_at: v.publishedAt, duration_seconds: v.durationSeconds,
}, s.slug)));

/** Sans API configuree (developpement, tests). */
export const officialSource: ContentSource = { contents: async () => OFFICIAL_VIDEOS, events: async () => [] };

export const apiSource: ContentSource = {
  async contents() {
    const slugs = Object.entries(RUBRIQUES);
    const [videos, medias, ...lists] = await Promise.all([
      apiGet<{ items: ApiVideo[] }>("/youtube-latest?max_results=50").then((r) => r.items).catch(buildFallback(null)),
      apiGet<ApiMedia[]>("/site/medias").catch(buildFallback<ApiMedia[]>([])),
      // Le classement par emission est un plus : son absence ne doit pas bloquer la page.
      ...slugs.map(([rubrique]) => apiGet<{ items: ApiVideo[] }>(`/youtube-latest?max_results=50&rubrique=${rubrique}`).then((r) => r.items, () => [])),
    ]);
    const showOf = new Map([
      ...SHOWS.flatMap((s) => s.videos.map((v) => [v.youtubeId, s.slug] as const)),
      ...lists.flatMap((l, i) => l.map((v) => [v.id, slugs[i][1]] as const)),
    ]);
    const channel = videos?.filter((v) => (v.duration_seconds ?? 0) >= MIN_VIDEO_SECONDS).map((v) => videoToContent(v, showOf.get(v.id)));
    return [...(channel ?? OFFICIAL_VIDEOS), ...medias.map(mediaToContent)];
  },
  async events() {
    return (await apiGet<ApiEvent[]>("/events").catch(buildFallback<ApiEvent[]>([]))).map(eventToChurchEvent);
  },
};
