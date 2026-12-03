// Gabarit des pages legales. Les textes sont PROVISOIRES : le bandeau l'indique tant que la validation juridique n'est pas faite.
export default function LegalPage({ title, intro, provisional, sections }: { title: string; intro?: string; provisional: string; sections: { title: string; text: string }[] }) {
  return (
    <>
      <section className="page-hero dark">
        <div className="container"><p className="eyebrow">Talk The Talk</p><h1>{title}</h1></div>
      </section>
      <div className="container detail">
        <div className="prose">
          <p className="notice" role="note">{provisional}</p>
          {intro && <p>{intro}</p>}
          {sections.map((s) => <section key={s.title}><h2>{s.title}</h2><p>{s.text}</p></section>)}
        </div>
      </div>
    </>
  );
}
