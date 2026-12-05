import Link from "next/link";

// Affiche portrait d'une emission ou d'un format. Carton typographique tant que l'affiche officielle (`image`) n'est pas fournie.
export default function PosterCard({ href, title, kicker, caption, meta, tone, image }: {
  href: string; title: string; kicker: string; caption: string; meta?: string; tone: number; image?: string;
}) {
  return (
    <Link href={href} className="poster-card">
      <span className={`poster-art tone-${tone % 6}`}>
        {image ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={image} alt="" loading="lazy" />
        ) : (
          <span className="poster-tc" aria-hidden="true">
            <span className="poster-kicker">{kicker}</span>
            <span className="poster-title">{title}</span>
            <span className="poster-brand">Talk The Talk</span>
          </span>
        )}
      </span>
      <span className="poster-caption">{caption}</span>
      {meta && <span className="poster-meta">{meta}</span>}
    </Link>
  );
}
