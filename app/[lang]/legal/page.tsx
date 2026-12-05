import type { Metadata } from "next";
import LegalPage from "@/components/content/LegalPage";
import { metaLang, pageMetadata, resolveLang, type LangParams } from "@/lib/seo";

export async function generateMetadata({ params }: LangParams): Promise<Metadata> {
  const m = await metaLang(params);
  return m ? pageMetadata(m.lang, "/legal", m.d.legal.notice.title, m.d.legal.notice.intro) : {};
}

export default async function Page({ params }: LangParams) {
  const { d } = await resolveLang(params);
  return <LegalPage block={d.legal.notice} provisional={d.legal.provisional} />;
}
