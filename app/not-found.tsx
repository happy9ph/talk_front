import Link from "next/link";
import "./globals.css";

// Filet de securite hors langue (rarement atteint : le middleware ajoute toujours une langue).
export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body>
        <section className="not-found">
          <div className="container">
            <p className="nf-code" aria-hidden="true">404</p>
            <h1>Page introuvable · Page not found · Ukurasa haupatikani</h1>
            <div className="state-actions">
              <Link className="btn" href="/fr">Français</Link>
              <Link className="btn ghost" href="/en">English</Link>
              <Link className="btn ghost" href="/sw">Kiswahili</Link>
            </div>
          </div>
        </section>
      </body>
    </html>
  );
}
