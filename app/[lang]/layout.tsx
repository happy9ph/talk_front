import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Barlow_Condensed, Fraunces, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import FloatingPromo from "@/components/events/FloatingPromo";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import JsonLd from "@/components/seo/JsonLd";
import Motion from "@/components/ui/Motion";
import Splash from "@/components/ui/Splash";
import { MOTION_SCRIPT, SPLASH_SCRIPT } from "@/lib/boot-scripts";
import { APP_NAME, SITE_URL, SLOGAN } from "@/lib/config";
import { LOCALES, getDict, headerDict, isLocale } from "@/lib/i18n";
import { contentService } from "@/lib/services";
import { pageMetadata, siteJsonLd } from "@/lib/seo";

// Typographie : Inter (texte et interface, concue pour l'ecran, axe optique pour les grands titres),
// Fraunces (serif editoriale a axe optique pour les titres et citations), Barlow Condensed (surtitres, badges, visuels).
const sans = Inter({ subsets: ["latin", "latin-ext"], axes: ["opsz"], variable: "--font-ui-sans", display: "swap" });
const serif = Fraunces({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], axes: ["opsz", "SOFT"], variable: "--font-ui-serif", display: "swap" });
const condensed = Barlow_Condensed({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700"], variable: "--font-ui-condensed", display: "swap" });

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
    // Verrou d'indexation (demonstration, apercus) : gere par pageMetadata, repris par chaque page.
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const t = d.events;
  // Carte flottante : les prochains rendez-vous (le composant choisit cote client le premier pas encore termine).
  const promo = (await contentService.listEvents(lang)).slice(0, 4).map((e) => ({
    slug: e.slug, title: e.title, kind: t.kinds[e.kind], startsAt: e.startsAt, endsAt: e.endsAt, tone: e.tone, isDemo: e.isDemo,
    place: e.venue ? (e.liveUrl ? t.onsiteOnline : e.venue.name) : t.online,
  }));
  return (
    <html lang={lang} suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${condensed.variable}`}>
      <body>
        <JsonLd data={siteJsonLd(lang, d.meta.description)} />
        <script dangerouslySetInnerHTML={{ __html: SPLASH_SCRIPT + MOTION_SCRIPT }} />
        <Splash />
        <Motion />
        <a className="skip" href="#main">{d.a11y.skip}</a>
        <Header lang={lang} dict={headerDict(d)} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer lang={lang} dict={d} />
        <FloatingPromo lang={lang} items={promo} labels={{ label: t.floatingLabel, dismiss: t.dismiss, today: t.today, tomorrow: t.tomorrow, inDays: t.inDays, live: t.live, demo: d.detail.demoBadge }} />
        {/* Mesure d'audience Vercel : sans cookie ni donnee personnelle stockee, active seulement une fois deployee sur Vercel. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
