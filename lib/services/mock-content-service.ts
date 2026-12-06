// Implementation de DEMONSTRATION du ContentService : lit les donnees locales de lib/mock, sans reseau ni backend.
import { MOCK_CONTENTS, MOCK_HOME } from "@/lib/mock/contents";
import { MOCK_CLIPS } from "@/lib/mock/clips";
import { mockEvents } from "@/lib/mock/events";
import { MOCK_CATEGORIES, MOCK_SERIES, MOCK_SHOWS, MOCK_SPEAKERS } from "@/lib/mock/taxonomy";
import type { ChurchEvent, Content, ContentType, Locale, LocalizedChurchEvent, LocalizedContent, LocalizedText, Show } from "@/lib/types/content";
import type { ContentService } from "./content-service";
import { clipEpisodeHref } from "@/lib/utils/clips";
import { ytThumb } from "@/lib/utils/youtube";
import { countByType, filterContents, queryContents, sortContents } from "./query";

/** Texte dans la langue demandee ; le nyanja retombe sur l'anglais tant qu'une traduction n'est pas fournie. */
const tx = (t: LocalizedText, l: Locale) => (l === "ny" ? t.ny ?? t.en : t[l]);

// Identite visuelle : un episode prend la couleur de son emission (ou de sa serie de podcasts).
const resolve = (c: LocalizedContent, l: Locale): Content => {
  const show = MOCK_SHOWS.find((s) => s.slug === c.show);
  const series = MOCK_SERIES.find((s) => s.slug === c.series);
  return { ...c, tone: show?.tone ?? series?.tone ?? c.tone, title: tx(c.title, l), description: tx(c.description, l), showTitle: show?.title };
};
const all = (l: Locale) => sortContents(MOCK_CONTENTS.map((c) => resolve(c, l)));
const bySlugs = (l: Locale, slugs: string[]) =>
  slugs.map((s) => MOCK_CONTENTS.find((c) => c.slug === s)).filter((c): c is LocalizedContent => !!c).map((c) => resolve(c, l));

const toShow = (s: (typeof MOCK_SHOWS)[number], l: Locale): Show => ({
  slug: s.slug, title: s.title, tagline: tx(s.tagline, l), description: tx(s.description, l), tone: s.tone, schedule: s.schedule && tx(s.schedule, l),
  playlistId: s.playlistId, videos: s.videos ?? [],
  // Visuel : miniature officielle de la premiere video de l'emission (tant qu'aucune affiche n'est fournie).
  image: s.videos?.[0] ? ytThumb(s.videos[0].youtubeId) : undefined,
  category: { slug: s.category, name: (() => { const k = MOCK_CATEGORIES.find((x) => x.slug === s.category); return k ? tx(k.name, l) : s.category; })() },
  episodes: all(l).filter((c) => c.show === s.slug),
});

const toEvent = (e: LocalizedChurchEvent, l: Locale): ChurchEvent => ({ ...e, title: tx(e.title, l), summary: tx(e.summary, l), description: tx(e.description, l) });

/** Termes supplementaires pour la recherche : noms des themes et des intervenants. */
const searchExtra = (l: Locale) => (c: Content) => [
  ...c.categories.map((slug) => (() => { const k = MOCK_CATEGORIES.find((x) => x.slug === slug); return k ? tx(k.name, l) : ""; })()),
  MOCK_SPEAKERS.find((s) => s.slug === c.speaker)?.name ?? "",
  MOCK_SHOWS.find((s) => s.slug === c.show)?.title ?? "",
];

export const mockContentService: ContentService = {
  async listAll(l, type?: ContentType) {
    return type ? all(l).filter((c) => c.type === type) : all(l);
  },
  async list(l, query = {}) {
    return queryContents(all(l), query, l, searchExtra(l));
  },
  async getBySlug(l, slug) {
    const c = MOCK_CONTENTS.find((x) => x.slug === slug);
    return c ? resolve(c, l) : null;
  },
  async getRelated(l, content, limit = 4) {
    const others = all(l).filter((c) => c.id !== content.id);
    const score = (c: Content) =>
      (c.series && c.series === content.series ? 4 : 0) + (c.type === content.type ? 2 : 0) +
      c.categories.filter((x) => content.categories.includes(x)).length;
    return others.map((c) => ({ c, s: score(c) })).sort((a, b) => b.s - a.s).slice(0, limit).map((x) => x.c);
  },
  async getCategories(l) {
    return MOCK_CATEGORIES.map((c) => ({ slug: c.slug, name: tx(c.name, l) }));
  },
  async getSpeakers(l) {
    return MOCK_SPEAKERS.map((s) => ({ slug: s.slug, name: s.name, role: tx(s.role, l), isDemo: true }));
  },
  async getPodcastSeries(l) {
    return MOCK_SERIES.map((s) => ({
      slug: s.slug, title: tx(s.title, l), description: tx(s.description, l), tone: s.tone,
      episodes: all(l).filter((c) => c.series === s.slug).sort((a, b) => (a.episode ?? 0) - (b.episode ?? 0)),
    }));
  },
  async getShows(l) {
    return MOCK_SHOWS.map((s) => toShow(s, l));
  },
  async getShow(l, slug) {
    const s = MOCK_SHOWS.find((x) => x.slug === slug);
    return s ? toShow(s, l) : null;
  },
  async getHome(l) {
    return {
      hero: bySlugs(l, MOCK_HOME.heroSlugs),
      featured: bySlugs(l, [MOCK_HOME.featuredSlug])[0] ?? null,
      collections: MOCK_HOME.collections.map((c) => ({ slug: c.slug, title: tx(c.title, l), description: tx(c.description, l), items: bySlugs(l, c.slugs) })),
    };
  },
  async search(l, query) {
    const q = query.q?.trim() ?? "";
    const matched = filterContents(all(l), { q, category: query.category, language: query.language }, searchExtra(l));
    const res = queryContents(matched, { ...query, q: undefined }, l);
    return { ...res, query: q, countsByType: countByType(matched) };
  },
  async listSlugs() {
    return MOCK_CONTENTS.map((c) => ({ slug: c.slug, publishedAt: c.publishedAt }));
  },
  async listEvents(l, { kind, now = new Date() } = {}) {
    return mockEvents(now)
      .filter((e) => new Date(e.endsAt) > now && (!kind || e.kind === kind))
      .sort((a, b) => +new Date(a.startsAt) - +new Date(b.startsAt))
      .map((e) => toEvent(e, l));
  },
  async getEvent(l, slug) {
    const e = mockEvents().find((x) => x.slug === slug);
    return e ? toEvent(e, l) : null;
  },
  async listEventSlugs() {
    return mockEvents().map((e) => e.slug);
  },
  async listClips(l) {
    return MOCK_CLIPS.map((c) => {
      const show = MOCK_SHOWS.find((s) => s.slug === c.show);
      return {
        id: c.id, youtubeId: c.youtubeId, format: c.format, start: c.start, end: c.end,
        title: c.title ? tx(c.title, l) : c.officialTitle ?? show?.title ?? "Talk The Talk",
        show: show && { slug: show.slug, title: show.title, tone: show.tone },
        episodeHref: clipEpisodeHref(l, show?.slug, c.episodeYoutubeId ?? (c.format === "episode" ? c.youtubeId : undefined)),
      };
    });
  },
};

/** Termes de recherche supplementaires, exposes pour la recherche cote client. */
export const mockSearchIndex = (l: Locale) => {
  const extra = searchExtra(l);
  return Object.fromEntries(all(l).map((c) => [c.id, extra(c).join(" ")]));
};
