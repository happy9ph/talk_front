import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Roboto_Condensed } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import "../theme-dark.css";
import FloatingPromo from "@/components/events/FloatingPromo";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import JsonLd from "@/components/seo/JsonLd";
import Motion from "@/components/ui/Motion";
import Splash from "@/components/ui/Splash";
import { MOTION_SCRIPT, SPLASH_SCRIPT, THEME_SCRIPT } from "@/lib/boot-scripts";
import { APP_NAME, SITE_URL, SLOGAN } from "@/lib/config";
import { LOCALES, getDict, headerDict, isLocale } from "@/lib/i18n";
import { contentService } from "@/lib/services";
import { pageMetadata, siteJsonLd } from "@/lib/seo";
import type { ContentType } from "@/lib/types/content";

// Typographie : 3 polices au maximum, comme WhatsApp et Facebook.
// 1. Texte et titres : la police systeme de chaque appareil (SF Pro sur iPhone/Mac, Segoe UI sur Windows, Roboto sur Android),
//    rien a telecharger (voir --font-sans dans globals.css).
// 2. Surtitres, badges, affiches d'emission : Roboto Condensed, seule police telechargee.
// 3. Citations et accents editoriaux : Georgia, serif systeme (voir --font-serif).
const condensed = Roboto_Condensed({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700"], variable: "--font-ui-condensed", display: "swap" });

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#101826", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDict(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${APP_NAME} — ${SLOGAN}`, template: `%s · ${APP_NAME}` },
    applicationName: APP_NAME,
    ...pageMetadata(lang, "", undefined, d.meta.description),
    // Verrou d'indexation : gere par pageMetadata, repris par chaque page.
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const t = d.events;
  // Carte flottante : les prochains rendez-vous (le composant choisit cote client le premier pas encore termine).
  const [events, types] = await Promise.all([contentService.listEvents(lang).catch(() => []), contentService.listTypes().catch((): ContentType[] => ["video"])]);
  const promo = events.slice(0, 4).map((e) => ({
    slug: e.slug, title: e.title, kind: t.kinds[e.kind], startsAt: e.startsAt, endsAt: e.endsAt, tone: e.tone,
    place: e.venue ? (e.liveUrl ? t.onsiteOnline : e.venue.name) : t.online,
  }));
  return (
    <html lang={lang} suppressHydrationWarning className={condensed.variable}>
      <body>
        <JsonLd data={siteJsonLd(lang, d.meta.description)} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + SPLASH_SCRIPT + MOTION_SCRIPT }} />
        <Splash />
        <Motion />
        <a className="skip" href="#main">{d.a11y.skip}</a>
        <Header lang={lang} types={types} dict={headerDict(d)} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer lang={lang} types={types} dict={d} />
        <FloatingPromo lang={lang} items={promo} labels={{ label: t.floatingLabel, dismiss: t.dismiss, today: t.today, tomorrow: t.tomorrow, inDays: t.inDays, live: t.live }} />
        {/* Mesure d'audience Vercel : sans cookie ni donnee personnelle stockee, active seulement une fois deployee sur Vercel. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
