"use client";
import { useState } from "react";

export default function ShareButton({ title, path, label, copiedLabel }: { title: string; path: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = `${window.location.origin}${path}`;
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* partage annule par l'utilisateur */ }
  }
  return (
    <button type="button" className="btn glass" onClick={share}>
      <span aria-hidden="true">↗</span> {label}
      <span className="sr" role="status">{copied ? copiedLabel : ""}</span>
    </button>
  );
}
