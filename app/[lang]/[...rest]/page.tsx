import { notFound } from "next/navigation";

// Toute route inconnue sous /[lang] affiche la page 404 localisee.
export default function CatchAll() {
  notFound();
}
