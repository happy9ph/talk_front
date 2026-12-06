"use client";
import { useParams } from "next/navigation";
import PageSkeleton from "@/components/ui/Skeleton";

// Squelette affiche pendant le chargement d'une rubrique (loading.tsx). Le libelle accessible reprend a11y.loading.
const LABEL: Record<string, string> = {"fr": "Chargement…", "en": "Loading…", "sw": "Inapakia…", "ny": "Zikutsegula…"};

export default function RouteLoading({ variant = "catalog" }: { variant?: "catalog" | "shows" }) {
  const { lang } = useParams<{ lang: string }>();
  return <PageSkeleton label={LABEL[lang] ?? LABEL.fr} variant={variant} />;
}
