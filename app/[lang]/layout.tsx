import type { Metadata } from "next";
import { Inter, Fraunces } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { LOCALES, getDict, isLocale } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin", "latin-ext"], variable: "--font-fraunces", display: "swap" });

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDict(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: d.meta.title, template: `%s · ${d.meta.title}` },
    description: d.meta.description,
    // hreflang/canonical : definis PAGE PAR PAGE (voir lib/seo.ts), jamais ici, sinon toutes les pages pointent vers l'accueil.
    alternates: pageAlternates(lang),
    openGraph: { title: d.meta.title, description: d.meta.description, siteName: "Talk The Talk", type: "website", locale: lang },
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  return (
    <html lang={lang} className={`${inter.variable} ${fraunces.variable}`}>
      <body>
        <a className="skip" href="#main">{dict.a11y.skip}</a>
        <Header lang={lang} dict={dict} />
        <main id="main">{children}</main>
        <Footer lang={lang} dict={dict} />
      </body>
    </html>
  );
}
