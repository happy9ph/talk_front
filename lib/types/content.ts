// Contrats de donnees frontend. Ces types decrivent ce que l'interface consomme, independamment de la source
// (donnees de demonstration aujourd'hui, API FastAPI demain). Voir docs/API_CONTRACTS.md.

export const LOCALES = ["fr", "en", "sw", "ny"] as const;
export type Locale = (typeof LOCALES)[number];

/** Texte disponible dans les trois langues du site. */
/** Textes de contenu : fr, en, sw obligatoires ; ny (nyanja) facultatif, repli sur l'anglais. */
export type LocalizedText = Record<Exclude<Locale, "ny">, string> & { ny?: string };

export const CONTENT_TYPES = ["video", "preaching", "teaching", "podcast", "bible-story"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

/** Contenu tel que la source le fournit (non resolu dans une langue). */
export type LocalizedContent = {
  id: string;
  slug: string;
  type: ContentType;
  title: LocalizedText;
  description: LocalizedText;
  /** Image distante (miniature officielle). Absente : l'interface dessine une vignette graphique. */
  thumbnail?: string;
  /** Variante graphique de la vignette de remplacement (0-5). */
  tone: number;
  categories: string[];
  /** Langue originale de la prise de parole ou de l'enregistrement. */
  language: Locale;
  subtitles?: Locale[];
  durationSeconds?: number;
  publishedAt: string;
  speaker?: string;
  youtubeId?: string;
  audioUrl?: string;
  series?: string;
  episode?: number;
  /** Emission Talk The Talk a laquelle appartient le contenu. */
  show?: string;
  bibleReference?: string;
  aiGenerated?: boolean;
  featured?: boolean;
  /** true pour toute donnee fictive : l'interface l'affiche clairement. */
  isDemo: boolean;
};

/** Contenu resolu dans la langue d'affichage : c'est ce que recoivent les composants. */
export type Content = Omit<LocalizedContent, "title" | "description"> & { title: string; description: string; showTitle?: string };

export type Category = { slug: string; name: string };
export type Speaker = { slug: string; name: string; role: string; isDemo: boolean };
/** Emission. `schedule` (horaire de diffusion) et `image`/`logo` restent vides tant que l'equipe ne les a pas fournis. */
export type Show = {
  slug: string; title: string; tagline: string; description: string; tone: number; category: Category;
  schedule?: string; image?: string; logo?: string; episodes: Content[];
  /** Playlist YouTube officielle de l'emission et ses videos (titres officiels). */
  playlistId?: string; videos: OfficialVideo[];
};
export type OfficialVideo = { youtubeId: string; title: string };
export type PodcastSeries = { slug: string; title: string; description: string; tone: number; episodes: Content[] };
export type Collection = { slug: string; title: string; description: string; items: Content[] };

export const SORTS = ["recent", "oldest", "title", "duration"] as const;
export type SortKey = (typeof SORTS)[number];

export type ContentQuery = {
  q?: string;
  type?: ContentType;
  category?: string;
  language?: Locale;
  speaker?: string;
  series?: string;
  show?: string;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
};

export type Pagination = { page: number; pageSize: number; total: number; totalPages: number };
export type Paginated<T> = { items: T[]; pagination: Pagination };
export type SearchResult = Paginated<Content> & { query: string; countsByType: Partial<Record<ContentType, number>> };
