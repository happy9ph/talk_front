import Link from "next/link";
import { notFound } from "next/navigation";
import Section from "@/components/Section";
import Thumb from "@/components/Thumb";
import { getHero, listContents } from "@/lib/api";
import { getDict, isLocale } from "@/lib/i18n";
import { SECTIONS } from "@/lib/sections";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const [hero, latest, ...bySection] = await Promise.all([
    getHero(lang), listContents(lang, { limit: 8 }),
    ...SECTIONS.map((s) => listContents(lang, { type: s.type, limit: 4 })),
  ]);
  const h = hero?.[0];
  return (
    <>
      <section className="hero dark">
        <div className="container grid">
          <div>
            <span className="eyebrow">{h ? d.home.featured : "Talk The Talk"}</span>
            <h1>{h ? h.title : d.home.heroFallbackTitle}</h1>
            <p>{h ? h.description.slice(0, 220) : d.home.heroFallbackText}</p>
            <Link className="btn" href={h ? `/${lang}/videos/${h.slug}` : `/${lang}/videos`}>▶ {d.home.watch}</Link>
          </div>
          <div className="thumb"><Thumb src={h?.thumbnail_url ?? null} className="fill" /></div>
        </div>
      </section>

      <section className="block">
        <div className="container">
          <div className="head"><h2>{d.home.categoriesTitle}</h2></div>
          <div className="chips">
            {SECTIONS.map((s) => <Link key={s.slug} href={`/${lang}/${s.slug}`} className="chip">{d.nav[s.navKey]}</Link>)}
          </div>
        </div>
      </section>

      <Section title={d.home.latest} href={`/${lang}/videos`} items={latest?.items ?? []} lang={lang} dict={d} />
      {SECTIONS.map((s, i) => (
        <Section key={s.slug} dark={i % 2 === 0} title={d.sections[s.type].title} href={`/${lang}/${s.slug}`}
          items={bySection[i]?.items ?? []} lang={lang} dict={d} />
      ))}

      <section className="block">
        <div className="container mission">
          <h2>{d.home.missionTitle}</h2>
          <p>{d.home.missionText}</p>
          <Link className="btn ghost" href={`/${lang}/about`}>{d.home.missionCta}</Link>
        </div>
      </section>

      <section className="dark support"><div className="container">
        <h2>{d.home.supportTitle}</h2><p>{d.home.supportText}</p>
        <Link className="btn" href={`/${lang}/support`}>{d.home.supportCta}</Link>
      </div></section>
    </>
  );
}
