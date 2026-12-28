"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Icon, { type IconName } from "@/components/ui/Icon";
import type { Dict } from "@/lib/i18n";
import { cleanPhone, invalidFields, MAX_AMOUNT, MIN_AMOUNT, parseAmount, type DonationField, type DonationValues } from "@/lib/utils/donation";
import { fmt } from "@/lib/utils/text";
import "./donate.css";

type Checkout = { reference: string; amount: string; currency: string; public_key: string; script_url: string };
type Lenco = { getPaid(options: Record<string, unknown>): void };
type Step = "form" | "opening" | "checking" | "success" | "waiting";

const PRESETS = ["50", "100", "250", "500"];
const POLL_MS = 4000;
const POLL_FOR_MS = 120_000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function loadLenco(src: string): Promise<Lenco> {
  const get = () => (window as unknown as { LencoPay?: Lenco }).LencoPay;
  return new Promise((resolve, reject) => {
    const ready = get();
    if (ready) return resolve(ready);
    const el = document.createElement("script");
    el.src = src;
    el.onload = () => { const l = get(); if (l) resolve(l); else reject(new Error("LencoPay absent")); };
    el.onerror = () => { el.remove(); reject(new Error("LencoPay injoignable")); };
    document.head.append(el);
  });
}

// Don en ligne. Le paiement se fait dans la fenetre du prestataire ; seul l'etat verifie par l'API affiche « merci ».
export default function DonateForm({ t }: { t: Dict["donate"] }) {
  const [v, setV] = useState<DonationValues>({ amount: "100", method: "mobile_money", name: "", email: "", phone: "" });
  const [partner, setPartner] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [bad, setBad] = useState<DonationField[]>([]);
  const [problem, setProblem] = useState("");
  const [reference, setReference] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  // Lien « Devenir partenaire » de l'application : /support?partner=1
  useEffect(() => { if (new URLSearchParams(window.location.search).get("partner") === "1") setPartner(true); }, []);
  useEffect(() => { if (step === "checking" || step === "success" || step === "waiting") resultRef.current?.focus(); }, [step]);

  const set = (k: keyof DonationValues, value: string) => { setV((x) => ({ ...x, [k]: value })); setBad((b) => b.filter((f) => f !== k)); };

  const check = async (ref: string) => {
    setStep("checking");
    for (const end = Date.now() + POLL_FOR_MS; Date.now() < end; await wait(POLL_MS)) {
      const status = await fetch(`/api/donations/${ref}`).then((r) => (r.ok ? r.json() : null)).then((j) => j?.status, () => undefined);
      if (status === "success") return setStep("success");
      if (status === "failed") { setProblem(t.failed); return setStep("form"); }
    }
    setStep("waiting");
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setProblem("");
    const errors = invalidFields(v);
    setBad(errors);
    if (errors.length) return document.getElementById(`don-${errors[0]}`)?.focus();
    setStep("opening");
    try {
      const phone = cleanPhone(v.phone);
      const res = await fetch("/api/donations", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: parseAmount(v.amount).toFixed(2), method: v.method, donor_name: v.name.trim(), donor_email: v.email.trim(), donor_phone: phone || null, is_partner_contribution: partner }),
      });
      if (!res.ok) throw new Error(`don refuse : ${res.status}`);
      const c = (await res.json()) as Checkout;
      setReference(c.reference);
      const lenco = await loadLenco(c.script_url);
      const [firstName, ...rest] = v.name.trim().split(/\s+/);
      let answered = false;
      const verify = () => { if (!answered) { answered = true; void check(c.reference); } };
      lenco.getPaid({
        key: c.public_key, reference: c.reference, email: v.email.trim(), amount: Number(c.amount), currency: c.currency,
        channels: [v.method === "card" ? "card" : "mobile-money"], label: "Talk The Talk",
        customer: { firstName, lastName: rest.join(" ") || firstName, ...(phone ? { phone } : {}) },
        onSuccess: verify, onConfirmationPending: verify, onClose: () => { if (!answered) setStep("form"); },
      });
    } catch (err) {
      console.error(err);
      setProblem(t.error);
      setStep("form");
    }
  };

  if (step === "checking" || step === "success" || step === "waiting") {
    const [icon, title, text]: [IconName, string, string] =
      step === "success" ? ["check", t.successTitle, fmt(t.successText, { ref: reference })]
        : step === "waiting" ? ["clock", t.waitTitle, fmt(t.waitText, { ref: reference })]
          : ["lock", t.checking, t.checkingText];
    return (
      <div className="form-card don don-result" role="status" tabIndex={-1} ref={resultRef}>
        <span className={`state-icon${step === "success" ? " ok" : ""}`}><Icon name={icon} size={26} /></span>
        <h3>{title}</h3>
        <p>{text}</p>
        {step === "success" && <button type="button" className="btn ghost sm" onClick={() => setStep("form")}>{t.again}</button>}
      </div>
    );
  }

  const busy = step === "opening";
  const amount = parseAmount(v.amount);
  const field = (k: DonationField) => ({
    id: `don-${k}`, value: v[k], disabled: busy, "aria-invalid": bad.includes(k) || undefined, "aria-describedby": bad.includes(k) ? `don-err-${k}` : undefined,
    onChange: (e: { target: { value: string } }) => set(k, e.target.value),
  });
  const error = (k: DonationField, text = t.invalid) => bad.includes(k) && <p className="field-error" id={`don-err-${k}`}>{text}</p>;
  const methods = [["mobile_money", "phone", t.mobile, t.mobileHint], ["card", "card", t.card, t.cardHint]] as const;

  return (
    <form className="form-card don form" noValidate onSubmit={onSubmit} aria-labelledby="don-title">
      <div><h3 id="don-title">{t.title}</h3><p className="don-intro">{t.intro}</p></div>
      {problem && <div className="form-summary" role="alert">{problem}</div>}
      <div className="form-field">
        <label htmlFor="don-amount">{t.amount}</label>
        <div className="don-presets">
          {PRESETS.map((p) => <button key={p} type="button" disabled={busy} aria-pressed={v.amount === p} onClick={() => set("amount", p)}>K{p}</button>)}
        </div>
        <input {...field("amount")} inputMode="decimal" autoComplete="off" />
        {error("amount", fmt(t.amountHint, { min: MIN_AMOUNT, max: MAX_AMOUNT }))}
      </div>
      <fieldset className="don-methods" disabled={busy}>
        <legend>{t.method}</legend>
        {methods.map(([id, icon, label, hint]) => (
          <label key={id} className="don-method">
            <input type="radio" name="don-method" checked={v.method === id} onChange={() => set("method", id)} />
            <Icon name={icon} size={20} /><span><strong>{label}</strong><small>{hint}</small></span>
          </label>
        ))}
      </fieldset>
      <div className="form-row">
        <div className="form-field"><label htmlFor="don-name">{t.name}</label><input {...field("name")} autoComplete="name" />{error("name")}</div>
        <div className="form-field"><label htmlFor="don-email">{t.email}</label><input {...field("email")} type="email" autoComplete="email" />{error("email")}</div>
      </div>
      {v.method === "mobile_money" && (
        <div className="form-field"><label htmlFor="don-phone">{t.phone}</label><input {...field("phone")} type="tel" autoComplete="tel" placeholder="097 000 0000" />{error("phone")}</div>
      )}
      <div className="form-field check">
        <input id="don-partner" type="checkbox" checked={partner} disabled={busy} onChange={(e) => setPartner(e.target.checked)} />
        <label htmlFor="don-partner">{t.partner}</label>
      </div>
      <button className="btn don-submit" disabled={busy}><Icon name="lock" size={16} /> {busy ? t.opening : fmt(t.submit, { amount: Number.isNaN(amount) ? "" : amount })}</button>
    </form>
  );
}
