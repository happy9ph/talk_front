// Interface du service de contenus. Les pages ne dependent que de cette interface.
import type { Category, ChurchEvent, Clip, Content, ContentType, EventKind, Locale, Show } from "@/lib/types/content";

export interface ContentService {
  /** Tous les contenus d'un type (ou de tous types), resolus dans la langue demandee, du plus recent au plus ancien. */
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
  /** Extraits mis en avant dans le fil vertical, dans l'ordre editorial. */
  listClips(locale: Locale): Promise<Clip[]>;
}
