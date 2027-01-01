import { afterEach, describe, expect, it, vi } from "vitest";
import { apiSource, eventToChurchEvent, mediaToContent, resolveFile, videoToContent, type ApiFeedItem, type ApiMedia, type ApiVideo } from "@/lib/api/content-api";
import { buildContentService } from "@/lib/services/build-content-service";

// Lu au chargement de lib/config.
vi.hoisted(() => { process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.test"; });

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
    expect(c).toMatchObject({ type: "podcast", audioUrl: `/api/media/media/${media.id}/file`, categories: ["prayer"], speaker: "Pasteur Test" });
    expect(c.title.en).toBe("Écouter Dieu");
  });

  it("un evenement sans fin dure deux heures", () => {
    const e = eventToChurchEvent({ id: "abcdef12-0", title: "Culte", description: null, location: null, start_at: "2027-01-03T08:00:00Z", end_at: null });
    expect(e.endsAt).toBe("2027-01-03T10:00:00.000Z");
  });

  it("n'affiche que les contenus publies, sans les generiques ni rien d'invente", async () => {
    mockApi({ "/youtube-latest?max_results=50": { items: [video(), video({ id: "logo", duration_seconds: 10 })] }, "/site/medias": [media], "/site/feed": [], "/site/stories": [], "/events": [] });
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

const feedItem = (over: Partial<ApiFeedItem>): ApiFeedItem => ({
  id: "post_1", kind: "event_promo", title: "Annonce", description: null, author_name: null, video_url: null, youtube_id: null, tiktok_id: null,
  facebook_url: null, thumbnail_url: null, duration_seconds: null, aspect_ratio: null, event_id: null, published_at: "2027-01-01T08:00:00Z", expires_at: null, ...over,
});

describe("publications de l'app", () => {
  const exhortation = feedItem({ id: "post_2", kind: "pastor_status", author_name: "Pasteur Test", video_url: "https://s3.example/v.mp4", published_at: "2027-01-01T09:00:00Z", expires_at: "2027-01-02T09:00:00Z" });

  it("une exhortation disparait a l'heure dite, l'annonce reste, sans doublon dans le catalogue", async () => {
    mockApi({
      "/youtube-latest?max_results=50": { items: [video(), video({ id: "abcdefghijk" })] }, "/site/medias": [], "/site/stories": [], "/events": [],
      "/site/feed": [feedItem({ youtube_id: "abcdefghijk" }), exhortation, feedItem({ id: "yt_lmnopqrstuv", kind: "child_story", title: "Noah", youtube_id: "lmnopqrstuv", author_name: "Autre chaine" })],
    });
    const service = buildContentService(apiSource);
    expect((await service.listNews(new Date("2027-01-02T08:00:00Z"))).map((n) => [n.id, n.kind])).toEqual([["post_2", "exhortation"], ["post_1", "announcement"]]);
    expect((await service.listNews(new Date("2027-01-02T10:00:00Z"))).map((n) => n.id)).toEqual(["post_1"]);
    expect((await service.listAll("fr", "video")).map((c) => c.youtubeId)).toEqual(["gtvLWngdXIg"]);
    expect(await service.listAll("fr", "bible-story")).toMatchObject([{ slug: "noah-lmnopqrstuv", channelName: "Autre chaine" }]);
    // Les Bible Stories restent dans leur section.
    expect((await service.listAll("fr")).map((c) => c.type)).toEqual(["video"]);
    expect(await service.getRelated("fr", (await service.listAll("fr"))[0])).toEqual([]);
  });

  it("une API sans ces routes n'empeche pas le site de s'afficher", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => (url.includes("/site/") && !url.endsWith("medias") ? new Response("", { status: 404 }) : Response.json(url.includes("youtube") ? { items: [video()] } : []))));
    expect(await apiSource.contents()).toHaveLength(1);
    expect(await apiSource.news()).toEqual([]);
  });

  it("redemande un lien de fichier perime, refuse une exhortation terminee", async () => {
    const signed = (date: string) => `https://s3.example/v.mp4?X-Amz-Date=${date}&X-Amz-Expires=21600`;
    vi.useFakeTimers({ now: new Date("2027-01-01T20:00:00Z") });
    const replies = [signed("20270101T090000Z"), signed("20270101T200000Z")];
    vi.stubGlobal("fetch", vi.fn(async (_: string, init: RequestInit) => Response.json([{ ...exhortation, video_url: replies[init.cache === "no-store" ? 1 : 0] }])));
    expect(await resolveFile("feed", "post_2", "video")).toBe(replies[1]);
    vi.setSystemTime(new Date("2027-01-02T09:00:01Z"));
    expect(await resolveFile("feed", "post_2", "video")).toBeNull();
    expect(await resolveFile("feed", "post_2", "constructor")).toBeNull();
    expect(await resolveFile("toString", "post_2", "video")).toBeNull();
    vi.useRealTimers();
  });
});
