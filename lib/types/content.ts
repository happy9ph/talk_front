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
  /** Nom libre de l'intervenant, quand il n'a pas de fiche (contenus de l'API). */
  speakerName?: string;
  youtubeId?: string;
  audioUrl?: string;
  /** Fichier video heberge par l'API (hors YouTube). Lien signe, a duree limitee. */
  videoUrl?: string;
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
export type OfficialVideo = { youtubeId: string; title: string; publishedAt?: string };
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

/* ---------- Evenements (cultes, prieres, conferences, enregistrements en public) ---------- */
export const EVENT_KINDS = ["worship", "prayer", "conference", "youth", "live"] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

/** Lieu d'un evenement. Adresse et ville restent vides (null) tant que l'equipe ne les a pas communiquees. */
export type EventVenue = { name: string; address: string | null; city: string | null };

/** Evenement tel que la source le fournit (non resolu dans une langue). Dates ISO 8601 avec decalage horaire. */
export type LocalizedChurchEvent = {
  id: string;
  slug: string;
  kind: EventKind;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  startsAt: string;
  endsAt: string;
  /** Rendez-vous hebdomadaire : startsAt/endsAt designent alors la prochaine occurrence. */
  recurrence?: "weekly";
  /** Absent : evenement uniquement en ligne. */
  venue?: EventVenue;
  /** Lien de diffusion en direct (YouTube, Facebook...). */
  liveUrl?: string;
  /** Lien d'inscription externe, s'il y en a un. */
  registerUrl?: string;
  /** Affiche distante. Absente : l'interface compose une affiche typographique. */
  image?: string;
  /** Variante graphique de l'affiche de remplacement (0-5). */
  tone: number;
  featured?: boolean;
  isDemo: boolean;
};

/** Evenement resolu dans la langue d'affichage. */
export type ChurchEvent = Omit<LocalizedChurchEvent, "title" | "summary" | "description"> & { title: string; summary: string; description: string };

/* ---------- Extraits verticaux (fil facon "shorts") ---------- */
/** "short" : video verticale 9:16 (YouTube Shorts). "episode" : video horizontale 16:9, affichee centree sur fond flou. */
export type ClipFormat = "short" | "episode";

/** Extrait tel que la source le fournit. Les bornes start/end (secondes) permettent de decouper un extrait dans un episode. */
export type LocalizedClip = {
  id: string;
  youtubeId: string;
  format: ClipFormat;
  /** Titre propre a l'extrait. Absent : titre officiel de la video. */
  title?: LocalizedText;
  /** Titre officiel (YouTube) de la video, utilise si `title` est absent. */
  officialTitle?: string;
  start?: number;
  end?: number;
  /** Emission de l'extrait (lien "Voir l'episode complet"). */
  show?: string;
  /** Episode complet d'ou vient l'extrait. Absent : la video elle-meme. */
  episodeYoutubeId?: string;
};

/** Extrait resolu pour l'affichage. */
export type Clip = {
  id: string; youtubeId: string; format: ClipFormat; title: string; start?: number; end?: number;
  show?: { slug: string; title: string; tone: number };
  /** Lien vers l'episode complet sur le site (page de l'emission, video choisie). Absent : pas d'episode connu. */
  episodeHref?: string;
  /** Date de mise en ligne (flux YouTube), pour le badge "Nouveau". */
  publishedAt?: string;
};
