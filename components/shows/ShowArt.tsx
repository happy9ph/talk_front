// Visuel d'emission (affiche). Tant que l'affiche officielle n'est pas fournie, composition typographique
// dans la couleur propre a l'emission : cadre fin, surtitre, titre sur plusieurs lignes, signature de la chaine.
export default function ShowArt({ title, kicker, tone, image, ratio = "poster" }: { title: string; kicker: string; tone: number; image?: string; ratio?: "poster" | "wide" | "square" }) {
  return (
    <span className={`show-art tone-${tone % 6} sa-${ratio}`}>
      {image ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt="" loading="lazy" className={image.includes("i.ytimg.com") ? "yt" : undefined} />
          <span className="sa-overlay" aria-hidden="true"><span className="sa-title">{title}</span><span className="sa-brand">Talk The Talk</span></span>
        </>
      ) : (
        <span className="sa-frame" aria-hidden="true">
          <span className="sa-kicker">{kicker}</span>
          <span className="sa-title">{title}</span>
          <span className="sa-brand">Talk The Talk</span>
        </span>
      )}
    </span>
  );
}
