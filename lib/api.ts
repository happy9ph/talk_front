import type { Locale } from "./i18n";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type Content = {
  id: number; slug: string; youtube_video_id: string | null; content_type: string;
  title: string; description: string; thumbnail_url: string | null;
  original_language: string; language: string; available_translations: string[];
  subtitle_languages: string[]; published_at: string | null; duration_seconds: number | null;
  bible_reference: string | null; ai_generated: boolean;
  show: { slug: string; name: string } | null;
  categories: { slug: string; name: string }[]; speakers: { slug: string; name: string }[];
};
export type Page = { items: Content[]; total: number; limit: number; offset: number };
export type Category = { slug: string; name: string };
export type Show = { slug: string; name: string; description: string; poster_url: string | null; video_count: number };

async function get<T>(path: string, params: Record<string, string | number | undefined> = {}): Promise<T | null> {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") qs.set(k, String(v));
  try {
    const res = await fetch(`${API_URL}/api/v1${path}${qs.size ? `?${qs}` : ""}`, { next: { revalidate: 60 } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null; // API indisponible : les pages affichent un etat vide propre
  }
}

export const listContents = (lang: Locale, p: Record<string, string | number | undefined> = {}) =>
  get<Page>("/contents", { lang, ...p });
export const getContent = (lang: Locale, slug: string) => get<Content>(`/contents/${encodeURIComponent(slug)}`, { lang });
export const getHero = (lang: Locale) => get<Content[]>("/hero", { lang });
export const getShows = (lang: Locale) => get<Show[]>("/shows", { lang });
export const getShow = (lang: Locale, slug: string) => get<Show>(`/shows/${encodeURIComponent(slug)}`, { lang });
export const getCategories = (lang: Locale) => get<Category[]>("/categories", { lang });

export function formatDuration(s: number | null): string {
  if (!s) return "";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0"), ss = String(sec).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
