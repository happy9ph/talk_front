import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DonationForm from "@/components/DonationForm";
import { getDict, isLocale } from "@/lib/i18n";
import { pageAlternates } from "@/lib/seo";
import { DONATIONS_ENABLED, DONATION_CURRENCY, DONATION_URL } from "@/lib/site";

type P = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const s = getDict(lang).support;
  return { title: s.title, description: s.subtitle, alternates: pageAlternates(lang, "/support") };
}

export default async function Page({ params }: P) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const d = getDict(lang);
  const s = d.support;
  const why = [{ t: s.why1Title, x: s.why1Text }, { t: s.why2Title, x: s.why2Text }, { t: s.why3Title, x: s.why3Text }];
  return (
    <>
      <section className="page-hero dark">
        <div className="container">
          <p className="eyebrow">Talk The Talk</p>
          <h1>{s.title}</h1>
          <p>{s.subtitle}</p>
        </div>
      </section>
      <section className="block">
        <div className="container split">
          <div>
            <h2>{s.whyTitle}</h2>
            <div className="why">
              {why.map((w, i) => (
                <div className="item" key={w.t}><span className="num" aria-hidden="true">{i + 1}</span><div><h3>{w.t}</h3><p>{w.x}</p></div></div>
              ))}
            </div>
          </div>
          <DonationForm lang={lang} dict={d} enabled={DONATIONS_ENABLED} donationUrl={DONATION_URL} currency={DONATION_CURRENCY} />
        </div>
      </section>
      <section className="block alt">
        <div className="container"><div className="prose"><h2 style={{ marginTop: 0 }}>{s.independenceTitle}</h2><p>{s.independenceText}</p></div></div>
      </section>
      <section className="dark support-band">
        <div className="container">
          <h2>{s.partnersTitle}</h2><p>{s.partnersText}</p>
          <Link className="btn light" href={`/${lang}/contact`}>{s.partnersCta}</Link>
        </div>
      </section>
    </>
  );
}
