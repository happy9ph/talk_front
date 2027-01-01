import { Suspense } from "react";
import ContentExplorer, { type ExplorerFilter } from "./ContentExplorer";
import type { CardVariant } from "./ContentCard";
import { LoadingState } from "@/components/ui/States";
import { explorerDict, type Dict, type Locale } from "@/lib/i18n";
import type { Category, Content } from "@/lib/types/content";

// Section catalogue (titre + explorateur interactif). L'explorateur lit l'URL cote client : Suspense affiche l'etat de chargement.
export default function CatalogSection({ id = "catalog", title, lang, dict, items, categories, filters, variant, tone, hideTitle }: {
  id?: string; title: string; lang: Locale; dict: Dict; items: Content[]; categories: Category[];
  filters: ExplorerFilter[]; variant?: CardVariant; tone?: "alt"; hideTitle?: boolean;
}) {
  return (
    <section className={`block catalog${tone ? ` ${tone}` : ""}`} aria-labelledby={id}>
      <div className="container">
        {/* hideTitle : titre garde pour les lecteurs d'ecran quand l'en-tete de page dit deja tout. */}
        {hideTitle ? <h2 id={id} className="sr-only">{title}</h2> : <div className="section-heading"><div><h2 id={id}>{title}</h2></div></div>}
        <Suspense fallback={<LoadingState label={dict.a11y.loading} />}>
          <ContentExplorer lang={lang} dict={explorerDict(dict)} items={items} categories={categories} filters={filters} variant={variant} headingId={id} />
        </Suspense>
      </div>
    </section>
  );
}
