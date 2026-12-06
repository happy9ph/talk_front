// Transition de page : chaque navigation remonte ce gabarit, le contenu apparait en fondu.
// Opacite seulement (pas de transform), pour ne pas changer le repere des elements en position fixe (lecteur modal).
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
