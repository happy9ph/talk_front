import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LegalPage from "@/components/LegalPage";
import { getDict, isLocale } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: getDict(lang).legal.notice.title, alternates: pageAlternates(lang, "/legal") };
}

export default async function Page({ params }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const l = d.legal.notice;
  return <LegalPage title={l.title} provisional={d.legal.provisional} sections={[{ title: l.publisherTitle, text: l.publisherText }, { title: l.hostingTitle, text: l.hostingText }, { title: l.ipTitle, text: l.ipText }]} />;
}
