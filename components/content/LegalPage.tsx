import PageHero from "./PageHero";

type LegalBlock = { title: string; intro: string } & Record<string, string>;

// Gabarit des pages legales. Les textes sont PROVISOIRES : un bandeau l'indique tant que la validation juridique n'est pas faite.
// Les sections sont lues dans le dictionnaire (cles s1Title/s1Text, s2Title/s2Text...).
export default function LegalPage({ block, provisional }: { block: LegalBlock; provisional: string }) {
  const sections: { title: string; text: string }[] = [];
  for (let i = 1; block[`s${i}Title`]; i++) sections.push({ title: block[`s${i}Title`], text: block[`s${i}Text`] });
  return (
    <>
      <PageHero eyebrow="Talk The Talk" title={block.title} compact />
      <div className="container page-body">
        <div className="prose">
          <p className="notice" role="note">{provisional}</p>
          <p className="lead">{block.intro}</p>
          {sections.map((s) => <section key={s.title}><h2>{s.title}</h2><p>{s.text}</p></section>)}
        </div>
      </div>
    </>
  );
}
