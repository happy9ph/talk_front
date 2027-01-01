import { describe, expect, it } from "vitest";
import { buildContentService } from "@/lib/services/build-content-service";
import type { LocalizedChurchEvent, LocalizedText } from "@/lib/types/content";
import { googleCalendarUrl, icsFile, isMultiDay, livePlatform } from "@/lib/utils/events";

const now = new Date("2027-01-10T12:00:00Z");
const t = (s: string): LocalizedText => ({ fr: s, en: `${s} (en)`, sw: s });
const event = (slug: string, startsAt: string, endsAt: string, over: Partial<LocalizedChurchEvent> = {}): LocalizedChurchEvent =>
  ({ id: slug, slug, kind: "worship", tone: 0, title: t(slug), summary: t(slug), description: t(slug), startsAt, endsAt, ...over });
const service = buildContentService({
  contents: async () => [], news: async () => [],
  events: async () => [
    event("conference", "2027-01-20T08:00:00Z", "2027-01-22T16:00:00Z", { kind: "conference" }),
    event("culte", "2027-01-17T07:00:00Z", "2027-01-17T10:00:00Z", { recurrence: "weekly" }),
    event("passe", "2027-01-03T07:00:00Z", "2027-01-03T10:00:00Z"),
  ],
});

describe("evenements", () => {
  it("listEvents ne renvoie que des evenements a venir, tries par date", async () => {
    expect((await service.listEvents("fr", { now })).map((e) => e.slug)).toEqual(["culte", "conference"]);
  });

  it("filtre par type et repli nyanja -> anglais", async () => {
    const list = await service.listEvents("ny", { kind: "conference", now });
    expect(list.map((e) => e.summary)).toEqual(["conference (en)"]);
  });

  it("export calendrier : .ics valide et lien Google Agenda", async () => {
    const e = (await service.getEvent("fr", "culte"))!;
    const ics = icsFile(e, "https://example.org/fr/events/culte");
    expect(ics).toMatch(/^BEGIN:VCALENDAR\r\n/);
    expect(ics).toContain("RRULE:FREQ=WEEKLY");
    expect(ics).toMatch(/DTSTART:\d{8}T\d{6}Z/);
    expect(googleCalendarUrl(e, "https://example.org")).toContain("calendar.google.com");
    expect(isMultiDay(e)).toBe(false);
    expect(isMultiDay((await service.getEvent("fr", "conference"))!)).toBe(true);
  });

  it("reconnait la plateforme du direct", () => {
    expect(livePlatform("https://www.tiktok.com/@viensetvoischurchlusaka")).toBe("TikTok");
    expect(livePlatform("https://www.youtube.com/@x")).toBe("YouTube");
    expect(livePlatform("not a url")).toBeNull();
  });
});
