import { afterEach, describe, expect, it, vi } from "vitest";
import { apiSource, eventToChurchEvent, mediaToContent, videoToContent, type ApiMedia, type ApiVideo } from "@/lib/api/content-api";
import { buildContentService } from "@/lib/services/build-content-service";

const video = (over: Partial<ApiVideo> = {}): ApiVideo => ({
  id: "gtvLWngdXIg", title: "DO IT ANYWAY: THE RENEWAL OF INTELLIGENCE", description: "", thumbnail_url: "https://i.ytimg.com/vi/gtvLWngdXIg/hqdefault.jpg",
  published_at: "2026-03-02T10:00:00Z", duration_seconds: 1756, ...over,
});
const media: ApiMedia = {
  id: "0f9c2d6e-1111-2222-3333-444455556666", kind: "podcast", media_type: "audio", title: { fr: "Écouter Dieu" }, description: {}, category: "prayer",
  speaker_name: "Pasteur Test", duration_seconds: 600, published_at: "2026-05-01T08:00:00Z", file_url: "https://s3.example/a.mp3?sig=1", thumbnail_url: null,
};

/** API simulee : reponse par chemin ; un chemin absent repond 503. */
const mockApi = (routes: Record<string, unknown>) =>
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    const path = Object.keys(routes).find((p) => url.endsWith(p));
    return path ? Response.json(routes[path]) : new Response("", { status: 503 });
  }));
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("API -> contenus du site", () => {
  it("range une video dans son emission, avec un titre propre et un slug unique", () => {
    const c = videoToContent(video(), "do-it-anyway");
    expect(c).toMatchObject({ slug: "the-renewal-of-intelligence-gtvLWngdXIg", show: "do-it-anyway", publishedAt: "2026-03-02" });
    expect(c.title.fr).toBe("The Renewal of Intelligence");
  });

  it("garde le sigle VVCL et corrige le nom de l'emission", () => {
    expect(videoToContent(video({ title: "VVCL TESTIMONY" })).title.fr).toBe("VVCL Testimony");
    expect(videoToContent(video({ title: "BRIDGING THE GAPE WITH PAPA FRANCIS" })).title.fr).toBe("Bridging the Gap with Papa Francis");
  });

  it("un media audio devient un podcast ecoutable, la langue manquante reprend le francais", () => {
    const c = mediaToContent(media);
    expect(c).toMatchObject({ type: "podcast", audioUrl: media.file_url, categories: ["prayer"], speaker: "Pasteur Test" });
    expect(c.title.en).toBe("Écouter Dieu");
  });

  it("un evenement sans fin dure deux heures", () => {
    const e = eventToChurchEvent({ id: "abcdef12-0", title: "Culte", description: null, location: null, start_at: "2027-01-03T08:00:00Z", end_at: null });
    expect(e.endsAt).toBe("2027-01-03T10:00:00.000Z");
  });

  it("n'affiche que les contenus publies, sans les generiques ni rien d'invente", async () => {
    mockApi({ "/youtube-latest?max_results=50": { items: [video(), video({ id: "logo", duration_seconds: 10 })] }, "/site/medias": [media], "/events": [] });
    const service = buildContentService(apiSource);
    // Le classement par emission echoue (503) : les videos restent, l'emission connue du site aussi.
    expect((await service.listAll("fr", "video")).map((c) => [c.youtubeId, c.show])).toEqual([["gtvLWngdXIg", "do-it-anyway"]]);
    expect(await service.listAll("fr", "preaching")).toEqual([]);
    expect(await service.listTypes()).toEqual(["video", "podcast"]);
    expect(await service.listEvents("fr")).toEqual([]);
  });

  it("API en panne en ligne : l'erreur remonte, la derniere page valide est gardee", async () => {
    mockApi({});
    await expect(apiSource.contents()).rejects.toThrow("API 503");
    await expect(apiSource.events()).rejects.toThrow("API 503");
  });

  it("API en panne pendant un build : videos officielles des emissions, agenda vide", async () => {
    mockApi({});
    vi.stubEnv("NEXT_PHASE", "phase-production-build");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const items = await buildContentService(apiSource).listAll("fr");
    expect(items.map((c) => c.youtubeId)).toEqual(["gtvLWngdXIg", "xGKadgEURZo", "KMVwUG03p7w"]);
    expect(await apiSource.events()).toEqual([]);
  });
});
