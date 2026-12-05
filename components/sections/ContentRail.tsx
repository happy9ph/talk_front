import ContentCard, { type CardVariant } from "@/components/content/ContentCard";
import SectionHeading from "@/components/ui/SectionHeading";
import Rail from "./Rail";
import type { Dict, Locale } from "@/lib/i18n";
import type { Content } from "@/lib/types/content";

// Section de contenus en rangee horizontale. Jamais affichee vide.
export default function ContentRail({ title, text, href, items, lang, dict, tone = "light", variant = "default", speakers = {} }: {
  title: string; text?: string; href?: string; items: Content[]; lang: Locale; dict: Dict;
  tone?: "light" | "alt" | "dark"; variant?: CardVariant; speakers?: Record<string, string>;
}) {
  if (!items.length) return null;
  return (
    <section className={`block ${tone === "dark" ? "dark" : tone === "alt" ? "alt" : ""}`}>
      <div className="container">
        <SectionHeading title={title} text={text} href={href} linkLabel={dict.home.seeAll} />
        <Rail prev={dict.a11y.scrollLeft} next={dict.a11y.scrollRight}>
          {items.map((c) => <ContentCard key={c.id} c={c} lang={lang} dict={dict} variant={variant} speakerName={c.speaker ? speakers[c.speaker] : undefined} />)}
        </Rail>
      </div>
    </section>
  );
}
