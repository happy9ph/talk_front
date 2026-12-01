/* Les miniatures viennent du CDN YouTube, deja optimisees : on evite le proxy d'images Next. */
/* eslint-disable @next/next/no-img-element */
export default function Thumb({ src, className }: { src: string | null; className?: string }) {
  if (!src) return null;
  return <img src={src} alt="" loading="lazy" decoding="async" className={className} />;
}
