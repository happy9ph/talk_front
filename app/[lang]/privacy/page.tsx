import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LegalPage from "@/components/LegalPage";
import { getDict, isLocale } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { title: getDict(lang).legal.privacy.title, alternates: pageAlternates(lang, "/privacy") };
}

export default async function Page({ params }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const l = d.legal.privacy;
  return <LegalPage title={l.title} intro={l.intro} provisional={d.legal.provisional} sections={[{ title: l.cookiesTitle, text: l.cookiesText }, { title: l.youtubeTitle, text: l.youtubeText }, { title: l.hostingTitle, text: l.hostingText }, { title: l.contactTitle, text: l.contactText }]} />;
}
