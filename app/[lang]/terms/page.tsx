import type { Metadata } from "next";
import LegalPage from "@/components/content/LegalPage";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/terms", m.d.legal.terms.title, m.d.legal.terms.intro) : {};
}

export default async function Page({ params }: LangParams) {
  const { d } = await resolveLang(params);
  return <LegalPage block={d.legal.terms} provisional={d.legal.provisional} />;
}
