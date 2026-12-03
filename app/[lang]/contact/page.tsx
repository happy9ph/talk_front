import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const c = getDict(lang).contact;
  return { title: c.title, description: c.intro, alternates: pageAlternates(lang, "/contact") };
}

export default async function Page({ params }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const c = getDict(lang).contact;
  return (
    <>
      <section className="page-hero dark">
        <div className="container"><p className="eyebrow">Talk The Talk</p><h1>{c.title}</h1><p>{c.intro}</p></div>
      </section>
      <div className="container detail">
        <div className="prose">
          {CONTACT_EMAIL
            ? <p><strong>{c.emailLabel} :</strong> <a href={`mailto:${CONTACT_EMAIL}`} style={{ textDecoration: "underline" }}>{CONTACT_EMAIL}</a></p>
            : <p className="notice" role="note">{c.pending}</p>}
          <h2>{c.partnersTitle}</h2>
          <p>{c.partnersText}</p>
          <p><Link href={`/${lang}/support`} style={{ textDecoration: "underline" }}>{getDict(lang).nav.support}</Link></p>
        </div>
      </div>
    </>
  );
}
