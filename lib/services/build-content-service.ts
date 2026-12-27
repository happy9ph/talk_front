// Construit un ContentService a partir d'une source de contenus et d'evenements : donnees de demonstration
// (mock-content-service.ts) ou API Talk The Talk (lib/api/content-api.ts). Les emissions, themes, intervenants et
// series viennent encore de lib/mock/taxonomy : le backend ne les gere pas.
import { MOCK_HOME } from "@/lib/mock/contents";
import { MOCK_CLIPS } from "@/lib/mock/clips";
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

export type ContentSource = {
  contents(): Promise<LocalizedContent[]>;
  events(now?: Date): Promise<LocalizedChurchEvent[]>;
};

/** Contenus mis en avant sur l'accueil : la selection editoriale, sinon les plus recents de la source. */
const HERO_SIZE = MOCK_HOME.heroSlugs.length;

const resolveAll = (contents: LocalizedContent[], l: Locale) => sortContents(contents.map((c) => resolve(c, l)));
const pickSlugs = (items: Content[], slugs: string[]) => slugs.map((s) => items.find((c) => c.slug === s)).filter((c): c is Content => !!c);

const toShow = (s: (typeof MOCK_SHOWS)[number], l: Locale, items: Content[]): Show => ({
  slug: s.slug, title: s.title, tagline: tx(s.tagline, l), description: tx(s.description, l), tone: s.tone, schedule: s.schedule && tx(s.schedule, l),
  playlistId: s.playlistId, videos: s.videos ?? [],
  // Visuel : miniature officielle de la premiere video de l'emission (tant qu'aucune affiche n'est fournie).
  image: s.videos?.[0] ? ytThumb(s.videos[0].youtubeId) : undefined,
  category: { slug: s.category, name: (() => { const k = MOCK_CATEGORIES.find((x) => x.slug === s.category); return k ? tx(k.name, l) : s.category; })() },
  episodes: items.filter((c) => c.show === s.slug),
});

const toEvent = (e: LocalizedChurchEvent, l: Locale): ChurchEvent => ({ ...e, title: tx(e.title, l), summary: tx(e.summary, l), description: tx(e.description, l) });

/** Termes supplementaires pour la recherche : noms des themes et des intervenants. */
const searchExtra = (l: Locale) => (c: Content) => [
  ...c.categories.map((slug) => (() => { const k = MOCK_CATEGORIES.find((x) => x.slug === slug); return k ? tx(k.name, l) : ""; })()),
  MOCK_SPEAKERS.find((s) => s.slug === c.speaker)?.name ?? "",
  MOCK_SHOWS.find((s) => s.slug === c.show)?.title ?? "",
];

export function buildContentService(source: ContentSource): ContentService {
  const all = async (l: Locale) => resolveAll(await source.contents(), l);
  return {
    async listAll(l, type?: ContentType) {
      const items = await all(l);
      return type ? items.filter((c) => c.type === type) : items;
    },
    async list(l, query = {}) {
      return queryContents(await all(l), query, l, searchExtra(l));
    },
    async getBySlug(l, slug) {
      return (await all(l)).find((c) => c.slug === slug) ?? null;
    },
    async getRelated(l, content, limit = 4) {
      const others = (await all(l)).filter((c) => c.id !== content.id);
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
      const items = await all(l);
      return MOCK_SERIES.map((s) => ({
        slug: s.slug, title: tx(s.title, l), description: tx(s.description, l), tone: s.tone,
        episodes: items.filter((c) => c.series === s.slug).sort((a, b) => (a.episode ?? 0) - (b.episode ?? 0)),
      }));
    },
    async getShows(l) {
      const items = await all(l);
      return MOCK_SHOWS.map((s) => toShow(s, l, items));
    },
    async getShow(l, slug) {
      const s = MOCK_SHOWS.find((x) => x.slug === slug);
      return s ? toShow(s, l, await all(l)) : null;
    },
    async getHome(l) {
      const items = await all(l);
      const picked = pickSlugs(items, MOCK_HOME.heroSlugs);
      return {
        hero: picked.length === HERO_SIZE ? picked : items.slice(0, HERO_SIZE),
        featured: pickSlugs(items, [MOCK_HOME.featuredSlug])[0] ?? null,
        collections: MOCK_HOME.collections.map((c) => ({ slug: c.slug, title: tx(c.title, l), description: tx(c.description, l), items: pickSlugs(items, c.slugs) })),
      };
    },
    async search(l, query) {
      const q = query.q?.trim() ?? "";
      const matched = filterContents(await all(l), { q, category: query.category, language: query.language }, searchExtra(l));
      const res = queryContents(matched, { ...query, q: undefined }, l);
      return { ...res, query: q, countsByType: countByType(matched) };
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
}
