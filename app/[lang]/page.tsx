import Link from "next/link";
import { notFound } from "next/navigation";
import Section from "@/components/Section";
import { getHero, listContents } from "@/lib/api";
import { getDict, isLocale } from "@/lib/i18n";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const [hero, latest, preach, teach, pod, bible] = await Promise.all([
    getHero(lang), listContents(lang, { limit: 8 }), listContents(lang, { type: "preaching", limit: 4 }),
    listContents(lang, { type: "teaching", limit: 4 }), listContents(lang, { type: "podcast", limit: 4 }),
    listContents(lang, { type: "bible_story", limit: 4 }),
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
          <div className="thumb">{h?.thumbnail_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={h.thumbnail_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}</div>
        </div>
      </section>
      <Section title={d.home.latest} href={`/${lang}/videos`} items={latest?.items ?? []} lang={lang} dict={d} />
      <Section dark title={d.home.preachings} href={`/${lang}/videos?type=preaching`} items={preach?.items ?? []} lang={lang} dict={d} />
      <Section title={d.home.teachings} href={`/${lang}/videos?type=teaching`} items={teach?.items ?? []} lang={lang} dict={d} />
      <Section title={d.home.podcasts} href={`/${lang}/videos?type=podcast`} items={pod?.items ?? []} lang={lang} dict={d} />
      <Section title={d.home.bibleStories} href={`/${lang}/videos?type=bible_story`} items={bible?.items ?? []} lang={lang} dict={d} />
      <section className="dark support"><div className="container">
        <h2>{d.home.supportTitle}</h2><p>{d.home.supportText}</p>
        <Link className="btn" href={`/${lang}/support`}>{d.home.supportCta}</Link>
      </div></section>
    </>
  );
}
