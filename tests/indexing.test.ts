import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import { pageMetadata } from "@/lib/seo";

describe("verrou d'indexation", () => {
  it("chaque page est en noindex, meme si elle tente de le lever", () => {
    expect(pageMetadata("fr", "/videos", "Videos", "x").robots).toEqual({ index: false, follow: true });
    expect(pageMetadata("en", "", undefined, "x", { robots: { index: true, follow: true } }).robots).toEqual({ index: false, follow: true });
  });

  it("robots.txt n'annonce pas de sitemap", () => {
    expect(robots().sitemap).toBeUndefined();
  });
});
