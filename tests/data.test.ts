import { describe, expect, it } from "vitest";
import { MOCK_CONTENTS, MOCK_HOME } from "@/lib/mock/contents";
import { MOCK_CATEGORIES, MOCK_SERIES, MOCK_SPEAKERS } from "@/lib/mock/taxonomy";
import { contentService } from "@/lib/services";
import { CONTENT_TYPES, LOCALES } from "@/lib/types/content";

describe("donnees de demonstration", () => {
  it("sont toutes identifiees comme demo", () => expect(MOCK_CONTENTS.every((c) => c.isDemo)).toBe(true));
  it("ont des slugs et ids uniques", () => {
    expect(new Set(MOCK_CONTENTS.map((c) => c.slug)).size).toBe(MOCK_CONTENTS.length);
    expect(new Set(MOCK_CONTENTS.map((c) => c.id)).size).toBe(MOCK_CONTENTS.length);
  });
  it("sont traduites en fr, en, sw (le nyanja retombe sur l'anglais)", () => {
    for (const c of MOCK_CONTENTS) for (const l of LOCALES.filter((x) => x !== "ny")) {
      expect(c.title[l], `${c.slug} title ${l}`).toBeTruthy();
      expect(c.description[l], `${c.slug} description ${l}`).toBeTruthy();
    }
  });
  it("servent un texte en nyanja (traduction ou repli anglais)", async () => {
    const c = await contentService.getBySlug("ny", "walking-in-the-light");
    expect(c?.title).toBe("Walking in the Light");
    const show = await contentService.getShow("ny", "come-close-to-god");
    expect(show?.tagline).toMatch(/Mulungu/);
  });
  it("referencent des themes, intervenants et series existants", () => {
    const cats = new Set(MOCK_CATEGORIES.map((c) => c.slug));
    const spk = new Set(MOCK_SPEAKERS.map((s) => s.slug));
    const ser = new Set(MOCK_SERIES.map((s) => s.slug));
    for (const c of MOCK_CONTENTS) {
      c.categories.forEach((k) => expect(cats.has(k), `${c.slug} -> ${k}`).toBe(true));
      if (c.speaker) expect(spk.has(c.speaker)).toBe(true);
      if (c.series) expect(ser.has(c.series)).toBe(true);
    }
    for (const s of [...MOCK_HOME.heroSlugs, MOCK_HOME.featuredSlug, ...MOCK_HOME.collections.flatMap((c) => c.slugs)])
      expect(MOCK_CONTENTS.some((c) => c.slug === s), s).toBe(true);
  });
  it("couvrent chaque format", () => {
    for (const t of CONTENT_TYPES) expect(MOCK_CONTENTS.filter((c) => c.type === t).length).toBeGreaterThanOrEqual(3);
  });
  it("ne simulent pas d'audio pour les podcasts", () => {
    expect(MOCK_CONTENTS.filter((c) => c.type === "podcast").every((c) => !c.audioUrl)).toBe(true);
  });
});

describe("service de contenus (demo)", () => {
  it("resout les textes dans la langue demandee", async () => {
    const c = await contentService.getBySlug("sw", "the-prodigal-son");
    expect(c?.title).toBe("Mwana Mpotevu");
    expect(await contentService.getBySlug("fr", "inconnu")).toBeNull();
  });
  it("recherche par nom de theme localise", async () => {
    const r = await contentService.search("en", { q: "prayer" });
    expect(r.pagination.total).toBeGreaterThan(0);
    expect(r.items.every((c) => c.categories.includes("prayer") || /pray/i.test(c.title + c.description))).toBe(true);
  });
  it("liste et pagine", async () => {
    const r = await contentService.list("fr", { type: "preaching", pageSize: 4, page: 2 });
    expect(r.pagination.page).toBe(2);
    expect(r.items.every((c) => c.type === "preaching")).toBe(true);
  });
  it("propose des contenus lies sans le contenu courant", async () => {
    const c = (await contentService.getBySlug("fr", "faith-at-work"))!;
    const rel = await contentService.getRelated("fr", c, 3);
    expect(rel).toHaveLength(3);
    expect(rel.some((r) => r.id === c.id)).toBe(false);
    expect(rel[0].series).toBe("faith-everyday");
  });
});
