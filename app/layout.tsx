// Layout racine minimal : le document HTML (et sa langue) est rendu par app/[lang]/layout.tsx.
// Ce fichier permet a app/[lang]/not-found.tsx de s'afficher pour les contenus introuvables.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
