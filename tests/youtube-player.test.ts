import { describe, expect, it } from "vitest";
import { ytEmbedUrl, ytWatchUrl } from "@/lib/utils/youtube";

describe("lecture sur le site", () => {
  it("le lecteur joue dans la page, y compris sur iPhone", () => {
    const u = new URL(ytEmbedUrl("KMVwUG03p7w", { playlistId: "PLPL-7jXiqStw", origin: "https://exemple.org" }));
    expect(u.origin + u.pathname).toBe("https://www.youtube-nocookie.com/embed/KMVwUG03p7w");
    expect(Object.fromEntries(u.searchParams)).toMatchObject({ playsinline: "1", autoplay: "1", list: "PLPL-7jXiqStw", origin: "https://exemple.org" });
  });
  it("le lien vers YouTube vise la video", () => {
    expect(ytWatchUrl("KMVwUG03p7w")).toBe("https://www.youtube.com/watch?v=KMVwUG03p7w");
  });
});
