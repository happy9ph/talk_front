import type { Dict } from "@/lib/i18n";

export type Platform = { name: string; href: string };

/** Bande « disponible sur » : n'affiche que les plateformes dont le lien est configure (aucune affirmation inventee). */
export default function PlatformsBand({ platforms, dict }: { platforms: Platform[]; dict: Dict }) {
  if (!platforms.length) return null;
  return (
    <section className="platforms" aria-label={dict.home.availableOn}>
      <h2>{dict.home.availableOn}</h2>
      <ul>
        {platforms.map((p) => (
          <li key={p.name}><a href={p.href} target="_blank" rel="noopener noreferrer">{p.name}</a></li>
        ))}
      </ul>
    </section>
  );
}
