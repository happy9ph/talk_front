import type { Dict } from "@/lib/i18n";

type LegalDoc = { title: string; sections: { h: string; p: string }[] };

export default function LegalPage({ doc, dict }: { doc: LegalDoc; dict: Dict }) {
  return (
    <div className="container detail">
      <h1>{doc.title}</h1>
      <p className="notice">{dict.legal.provisional}</p>
      <div className="prose">
        {doc.sections.map((s) => (
          <section key={s.h}><h2>{s.h}</h2><p>{s.p}</p></section>
        ))}
      </div>
    </div>
  );
}
