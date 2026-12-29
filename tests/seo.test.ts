import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { ogImage, pageMetadata, siteJsonLd } from "@/lib/seo";

describe("referencement et partage", () => {
  it("chaque page a une image d'apercu 1200x630 avec son titre et son surtitre", () => {
    const m = pageMetadata("fr", "/shows/x", "Come Close to God", "desc", { kicker: "Émissions" });
    const img = (m.openGraph as { images: { url: string; width: number }[] }).images[0];
    expect(img.url).toBe("/fr/og?t=Come+Close+to+God&k=%C3%89missions");
    expect(img.width).toBe(1200);
    expect((m.twitter as { card: string }).card).toBe("summary_large_image");
  });

  it("une image fournie par la page (miniature video) remplace l'image generee", () => {
    const m = pageMetadata("en", "/videos/x", "T", "d", { openGraph: { images: ["https://i.ytimg.com/vi/a/hqdefault.jpg"] } });
    expect((m.openGraph as { images: string[] }).images).toEqual(["https://i.ytimg.com/vi/a/hqdefault.jpg"]);
  });

  it("le surtitre et le titre de l'image sont bornes", () => {
    expect(new URL(ogImage("sw", "x".repeat(300), "k".repeat(90)).url, "http://a").searchParams.get("t")).toHaveLength(110);
  });

  it("hreflang couvre les 4 langues et x-default", () => {
    const langs = pageMetadata("ny", "/events", "E", "d").alternates?.languages as Record<string, string>;
    expect(Object.keys(langs).sort()).toEqual(["en", "fr", "ny", "sw", "x-default"]);
  });

  it("donnees structurees : organisation, eglise fondatrice et recherche du site", () => {
    const g = siteJsonLd("fr", "d")["@graph"];
    expect(g.map((n) => n["@type"])).toEqual(["Organization", "WebSite"]);
    expect(JSON.stringify(g)).toContain("Viens et Vois Church");
    expect(JSON.stringify(g)).toContain("/fr/search?q={search_term_string}");
  });

  it("le sitemap annonce les vraies videos et pas les rubriques vides", async () => {
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls.some((u) => u.includes("gtvLWngdXIg"))).toBe(true);
    expect(urls.some((u) => u.endsWith("/fr/preachings"))).toBe(false);
    expect(urls.some((u) => /\/events\/.+/.test(u))).toBe(false);
    expect(urls.some((u) => u.endsWith("/fr/shows/come-close-to-god"))).toBe(true);
  });
});
