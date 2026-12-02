import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDict, isLocale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? pageMetadata(lang, { title: getDict(lang).about.title, path: "/about" }) : {};
}

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  return (
    <div className="container detail">
      <h1>{d.about.title}</h1>
      <div className="prose"><p>{d.about.mission}</p><p><strong>{d.about.founded}</strong></p><p>{d.about.contact}</p></div>
    </div>
  );
}
