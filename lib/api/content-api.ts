// Contenus reels lus sur l'API Talk The Talk (FastAPI, depot talk_back), cote serveur uniquement.
// Regles :
// - des qu'un format a au moins un contenu reel, ses contenus de demonstration disparaissent ; pareil pour l'agenda ;
// - si l'API ne repond pas, la page garde les donnees de demonstration (badges « Démo ») au lieu de casser.
import { API_BASE_URL, CHURCH_CITY } from "@/lib/config";
import { MOCK_CONTENTS } from "@/lib/mock/contents";
import { mockEvents } from "@/lib/mock/events";
import { MOCK_CATEGORIES, MOCK_SHOWS } from "@/lib/mock/taxonomy";
import type { ContentSource } from "@/lib/services/build-content-service";
import type { ContentType, LocalizedChurchEvent, LocalizedContent, LocalizedText } from "@/lib/types/content";
import { tidyClipTitle } from "@/lib/utils/clips";

const REVALIDATE_SECONDS = 900;
/**
 * L'API gratuite s'endort sans visite et met jusqu'a une minute a redemarrer. Les pages se regenerent en arriere-plan :
 * attendre ne ralentit pas le visiteur, alors qu'abandonner trop tot ferait revenir les demonstrations.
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

async function apiGet<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1${path}`, { next: { revalidate: REVALIDATE_SECONDS }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    if (res.ok) return (await res.json()) as T;
    console.error(`API ${res.status} sur ${path}`);
  } catch (e) {
    console.error(`API injoignable sur ${path}`, e);
  }
  return null;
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
  const show = MOCK_SHOWS.find((s) => s.slug === showSlug);
  const title = tidyClipTitle(v.title, show?.title);
  return {
    id: `yt-${v.id}`, slug: slugOf(title, v.id), type: "video", tone: show?.tone ?? 0, isDemo: false,
    title: same(title), description: same(v.description), thumbnail: v.thumbnail_url, youtubeId: v.id, show: show?.slug,
    categories: show ? [show.category] : [], language: "en", durationSeconds: v.duration_seconds ?? undefined, publishedAt: day(v.published_at),
  };
}

const mediaType = (m: ApiMedia): ContentType => (m.kind === "predication" ? "preaching" : m.media_type === "audio" ? "podcast" : "video");

export function mediaToContent(m: ApiMedia): LocalizedContent {
  const title = localized(m.title);
  return {
    id: m.id, slug: slugOf(title.fr, m.id.slice(0, 8)), type: mediaType(m), tone: 0, isDemo: false,
    title, description: localized(m.description), thumbnail: m.thumbnail_url ?? undefined,
    ...(m.media_type === "audio" ? { audioUrl: m.file_url } : { videoUrl: m.file_url }),
    categories: MOCK_CATEGORIES.some((c) => c.slug === m.category) ? [m.category!] : [], language: m.title.fr ? "fr" : "en",
    speakerName: m.speaker_name ?? undefined, durationSeconds: m.duration_seconds ?? undefined, publishedAt: day(m.published_at),
  };
}

export function eventToChurchEvent(e: ApiEvent): LocalizedChurchEvent {
  const text = same(e.description ?? "");
  return {
    id: e.id, slug: slugOf(e.title, e.id.slice(0, 8)), kind: "worship", tone: 0, isDemo: false,
    title: same(e.title), summary: text, description: text,
    startsAt: e.start_at, endsAt: e.end_at ?? new Date(Date.parse(e.start_at) + DEFAULT_EVENT_MS).toISOString(),
    venue: { name: e.location ?? "Viens et Vois Church", address: null, city: CHURCH_CITY },
  };
}

/** Contenus reels + demonstrations des formats qui n'ont encore aucun contenu reel. */
export function withDemoFallback(real: LocalizedContent[]): LocalizedContent[] {
  const covered = new Set(real.map((c) => c.type));
  return [...real, ...MOCK_CONTENTS.filter((c) => !covered.has(c.type))];
}

export const apiSource: ContentSource = {
  async contents() {
    const slugs = Object.entries(RUBRIQUES);
    const [channel, medias, ...lists] = await Promise.all([
      apiGet<{ items: ApiVideo[] }>("/youtube-latest?max_results=50"), apiGet<ApiMedia[]>("/site/medias"),
      ...slugs.map(([rubrique]) => apiGet<{ items: ApiVideo[] }>(`/youtube-latest?max_results=50&rubrique=${rubrique}`)),
    ]);
    const showOf = new Map(lists.flatMap((l, i) => (l?.items ?? []).map((v) => [v.id, slugs[i][1]] as const)));
    const videos = (channel?.items ?? []).filter((v) => (v.duration_seconds ?? 0) >= MIN_VIDEO_SECONDS).map((v) => videoToContent(v, showOf.get(v.id)));
    return withDemoFallback([...videos, ...(medias ?? []).map(mediaToContent)]);
  },
  async events(now = new Date()) {
    const events = (await apiGet<ApiEvent[]>("/events"))?.map(eventToChurchEvent) ?? [];
    return events.some((e) => new Date(e.endsAt) > now) ? events : mockEvents(now);
  },
};
