import RouteLoading from "@/components/layout/RouteLoading";

// Groupe (index) : le squelette ne couvre que la page liste, jamais /shows/[slug] (dont le 404 doit rester un vrai 404).
export default function Loading() {
  return <RouteLoading variant="shows" />;
}
