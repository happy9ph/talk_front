import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Condensed, IBM_Plex_Serif } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import { APP_NAME, SITE_URL } from "@/lib/config";
import { LOCALES, getDict, headerDict, isLocale } from "@/lib/i18n";
import { DATA_SOURCE } from "@/lib/services";
import { pageMetadata } from "@/lib/seo";

// Une seule superfamille (IBM Plex) : sans pour l'interface, serif pour les titres editoriaux, condensed pour les surtitres et visuels.
const sans = IBM_Plex_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--font-plex-sans", display: "swap" });
const serif = IBM_Plex_Serif({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-plex-serif", display: "swap" });
const condensed = IBM_Plex_Sans_Condensed({ subsets: ["latin", "latin-ext"], weight: ["500", "600", "700"], variable: "--font-plex-condensed", display: "swap" });

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));
export const viewport: Viewport = { themeColor: "#101826", width: "device-width", initialScale: 1 };

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDict(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${APP_NAME} — ${d.home.missionTitle}`, template: `%s · ${APP_NAME}` },
    applicationName: APP_NAME,
    ...pageMetadata(lang, "", undefined, d.meta.description),
    // Site de demonstration : non indexe tant que les contenus sont fictifs (repris par chaque page via demoRobots).
    ...(DATA_SOURCE === "mock" ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  return (
    <html lang={lang} className={`${sans.variable} ${serif.variable} ${condensed.variable}`}>
      <body>
        <a className="skip" href="#main">{d.a11y.skip}</a>
        {DATA_SOURCE === "mock" && <div className="demo-strip" role="note">{d.meta.demoNotice}</div>}
        <Header lang={lang} dict={headerDict(d)} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer lang={lang} dict={d} />
      </body>
    </html>
  );
}
