// Donnees structurees schema.org (JSON-LD). Le "<" est echappe pour qu'aucun contenu ne puisse fermer la balise script.
export default function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
