import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const a = getDict(lang).about;
  return { title: a.title, description: a.mission, alternates: pageAlternates(lang, "/about") };
}

export default async function Page({ params }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const a = d.about;
  return (
    <>
      <section className="page-hero dark">
        <div className="container"><p className="eyebrow">{a.founded}</p><h1>{a.title}</h1><p>{a.mission}</p></div>
      </section>
      <section className="block">
        <div className="container three">
          <div className="tile"><h3>{a.missionTitle}</h3><p>{a.mission}</p></div>
          <div className="tile"><h3>{a.foundedTitle}</h3><p>{a.founded}</p></div>
          <div className="tile"><h3>{a.contactTitle}</h3><p>{a.contact}</p><p style={{ marginTop: 14 }}><Link className="btn sm" href={`/${lang}/contact`}>{d.nav.contact}</Link></p></div>
        </div>
      </section>
    </>
  );
}
