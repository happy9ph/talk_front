import Link from "next/link";

// Le composant not-found ne recoit pas la langue : message volontairement trilingue, lien vers "/" (redirige selon la langue choisie).
export default function NotFound() {
  return (
    <div className="container detail" style={{ textAlign: "center", padding: "96px 20px" }}>
      <p className="eyebrow">404</p>
      <h1>Page introuvable · Page not found · Ukurasa haupatikani</h1>
      <p style={{ marginTop: 24 }}><Link href="/" className="btn">Talk The Talk</Link></p>
    </div>
  );
}
