import Link from "next/link";
import "./globals.css";
import "./theme-dark.css";
import { THEME_SCRIPT } from "@/lib/boot-scripts";

// Filet de securite hors langue (rarement atteint : le middleware ajoute toujours une langue).
export default function GlobalNotFound() {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head><meta name="robots" content="noindex" /><title>404 · Talk The Talk</title></head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <section className="not-found">
          <div className="container">
            <p className="nf-code" aria-hidden="true">404</p>
            <h1>Page introuvable · Page not found · Ukurasa haupatikani · Tsamba silinapezeke</h1>
            <div className="state-actions">
              <Link className="btn" href="/fr">Français</Link>
              <Link className="btn ghost" href="/en">English</Link>
              <Link className="btn ghost" href="/sw">Kiswahili</Link>
              <Link className="btn ghost" href="/ny">Chinyanja</Link>
            </div>
          </div>
        </section>
      </body>
    </html>
  );
}
