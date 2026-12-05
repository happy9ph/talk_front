import { describe, expect, it } from "vitest";
import { filterContents, matchesQuery, normalize, paginate, queryContents, sortContents } from "@/lib/services/query";
import type { Content } from "@/lib/types/content";

const base = { tone: 0, categories: [] as string[], language: "fr" as const, isDemo: true };
const items: Content[] = [
  { ...base, id: "1", slug: "a", type: "preaching", title: "La grâce", description: "Éphésiens 2", publishedAt: "2026-01-10", durationSeconds: 300, categories: ["grace"], speaker: "s1" },
  { ...base, id: "2", slug: "b", type: "teaching", title: "Prier", description: "Luc 11", publishedAt: "2026-03-01", durationSeconds: 100, language: "en" },
  { ...base, id: "3", slug: "c", type: "preaching", title: "Zèle", description: "Romains", publishedAt: "2025-12-01", durationSeconds: 200, categories: ["grace"] },
];

describe("recherche locale", () => {
  it("ignore la casse et les accents", () => {
    expect(normalize("Éphésiens")).toBe("ephesiens");
    expect(matchesQuery(items[0], "GRACE")).toBe(true);
    expect(matchesQuery(items[0], "ephesiens 2")).toBe(true);
    expect(matchesQuery(items[0], "luc")).toBe(false);
  });
  it("cherche aussi dans les termes supplementaires", () => {
    expect(matchesQuery(items[1], "intervenant", ["Intervenant A"])).toBe(true);
  });
});

describe("filtres, tri, pagination", () => {
  it("combine les filtres", () => {
    expect(filterContents(items, { type: "preaching" }).map((c) => c.id)).toEqual(["1", "3"]);
    expect(filterContents(items, { type: "preaching", category: "grace", speaker: "s1" }).map((c) => c.id)).toEqual(["1"]);
    expect(filterContents(items, { language: "en" }).map((c) => c.id)).toEqual(["2"]);
  });
  it("trie", () => {
    expect(sortContents(items, "recent").map((c) => c.id)).toEqual(["2", "1", "3"]);
    expect(sortContents(items, "oldest").map((c) => c.id)).toEqual(["3", "1", "2"]);
    expect(sortContents(items, "duration").map((c) => c.id)).toEqual(["2", "3", "1"]);
    expect(sortContents(items, "title").map((c) => c.id)).toEqual(["1", "2", "3"]);
  });
  it("pagine et borne la page demandee", () => {
    const p = paginate([1, 2, 3, 4, 5], 2, 2);
    expect(p.items).toEqual([3, 4]);
    expect(p.pagination).toEqual({ page: 2, pageSize: 2, total: 5, totalPages: 3 });
    expect(paginate([1, 2, 3], 99, 2).pagination.page).toBe(2);
    expect(paginate([], 1, 2).pagination.totalPages).toBe(1);
  });
  it("queryContents enchaine le tout", () => {
    const r = queryContents(items, { q: "grace", sort: "oldest", pageSize: 1 }, "fr", (c) => c.categories);
    expect(r.items[0].id).toBe("3");
    expect(r.pagination.total).toBe(2);
  });
});
