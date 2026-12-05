import Link from "next/link";
import ShowArt from "./ShowArt";

export default function ShowCard({ href, title, kicker, tagline, meta, tone, image }: {
  href: string; title: string; kicker: string; tagline: string; meta: string; tone: number; image?: string;
}) {
  return (
    <Link href={href} className="show-card">
      <ShowArt title={title} kicker={kicker} tone={tone} image={image} />
      <span className="sc-body">
        <span className="sc-title">{title}</span>
        <span className="sc-tagline">{tagline}</span>
        <span className="sc-meta">{meta}</span>
      </span>
    </Link>
  );
}
