import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import Header from "@/components/Header";
import { LOCALES, getDict, isLocale } from "@/lib/i18n";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const d = getDict(lang);
  return {
    metadataBase: new URL(SITE),
    title: { default: d.meta.title, template: `%s · ${d.meta.title}` },
    description: d.meta.description,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `/${l}`])) },
    openGraph: { title: d.meta.title, description: d.meta.description, siteName: "Talk The Talk", type: "website" },
  };
}

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDict(lang);
  return (
    <html lang={lang}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header lang={lang} dict={dict} />
        <main id="main">{children}</main>
        <footer className="site"><div className="container">© {new Date().getFullYear()} Talk The Talk — {dict.footer.founded}. {dict.footer.rights}</div></footer>
      </body>
    </html>
  );
}
