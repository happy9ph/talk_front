import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/content/PageHero";
import DonateForm from "@/components/support/DonateForm";
import GiveMethods, { type GiveDict } from "@/components/support/GiveMethods";
import Icon, { type IconName } from "@/components/ui/Icon";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";
import { DONATIONS_ONLINE, SUPPORT_DETAILS, hasSupportDetails } from "@/lib/support";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/support", m.d.support.title, m.d.support.subtitle) : {};
}

// Page de soutien : moyens de don (Mobile Money, virement, carte/PayPal, sur place).
// Don en ligne (DONATIONS_ONLINE) : fenetre du prestataire, verifie par l'API. Aucune donnee de carte ne passe par ce site ; sinon les coordonnees viennent de lib/support.ts et restent « A communiquer » tant qu'elles sont vides.
export default async function SupportPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const s = d.support;
  const why = [[s.why1Title, s.why1Text], [s.why2Title, s.why2Text], [s.why3Title, s.why3Text]];
  const ways: [IconName, string, string][] = [["pray", s.way1Title, s.way1Text], ["share", s.way2Title, s.way2Text], ["users", s.way3Title, s.way3Text]];
  const faq = [[s.faq1Q, s.faq1A], [s.faq2Q, s.faq2A], [s.faq3Q, s.faq3A]];
  const ready = hasSupportDetails();
  return (
    <>
      <PageHero variant="support" title={s.title} intro={s.subtitle}>
        <div><a href="#give" className="btn"><Icon name="heart" size={16} /> {s.giveCta}</a></div>
      </PageHero>

      <section className="block give-block" id="give" aria-labelledby="give-title">
        <div className="container">
          <div className="section-heading"><div><h2 id="give-title">{s.giveTitle}</h2><p>{s.giveIntro}</p></div></div>
          {!ready && !DONATIONS_ONLINE && <p className="notice give-pending" role="note"><Icon name="info" size={18} /> <span>{s.pendingDetails}</span></p>}
          <div className="give-layout">
            <div className="give-main">
              {DONATIONS_ONLINE && <DonateForm t={d.donate} />}
              {(ready || !DONATIONS_ONLINE) && <GiveMethods t={s as unknown as GiveDict} details={SUPPORT_DETAILS} />}
            </div>
            <aside className="trust">
              <span className="trust-icon"><Icon name="shield" size={22} /></span>
              <h3>{s.securityTitle}</h3>
              <ul>
                {[s.security1, s.security2, s.security3].map((x) => <li key={x}><Icon name="check" size={16} /> {x}</li>)}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      <section className="block alt">
        <div className="container">
          <div className="section-heading"><div><h2>{s.whyTitle}</h2></div></div>
          <ol className="why">
            {why.map(([t, x], i) => <li key={t}><span className="num" aria-hidden="true">{i + 1}</span><div><h3>{t}</h3><p>{x}</p></div></li>)}
          </ol>
        </div>
      </section>

      <section className="block">
        <div className="container faq-grid">
          <div>
            <div className="section-heading"><div><h2>{s.faqTitle}</h2></div></div>
            <div className="faq">
              {faq.map(([q, a]) => <details key={q}><summary>{q}<Icon name="chevronDown" size={18} /></summary><p>{a}</p></details>)}
            </div>
          </div>
          <div>
            <div className="section-heading"><div><h2>{s.otherWaysTitle}</h2></div></div>
            <ul className="values compact-values">
              {ways.map(([icon, t, x]) => <li key={t}><span className="format-icon"><Icon name={icon} size={20} /></span><div><h3>{t}</h3><p>{x}</p></div></li>)}
            </ul>
            <p className="indep"><strong>{s.independenceTitle}.</strong> {s.independenceText}</p>
          </div>
        </div>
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
