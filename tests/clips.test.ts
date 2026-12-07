import { describe, expect, it } from "vitest";
import { buildClipFeed } from "@/lib/services/clips";
import { mockContentService } from "@/lib/services/mock-content-service";
import { clipEpisodeHref, shortsPlaylistId, tidyClipTitle } from "@/lib/utils/clips";
import type { Show } from "@/lib/types/content";

const show = (slug: string, tone = 1): Show => ({ slug, title: slug.toUpperCase(), tagline: "", description: "", tone, category: { slug: "c", name: "c" }, episodes: [], videos: [] });

describe("fil d'extraits", () => {
  it("met les Shorts en tete, puis les extraits choisis, puis les emissions en alternance, sans doublon", () => {
    const feed = buildClipFeed({
      shorts: [{ youtubeId: "short1", title: "S1" }],
      curated: [{ id: "cur", youtubeId: "a1", format: "episode", title: "A1 choisi", show: { slug: "a", title: "A", tone: 1 }, episodeHref: "/fr/shows/a?v=a1" }],
      shows: [
        { show: show("a"), videos: [{ youtubeId: "a1", title: "A1" }, { youtubeId: "a2", title: "A2" }] },
        { show: show("b", 3), videos: [{ youtubeId: "b1", title: "B1" }] },
      ],
    }, "fr");
    expect(feed.map((c) => c.youtubeId)).toEqual(["short1", "a1", "b1", "a2"]);
    expect(feed[0].format).toBe("short");
    expect(feed[0].episodeHref).toBeUndefined();
    expect(feed[1].title).toBe("A1 choisi");
    expect(feed[2]).toMatchObject({ show: { slug: "b", tone: 3 }, episodeHref: "/fr/shows/b?v=b1" });
  });

  it("n'utilise que des videos officielles des emissions", async () => {
    const [clips, shows] = await Promise.all([mockContentService.listClips("fr"), mockContentService.getShows("fr")]);
    const official = new Set(shows.flatMap((s) => s.videos.map((v) => v.youtubeId)));
    expect(clips.length).toBeGreaterThan(0);
    for (const c of clips) {
      expect(official.has(c.youtubeId)).toBe(true);
      expect(c.episodeHref).toMatch(/^\/fr\/shows\/[a-z-]+\?v=/);
    }
  });

  it("calcule la playlist des Shorts et le lien vers l'episode", () => {
    expect(shortsPlaylistId("UCabcdefghijklmnopqrstuv")).toBe("UUSHabcdefghijklmnopqrstuv");
    expect(shortsPlaylistId("pas-un-id")).toBeNull();
    expect(shortsPlaylistId(undefined)).toBeNull();
    expect(clipEpisodeHref("en", "do-it-anyway", "gtvLWngdXIg")).toBe("/en/shows/do-it-anyway?v=gtvLWngdXIg");
    expect(clipEpisodeHref("en", undefined, "x")).toBeUndefined();
  });
});

describe("titres d'extraits", () => {
  it("remet en casse de titre les titres en majuscules et retire les prefixes redondants", () => {
    expect(tidyClipTitle("DO IT ANYWAY WITH BROTHER NODIER", "Do It Anyway")).toBe("Do It Anyway with Brother Nodier");
    expect(tidyClipTitle("DO IT ANYWAY : COURAGE, WITH BROTHER RODRIGUE", "Do It Anyway")).toBe("Courage, with Brother Rodrigue");
    expect(tidyClipTitle("NEW EPISODE, DO IT ANYWAY WITH BROTHER RODRIGUE", "Do It Anyway")).toBe("Do It Anyway with Brother Rodrigue");
    expect(tidyClipTitle("Do It Anyway: The Renewal of Intelligence with Bro Rodrigue", "Do It Anyway")).toBe("The Renewal of Intelligence with Bro Rodrigue");
    expect(tidyClipTitle("Come Close to God with Sister Abigael", "Come Close to God")).toBe("Come Close to God with Sister Abigael");
  });
});
