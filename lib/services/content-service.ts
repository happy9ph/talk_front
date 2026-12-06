// Interface du service de contenus. Les pages ne dependent que de cette interface :
// remplacer l'implementation de demonstration par un client API ne demande aucune reecriture des pages.
import type {
  Category, ChurchEvent, Clip, Collection, Content, EventKind, ContentQuery, ContentType, Locale, Paginated, PodcastSeries, SearchResult, Show, Speaker,
} from "@/lib/types/content";

export type HomeData = { hero: Content[]; featured: Content | null; collections: Collection[] };

export interface ContentService {
  /** Tous les contenus d'un type (ou de tous types), resolus dans la langue demandee, du plus recent au plus ancien. */
  listAll(locale: Locale, type?: ContentType): Promise<Content[]>;
  list(locale: Locale, query?: ContentQuery): Promise<Paginated<Content>>;
  getBySlug(locale: Locale, slug: string): Promise<Content | null>;
  getRelated(locale: Locale, content: Content, limit?: number): Promise<Content[]>;
  getCategories(locale: Locale): Promise<Category[]>;
  getSpeakers(locale: Locale): Promise<Speaker[]>;
  getPodcastSeries(locale: Locale): Promise<PodcastSeries[]>;
  getShows(locale: Locale): Promise<Show[]>;
  getShow(locale: Locale, slug: string): Promise<Show | null>;
  getHome(locale: Locale): Promise<HomeData>;
  search(locale: Locale, query: ContentQuery): Promise<SearchResult>;
  listSlugs(): Promise<{ slug: string; publishedAt: string }[]>;
  /** Evenements pas encore termines, du plus proche au plus lointain (filtrables par type). */
  listEvents(locale: Locale, opts?: { kind?: EventKind; now?: Date }): Promise<ChurchEvent[]>;
  getEvent(locale: Locale, slug: string): Promise<ChurchEvent | null>;
  listEventSlugs(): Promise<string[]>;
  /** Extraits mis en avant dans le fil vertical, dans l'ordre editorial. */
  listClips(locale: Locale): Promise<Clip[]>;
}
