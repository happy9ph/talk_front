// Construit un ContentService a partir d'une source de contenus et d'evenements (lib/api/content-api.ts).
// Les emissions et themes viennent de lib/catalog : le backend ne les gere pas.
import { CLIPS } from "@/lib/catalog/clips";
import { CATEGORIES, SHOWS } from "@/lib/catalog/taxonomy";
import { CONTENT_TYPES, type ChurchEvent, type Content, type ContentType, type Locale, type LocalizedChurchEvent, type LocalizedContent, type LocalizedText, type NewsItem, type Show } from "@/lib/types/content";
import type { ContentService } from "./content-service";
import { clipEpisodeHref } from "@/lib/utils/clips";
import { ytThumb } from "@/lib/utils/youtube";
import { sortContents } from "./query";

/** Texte dans la langue demandee ; le nyanja retombe sur l'anglais tant qu'une traduction n'est pas fournie. */
const tx = (t: LocalizedText, l: Locale) => (l === "ny" ? t.ny ?? t.en : t[l]);

// Identite visuelle : un episode prend la couleur de son emission .
const resolve = (c: LocalizedContent, l: Locale): Content => {
  const show = SHOWS.find((s) => s.slug === c.show);
  return { ...c, tone: show?.tone ?? c.tone, title: tx(c.title, l), description: tx(c.description, l), showTitle: show?.title };
};

export type ContentSource = {
  contents(): Promise<LocalizedContent[]>;
  events(now?: Date): Promise<LocalizedChurchEvent[]>;
  news(): Promise<NewsItem[]>;
};

const resolveAll = (contents: LocalizedContent[], l: Locale) => sortContents(contents.map((c) => resolve(c, l)));

const toShow = (s: (typeof SHOWS)[number], l: Locale, items: Content[]): Show => ({
  slug: s.slug, title: s.title, tagline: tx(s.tagline, l), description: tx(s.description, l), tone: s.tone, schedule: s.schedule && tx(s.schedule, l),
  playlistId: s.playlistId, videos: s.videos,
  // Visuel : miniature officielle de la premiere video de l'emission (tant qu'aucune affiche n'est fournie).
  image: s.videos?.[0] ? ytThumb(s.videos[0].youtubeId) : undefined,
  category: { slug: s.category, name: (() => { const k = CATEGORIES.find((x) => x.slug === s.category); return k ? tx(k.name, l) : s.category; })() },
  episodes: items.filter((c) => c.show === s.slug),
});

const toEvent = (e: LocalizedChurchEvent, l: Locale): ChurchEvent => ({ ...e, title: tx(e.title, l), summary: tx(e.summary, l), description: tx(e.description, l) });

export function buildContentService(source: ContentSource): ContentService {
  const all = async (l: Locale) => resolveAll(await source.contents(), l);
  return {
    async listAll(l, type?: ContentType) {
      const items = await all(l);
      return items.filter((c) => (type ? c.type === type : c.type !== "bible-story"));
    },
    async listTypes() {
      const used = new Set((await source.contents()).map((c) => c.type));
      return CONTENT_TYPES.filter((t) => used.has(t));
    },
    async getBySlug(l, slug) {
      return (await all(l)).find((c) => c.slug === slug) ?? null;
    },
    async getRelated(l, content, limit = 4) {
      const others = (await all(l)).filter((c) => c.id !== content.id && (c.type === "bible-story") === (content.type === "bible-story"));
      const score = (c: Content) =>
        (c.type === content.type ? 2 : 0) +
        c.categories.filter((x) => content.categories.includes(x)).length;
      return others.map((c) => ({ c, s: score(c) })).sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.c);
    },
    async getCategories(l) {
      return CATEGORIES.map((c) => ({ slug: c.slug, name: tx(c.name, l) }));
    },
    async getShows(l) {
      const items = await all(l);
      return SHOWS.map((s) => toShow(s, l, items));
    },
    async getShow(l, slug) {
      const s = SHOWS.find((x) => x.slug === slug);
      return s ? toShow(s, l, await all(l)) : null;
    },
    async listSlugs() {
      return (await source.contents()).map((c) => ({ slug: c.slug, publishedAt: c.publishedAt }));
    },
    async listEvents(l, { kind, now = new Date() } = {}) {
      return (await source.events(now))
        .filter((e) => new Date(e.endsAt) > now && (!kind || e.kind === kind))
        .sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt))
        .map((e) => toEvent(e, l));
    },
    async getEvent(l, slug) {
      const e = (await source.events()).find((x) => x.slug === slug);
      return e ? toEvent(e, l) : null;
    },
    async listEventSlugs() {
      return (await source.events()).map((e) => e.slug);
    },
    async listNews(now = new Date()) {
      return (await source.news())
        .filter((n) => !n.expiresAt || new Date(n.expiresAt) > now)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
    },
    async listClips(l) {
      return CLIPS.map((c) => {
        const show = SHOWS.find((s) => s.slug === c.show);
        return {
          id: c.id, youtubeId: c.youtubeId, format: c.format, start: c.start, end: c.end,
          title: c.title ? tx(c.title, l) : c.officialTitle ?? show?.title ?? "Talk The Talk",
          show: show && { slug: show.slug, title: show.title, tone: show.tone },
          episodeHref: clipEpisodeHref(l, show?.slug, c.episodeYoutubeId ?? (c.format === "episode" ? c.youtubeId : undefined)),
        };
      });
    },
  };
}
