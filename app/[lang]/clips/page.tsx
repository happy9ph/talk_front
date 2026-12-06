import type { Metadata } from "next";
import ClipFeed from "@/components/clips/ClipFeed";
import { getClipFeed } from "@/lib/services/clips";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

// Les videos des playlists (et les Shorts de la chaine) sont relues au plus une fois par heure.
export const revalidate = 3600;

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/clips", m.d.clips.title, m.d.clips.metaDescription) : {};
}

// Fil d'extraits verticaux plein ecran (facon "shorts").
export default async function ClipsPage({ params }: LangParams) {
  const { lang, d } = await resolveLang(params);
  const t = d.clips;
  const clips = await getClipFeed(lang);
  if (!clips.length) {
    return <section className="block"><div className="container"><h1>{t.title}</h1><p>{t.empty}</p></div></section>;
  }
  return (
    <ClipFeed clips={clips} lang={lang} backHref={`/${lang}`} showsHref={`/${lang}/shows`}
      labels={t} />
  );
}
