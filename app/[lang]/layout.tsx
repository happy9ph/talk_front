import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { LOCALES, getDict, isLocale } from "@/lib/i18n";
import { OG_LOCALE, alternatesFor } from "@/lib/seo";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const viewport: Viewport = { themeColor: "#07120c", width: "device-width", initialScale: 1 };

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDict(lang);
  return {
    metadataBase: new URL(SITE),
    title: { default: d.meta.title, template: `%s · ${d.meta.title}` },
    description: d.meta.description,
    alternates: alternatesFor(lang, ""),
    openGraph: { title: d.meta.title, description: d.meta.description, siteName: "Talk The Talk", type: "website", locale: OG_LOCALE[lang] },
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  return (
    <html lang={lang}>
      <body>
        <a className="skip" href="#main">{dict.a11y.skip}</a>
        <Header lang={lang} dict={dict} />
        <main id="main">{children}</main>
        <Footer lang={lang} dict={dict} />
      </body>
    </html>
  );
}
