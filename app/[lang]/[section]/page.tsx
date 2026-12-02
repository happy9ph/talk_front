import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import ContentList from "@/components/ContentList";
import { LOCALES, getDict, isLocale } from "@/lib/i18n";
import { SECTIONS, sectionBySlug } from "@/lib/sections";
import { pageMetadata } from "@/lib/seo";

type P = { params: Promise<{ lang: string; section: string }>; searchParams: Promise<Record<string, string | undefined>> };

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((lang) => SECTIONS.map((s) => ({ lang, section: s.slug })));

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang, section } = await params;
  const s = sectionBySlug(section);
  if (!isLocale(lang) || !s) return {};
  const d = getDict(lang).sections[s.type];
  return pageMetadata(lang, { title: d.title, description: d.description, path: `/${s.slug}` });
}

export default async function SectionPage({ params, searchParams }: P) {
  const { lang, section } = await params;
  const s = sectionBySlug(section);
  if (!isLocale(lang) || !s) notFound();
  const d = getDict(lang);
  const t = d.sections[s.type];
  const sp = await searchParams;
  return (
    <Suspense fallback={<div className="container detail"><div className="skeleton" aria-hidden="true" /></div>}>
      <ContentList lang={lang} dict={d} basePath={`/${lang}/${s.slug}`} sp={sp} title={t.title} intro={t.description} fixedType={s.type} />
    </Suspense>
  );
}
