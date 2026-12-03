"use client";
import { useState } from "react";

export default function ShareButton({ title, label, copiedLabel }: { title: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);
  async function onClick() {
    const url = window.location.href;
    try {
      if (typeof navigator.share === "function") { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { /* partage annule par l'utilisateur : rien a faire */ }
  }
  return (
    <>
      <button type="button" className="btn ghost sm" onClick={onClick}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" /></svg>
        {label}
      </button>
      <span role="status" aria-live="polite" className="meta">{copied ? copiedLabel : ""}</span>
    </>
  );
}
