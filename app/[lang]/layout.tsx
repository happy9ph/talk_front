import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Fraunces, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import Motion from "@/components/ui/Motion";
import Splash from "@/components/ui/Splash";
import { MOTION_SCRIPT, SPLASH_SCRIPT } from "@/lib/boot-scripts";
import { APP_NAME, SITE_URL, SLOGAN } from "@/lib/config";
import { LOCALES, getDict, headerDict, isLocale } from "@/lib/i18n";
import { DATA_SOURCE } from "@/lib/services";
import { pageMetadata } from "@/lib/seo";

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
    // Site de demonstration : non indexe tant que les contenus sont fictifs (repris par chaque page via demoRobots).
    ...(DATA_SOURCE === "mock" ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  return (
    <html lang={lang} suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${condensed.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: SPLASH_SCRIPT + MOTION_SCRIPT }} />
        <Splash />
        <Motion />
        <a className="skip" href="#main">{d.a11y.skip}</a>
        <Header lang={lang} dict={headerDict(d)} />
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer lang={lang} dict={d} />
      </body>
    </html>
  );
}
