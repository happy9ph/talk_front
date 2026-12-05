"use client";
import { useState } from "react";
import Icon from "@/components/ui/Icon";

// Partage natif (Web Share API) si disponible, sinon copie du lien. Message d'etat annonce aux lecteurs d'ecran.
export default function ShareButton({ title, label, copiedLabel, failedLabel }: { title: string; label: string; copiedLabel: string; failedLabel: string }) {
  const [status, setStatus] = useState("");
  async function onClick() {
    const url = window.location.href;
    if (typeof navigator.share === "function") {
      try { await navigator.share({ title, url }); } catch { /* partage annule */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setStatus(copiedLabel);
    } catch {
      setStatus(failedLabel);
    }
    setTimeout(() => setStatus(""), 2600);
  }
  return (
    <span className="share">
      <button type="button" className="btn ghost sm" onClick={onClick}><Icon name="share" size={16} />{label}</button>
      <span role="status" aria-live="polite" className="share-status">{status}</span>
    </span>
  );
}
