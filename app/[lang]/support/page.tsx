import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/content/PageHero";
import Icon, { type IconName } from "@/components/ui/Icon";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/support", m.d.support.title, m.d.support.subtitle) : {};
}

// Aucune fonctionnalite de paiement ni coordonnee bancaire : les moyens de soutien sont en attente de validation.
export default async function SupportPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const s = d.support;
  const why = [[s.why1Title, s.why1Text], [s.why2Title, s.why2Text], [s.why3Title, s.why3Text]];
  const ways: [IconName, string, string][] = [["pray", s.way1Title, s.way1Text], ["share", s.way2Title, s.way2Text], ["users", s.way3Title, s.way3Text]];
  return (
    <>
      <PageHero eyebrow="Talk The Talk" title={s.title} intro={s.subtitle} />
      <section className="block">
        <div className="container">
          <div className="section-heading"><div><h2>{s.whyTitle}</h2></div></div>
          <ol className="why">
            {why.map(([t, x], i) => <li key={t}><span className="num" aria-hidden="true">{i + 1}</span><div><h3>{t}</h3><p>{x}</p></div></li>)}
          </ol>
        </div>
      </section>
      <section className="block alt">
        <div className="container">
          <div className="section-heading"><div><h2>{s.waysTitle}</h2></div></div>
          <p className="notice" role="note">{s.waysPending}</p>
          <ul className="values">
            {ways.map(([icon, t, x]) => <li key={t}><span className="format-icon"><Icon name={icon} size={22} /></span><h3>{t}</h3><p>{x}</p></li>)}
          </ul>
        </div>
      </section>
      <section className="block">
        <div className="container prose"><h2>{s.independenceTitle}</h2><p>{s.independenceText}</p></div>
      </section>
      <section className="block dark cta-row">
        <div className="container cta-inner">
          <div><h2>{s.way3Title}</h2><p>{s.way3Text}</p></div>
          <Link className="btn light" href={`/${lang}/contact`}><Icon name="mail" size={16} />{s.contactCta}</Link>
        </div>
      </section>
    </>
  );
}
