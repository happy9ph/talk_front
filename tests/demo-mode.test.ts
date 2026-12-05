import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { pageMetadata } from "@/lib/seo";
import { DATA_SOURCE, contentService } from "@/lib/services";

describe("mode demonstration (mock)", () => {
  it("la source de donnees est bien le mock", () => {
    expect(DATA_SOURCE).toBe("mock");
  });

  it("chaque page est en noindex, meme si elle tente de le lever", () => {
    expect(pageMetadata("fr", "/videos", "Videos", "x").robots).toEqual({ index: false, follow: true });
    expect(pageMetadata("en", "", undefined, "x", { robots: { index: true, follow: true } }).robots).toEqual({ index: false, follow: true });
  });

  it("robots.txt n'annonce pas de sitemap", () => {
    expect(robots().sitemap).toBeUndefined();
  });

  it("tous les contenus fictifs sont marques isDemo", async () => {
    const all = await contentService.listAll("fr");
    expect(all.length).toBeGreaterThan(0);
    expect(all.every((c) => c.isDemo)).toBe(true);
  });
});
