// Fonctions pures de recherche, filtrage, tri et pagination sur une liste de contenus resolus.
// Utilisees par le service de demonstration et par les catalogues cote client. Sans dependance au reseau.
import type { Content, ContentQuery, ContentType, Paginated, SortKey } from "@/lib/types/content";

export const DEFAULT_PAGE_SIZE = 12;

/** Normalise pour une recherche insensible a la casse et aux accents. */
export const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

export function matchesQuery(c: Content, q: string, extra: string[] = []): boolean {
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const haystack = normalize([c.title, c.description, c.bibleReference ?? "", ...extra].join(" "));
  return terms.every((term) => haystack.includes(term));
}

export function filterContents(items: Content[], q: ContentQuery, searchExtra?: (c: Content) => string[]): Content[] {
  return items.filter((c) =>
    (!q.type || c.type === q.type) &&
    (!q.category || c.categories.includes(q.category)) &&
    (!q.language || c.language === q.language) &&
    (!q.speaker || c.speaker === q.speaker) &&
    (!q.series || c.series === q.series) &&
    (!q.show || c.show === q.show) &&
    (!q.q || matchesQuery(c, q.q, searchExtra?.(c))),
  );
}

export function sortContents(items: Content[], sort: SortKey = "recent", locale = "fr"): Content[] {
  const out = [...items];
  switch (sort) {
    case "oldest": return out.sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
    case "title": return out.sort((a, b) => a.title.localeCompare(b.title, locale));
    case "duration": return out.sort((a, b) => (a.durationSeconds ?? 0) - (b.durationSeconds ?? 0));
    // Les demonstrations portent des dates fictives : elles passent apres les contenus reels.
    default: return out.sort((a, b) => Number(a.isDemo) - Number(b.isDemo) || b.publishedAt.localeCompare(a.publishedAt));
  }
}

export function paginate<T>(items: T[], page = 1, pageSize = DEFAULT_PAGE_SIZE): Paginated<T> {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  return { items: items.slice((current - 1) * pageSize, current * pageSize), pagination: { page: current, pageSize, total, totalPages } };
}

export function queryContents(items: Content[], q: ContentQuery, locale = "fr", searchExtra?: (c: Content) => string[]): Paginated<Content> {
  return paginate(sortContents(filterContents(items, q, searchExtra), q.sort, locale), q.page, q.pageSize ?? DEFAULT_PAGE_SIZE);
}

export function countByType(items: Content[]): Partial<Record<ContentType, number>> {
  const counts: Partial<Record<ContentType, number>> = {};
  for (const c of items) counts[c.type] = (counts[c.type] ?? 0) + 1;
  return counts;
}
