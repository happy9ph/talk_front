import type { Metadata } from "next";
import PageHero from "@/components/content/PageHero";
import ContactForm from "@/components/forms/ContactForm";
import SocialLinks from "@/components/ui/SocialLinks";
import Icon from "@/components/ui/Icon";
import { CONTACT_EMAIL } from "@/lib/config";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/contact", m.d.contact.title, m.d.contact.intro) : {};
}

export default async function ContactPage({ params }: LangParams) {
  const { d } = await resolveLang(params);
  const c = d.contact;
  return (
    <>
      <PageHero title={c.title} intro={c.intro} />
      <section className="block">
        <div className="container contact-grid">
          <div className="form-card">
            <h2>{c.formTitle}</h2>
            <ContactForm t={c} />
          </div>
          <aside className="panel">
            <h2 className="panel-title">{c.infoTitle}</h2>
            {CONTACT_EMAIL ? (
              <p className="contact-line"><Icon name="mail" size={18} /> <span><strong>{c.emailLabel}</strong><br /><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></span></p>
            ) : <p className="muted">{c.pending}</p>}
            <p className="panel-sub">{d.footer.follow}</p>
            <SocialLinks label={d.footer.follow} className="contact-social" />
            <p className="founded-note">{d.footer.founded}</p>
          </aside>
        </div>
      </section>
    </>
  );
}
