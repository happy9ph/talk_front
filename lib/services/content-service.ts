// Interface du service de contenus. Les pages ne dependent que de cette interface.
import type { Category, ChurchEvent, Clip, Content, ContentType, EventKind, Locale, NewsItem, Show } from "@/lib/types/content";

export interface ContentService {
  /** Tous les contenus d'un type, ou de tous types sauf les Bible Stories, qui restent dans leur section (choix de hap). Resolus dans la langue demandee, du plus recent au plus ancien. */
  listAll(locale: Locale, type?: ContentType): Promise<Content[]>;
  /** Formats qui ont au moins un contenu publie : les menus ne montrent que ceux-la. */
  listTypes(): Promise<ContentType[]>;
  getBySlug(locale: Locale, slug: string): Promise<Content | null>;
  getRelated(locale: Locale, content: Content, limit?: number): Promise<Content[]>;
  getCategories(locale: Locale): Promise<Category[]>;
  getShows(locale: Locale): Promise<Show[]>;
  getShow(locale: Locale, slug: string): Promise<Show | null>;
  listSlugs(): Promise<{ slug: string; publishedAt: string }[]>;
  /** Evenements pas encore termines, du plus proche au plus lointain (filtrables par type). */
  listEvents(locale: Locale, opts?: { kind?: EventKind; now?: Date }): Promise<ChurchEvent[]>;
  getEvent(locale: Locale, slug: string): Promise<ChurchEvent | null>;
  listEventSlugs(): Promise<string[]>;
  /** Annonces et exhortations en cours, les plus recentes d'abord. */
  listNews(now?: Date): Promise<NewsItem[]>;
  /** Extraits mis en avant dans le fil vertical, dans l'ordre editorial. */
  listClips(locale: Locale): Promise<Clip[]>;
}
