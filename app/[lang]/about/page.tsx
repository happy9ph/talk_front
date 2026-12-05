import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/content/PageHero";
import Icon, { type IconName } from "@/components/ui/Icon";
import Logo from "@/components/ui/Logo";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/about", m.d.about.title, m.d.about.intro) : {};
}

export default async function AboutPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const a = d.about;
  const values: [IconName, string, string][] = [
    ["teaching", a.v1Title, a.v1Text], ["globe", a.v2Title, a.v2Text], ["sparkle", a.v3Title, a.v3Text], ["info", a.v4Title, a.v4Text],
  ];
  return (
    <>
      <PageHero variant="about" eyebrow={a.founded} title={a.title} intro={a.intro} />
      <section className="block">
        <div className="container mv-grid">
          <div className="mv"><p className="eyebrow">{a.missionTitle}</p><p className="mv-text">{a.mission}</p></div>
          <div className="mv"><p className="eyebrow">{a.visionTitle}</p><p className="mv-text">{a.vision}</p></div>
        </div>
      </section>
      <section className="block alt">
        <div className="container story-grid">
          <div><h2>{a.storyTitle}</h2><p className="lede">{a.story}</p></div>
          <div className="founder-card">
            <Logo size={72} />
            <h3>{a.foundedTitle}</h3>
            <p className="founded-note">{d.footer.founded}</p>
            <p>{a.foundedText}</p>
          </div>
        </div>
      </section>
      <section className="block">
        <div className="container">
          <div className="section-heading"><div><h2>{a.valuesTitle}</h2></div></div>
          <ul className="values">
            {values.map(([icon, t, x]) => <li key={t}><span className="format-icon"><Icon name={icon} size={22} /></span><h3>{t}</h3><p>{x}</p></li>)}
          </ul>
          <p className="muted small-note">{a.teamPending}</p>
        </div>
      </section>
      <section className="block dark cta-row">
        <div className="container cta-inner">
          <div><h2>{a.contactTitle}</h2><p>{a.contact}</p></div>
          <Link className="btn light" href={`/${lang}/contact`}><Icon name="mail" size={16} />{a.contactCta}</Link>
        </div>
      </section>
    </>
  );
}
