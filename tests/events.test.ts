import { describe, expect, it } from "vitest";
import { mockEvents } from "@/lib/mock/events";
import { contentService } from "@/lib/services";
import { daysUntil, googleCalendarUrl, icsFile, isMultiDay, livePlatform } from "@/lib/utils/events";

describe("evenements", () => {
  it("tous les evenements de demonstration sont marques isDemo et ont un slug unique", () => {
    const all = mockEvents();
    expect(all.every((e) => e.isDemo)).toBe(true);
    expect(new Set(all.map((e) => e.slug)).size).toBe(all.length);
  });

  it("listEvents ne renvoie que des evenements a venir, tries par date", async () => {
    const now = new Date();
    const list = await contentService.listEvents("fr", { now });
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((e) => new Date(e.endsAt) > now)).toBe(true);
    const starts = list.map((e) => +new Date(e.startsAt));
    expect([...starts].sort((a, b) => a - b)).toEqual(starts);
  });

  it("les rendez-vous hebdomadaires tombent dans les 7 prochains jours", () => {
    const now = new Date();
    for (const e of mockEvents(now).filter((x) => x.recurrence === "weekly")) {
      expect(new Date(e.endsAt) > now).toBe(true);
      expect(daysUntil(e.startsAt, now)).toBeLessThanOrEqual(7);
    }
  });

  it("filtre par type et repli nyanja -> anglais", async () => {
    const prayer = await contentService.listEvents("ny", { kind: "prayer" });
    expect(prayer.length).toBeGreaterThan(0);
    expect(prayer.every((e) => e.kind === "prayer")).toBe(true);
    const en = await contentService.getEvent("en", prayer[0].slug);
    expect(prayer[0].summary).toBe(en?.summary);
  });

  it("export calendrier : .ics valide et lien Google Agenda", async () => {
    const e = (await contentService.getEvent("fr", "culte-du-dimanche"))!;
    const ics = icsFile(e, "https://example.org/fr/events/culte-du-dimanche");
    expect(ics).toMatch(/^BEGIN:VCALENDAR\r\n/);
    expect(ics).toContain("RRULE:FREQ=WEEKLY");
    expect(ics).toMatch(/DTSTART:\d{8}T\d{6}Z/);
    expect(googleCalendarUrl(e, "https://example.org")).toContain("calendar.google.com");
    const conf = (await contentService.getEvent("fr", "conference-do-what-you-say"))!;
    expect(isMultiDay(conf)).toBe(true);
    expect(isMultiDay(e)).toBe(false);
  });

  it("le direct des cultes pointe vers le TikTok de l'eglise, a Lusaka", async () => {
    const e = (await contentService.getEvent("fr", "culte-du-dimanche"))!;
    expect(e.liveUrl).toBe("https://www.tiktok.com/@viensetvoischurchlusaka");
    expect(livePlatform(e.liveUrl!)).toBe("TikTok");
    expect(e.venue?.city).toBe("Lusaka");
    expect(livePlatform("https://www.youtube.com/@x")).toBe("YouTube");
    expect(livePlatform("not a url")).toBeNull();
  });
});
