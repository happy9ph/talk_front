"use client";
import { useState, type FormEvent, type ReactNode } from "react";
import type { Dict, Locale } from "@/lib/i18n";
import "./donate.css";

const PRESETS = [5, 10, 25, 50, 100];
type Freq = "once" | "monthly";
type Method = "card" | "mobile" | "bank";

const ICONS: Record<Method, ReactNode> = {
  card: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2.5" /><path d="M2 10h20" /></svg>,
  mobile: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2.5" /><path d="M11 18h2" /></svg>,
  bank: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" /></svg>,
};

function Choice({ name, value, checked, onChange, children }: { name: string; value: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="choice">
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
      <span className="box">{children}</span>
    </label>
  );
}

// Interface de don. AUCUNE donnee de paiement n'est saisie ni stockee ici : en mode actif, l'utilisateur est redirige
// vers la page de paiement hebergee du prestataire (https uniquement). Desactive par defaut (Blueprint 4.9 / 12).
export default function DonationForm({ lang, dict, enabled, donationUrl, currency }: { lang: Locale; dict: Dict; enabled: boolean; donationUrl: string; currency: string }) {
  const d = dict.donate;
  const [freq, setFreq] = useState<Freq>("once");
  const [preset, setPreset] = useState<number | "custom">(25);
  const [custom, setCustom] = useState("");
  const [method, setMethod] = useState<Method>("card");
  const [error, setError] = useState("");

  const amount = preset === "custom" ? Number(custom.replace(",", ".")) : preset;
  const valid = Number.isFinite(amount) && amount >= 1 && amount <= 100000;
  const money = (n: number) => {
    try { return new Intl.NumberFormat(lang, { style: "currency", currency, maximumFractionDigits: 0 }).format(n); } catch { return `${n} ${currency}`; }
  };
  const methodLabel: Record<Method, string> = { card: d.card, mobile: d.mobile, bank: d.bank };

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!enabled) return;
    if (!valid) { setError(d.invalidAmount); return; }
    try {
      const u = new URL(donationUrl);
      if (u.protocol !== "https:") throw new Error("https requis");
      u.searchParams.set("amount", String(amount));
      u.searchParams.set("currency", currency);
      u.searchParams.set("frequency", freq);
      u.searchParams.set("method", method);
      setError("");
      window.location.assign(u.toString());
    } catch { setError(dict.errors.text); }
  }

  return (
    <form className={`donate${enabled ? "" : " off"}`} onSubmit={onSubmit} noValidate>
      <h2>{d.title}</h2>
      {!enabled && <div className="preview" role="note"><strong>{d.previewTitle}</strong><p>{d.previewText}</p></div>}
      <fieldset disabled={!enabled}>
        <fieldset className="group">
          <legend>{d.frequency}</legend>
          <div className="row">
            <Choice name="freq" value="once" checked={freq === "once"} onChange={() => setFreq("once")}>{d.once}</Choice>
            <Choice name="freq" value="monthly" checked={freq === "monthly"} onChange={() => setFreq("monthly")}>{d.monthly}</Choice>
          </div>
        </fieldset>
        <fieldset className="group">
          <legend>{d.amount}</legend>
          <div className="row">
            {PRESETS.map((p) => <Choice key={p} name="amount" value={String(p)} checked={preset === p} onChange={() => { setPreset(p); setError(""); }}>{money(p)}</Choice>)}
            <Choice name="amount" value="custom" checked={preset === "custom"} onChange={() => setPreset("custom")}>{d.custom}</Choice>
          </div>
          {preset === "custom" && (
            <div className="custom">
              <input type="text" inputMode="decimal" value={custom} onChange={(e) => { setCustom(e.target.value); setError(""); }} aria-label={d.customLabel} placeholder="0" maxLength={9} />
              <span className="cur">{currency}</span>
            </div>
          )}
        </fieldset>
        <fieldset className="group">
          <legend>{d.method}</legend>
          <div className="methods">
            {(["card", "mobile", "bank"] as const).map((m) => (
              <Choice key={m} name="method" value={m} checked={method === m} onChange={() => setMethod(m)}>{ICONS[m]}{methodLabel[m]}</Choice>
            ))}
          </div>
        </fieldset>
        <div className="summary" aria-live="polite">
          <span>{d.summary}</span>
          <strong>{valid ? money(amount) : "—"}{valid && freq === "monthly" ? <span> {d.perMonth}</span> : null}</strong>
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <button type="submit" className="btn">{enabled ? d.cta : d.ctaDisabled}</button>
      </fieldset>
      {enabled && <p className="note">{d.redirectNote}</p>}
    </form>
  );
}
