import { SITE_URL } from "@/lib/config";
import { isLocale } from "@/lib/i18n";
import { contentService } from "@/lib/services";
import { icsFile } from "@/lib/utils/events";

// Fichier .ics d'un evenement (Apple Calendrier, Outlook, Thunderbird...).
export async function GET(_req: Request, { params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return new Response("Not found", { status: 404 });
  const e = await contentService.getEvent(lang, slug);
  if (!e) return new Response("Not found", { status: 404 });
  return new Response(icsFile(e, `${SITE_URL}/${lang}/events/${e.slug}`), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="${e.slug}.ics"`,
      "Cache-Control": "public, max-age=3600",
    },
  });
}
