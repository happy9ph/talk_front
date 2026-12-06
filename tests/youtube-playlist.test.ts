import { afterEach, describe, expect, it, vi } from "vitest";
import { getPlaylistVideos, parsePlaylistFeed } from "@/lib/services/youtube-playlist";

const FEED = `<?xml version="1.0"?><feed xmlns:yt="http://www.youtube.com/xml/schemas/2015">
<title>Playlist</title>
<entry><id>yt:video:AAAAAAAAAAA</id><yt:videoId>AAAAAAAAAAA</yt:videoId><title>Faith &amp; Hope &#39;live&#39;</title><published>2026-11-30T10:00:00+00:00</published></entry>
<entry><yt:videoId>BBBBBBBBBBB</yt:videoId><title>Second</title><published>2026-11-01T10:00:00+00:00</published></entry>
<entry><yt:videoId>bad id!</yt:videoId><title>Ignored</title></entry>
</feed>`;

describe("youtube playlist", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

  it("parse le flux Atom d'une playlist", () => {
    expect(parsePlaylistFeed(FEED)).toEqual([
      { youtubeId: "AAAAAAAAAAA", title: "Faith & Hope 'live'", publishedAt: "2026-11-30" },
      { youtubeId: "BBBBBBBBBBB", title: "Second", publishedAt: "2026-11-01" },
    ]);
  });

  it("garde les titres officiels et les videos enregistrees absentes du flux", async () => {
    vi.stubEnv("YOUTUBE_API_KEY", "");
    vi.stubGlobal("fetch", vi.fn(async () => new Response(FEED)));
    const out = await getPlaylistVideos("PLtest123", [{ youtubeId: "BBBBBBBBBBB", title: "Official" }, { youtubeId: "CCCCCCCCCCC", title: "Kept" }]);
    expect(out.map((v) => v.title)).toEqual(["Faith & Hope 'live'", "Official", "Kept"]);
  });

  it("retombe sur les videos enregistrees si le flux echoue", async () => {
    vi.stubEnv("YOUTUBE_API_KEY", "");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("offline"); }));
    const fallback = [{ youtubeId: "CCCCCCCCCCC", title: "Kept" }];
    expect(await getPlaylistVideos("PLtest123", fallback)).toBe(fallback);
    expect(await getPlaylistVideos(undefined, fallback)).toBe(fallback);
  });
});
