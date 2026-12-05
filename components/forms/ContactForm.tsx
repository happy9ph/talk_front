"use client";
import { useRef, useState, type FormEvent } from "react";
import Icon from "@/components/ui/Icon";
import type { Dict } from "@/lib/i18n";
import { EMPTY_CONTACT as EMPTY, validateContact, type ContactErrors as Errors, type ContactValues as Values } from "@/lib/utils/validation";

// Formulaire de contact avec validation locale. AUCUN envoi : l'etat final l'indique honnetement.
export default function ContactForm({ t }: { t: Dict["contact"] }) {
  const [v, setV] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [done, setDone] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);

  const change = <K extends keyof Values>(k: K, val: Values[K]) => {
    const next = { ...v, [k]: val };
    setV(next);
    if (submitted) setErrors(validateContact(next, t));
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validateContact(v, t);
    setErrors(errs);
    if (Object.keys(errs).length) { requestAnimationFrame(() => summaryRef.current?.focus()); return; }
    setDone(true);
    requestAnimationFrame(() => doneRef.current?.focus());
  };

  if (done) {
    return (
      <div className="form-done" role="status" tabIndex={-1} ref={doneRef}>
        <span className="state-icon ok"><Icon name="check" size={26} /></span>
        <h3>{t.demoTitle}</h3>
        <p>{t.demoText}</p>
        <button type="button" className="btn ghost sm" onClick={() => { setV(EMPTY); setErrors({}); setSubmitted(false); setDone(false); }}>{t.again}</button>
      </div>
    );
  }
  const err = (k: keyof Values) => errors[k] ? <p className="field-error" id={`err-${k}`}>{errors[k]}</p> : null;
  const aria = (k: keyof Values) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `err-${k}` : undefined });
  const hasErrors = submitted && Object.keys(errors).length > 0;
  return (
    <form className="form" noValidate onSubmit={onSubmit}>
      <p className="notice small" role="note">{t.formDemo}</p>
      {hasErrors && <div className="form-summary" role="alert" tabIndex={-1} ref={summaryRef}>{t.errorsSummary}</div>}
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="cf-name">{t.name} <span aria-hidden="true">*</span></label>
          <input id="cf-name" name="name" autoComplete="name" required value={v.name} onChange={(e) => change("name", e.target.value)} {...aria("name")} />
          {err("name")}
        </div>
        <div className="form-field">
          <label htmlFor="cf-email">{t.email} <span aria-hidden="true">*</span></label>
          <input id="cf-email" name="email" type="email" autoComplete="email" required value={v.email} onChange={(e) => change("email", e.target.value)} {...aria("email")} />
          {err("email")}
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="cf-subject">{t.subject}</label>
        <select id="cf-subject" name="subject" value={v.subject} onChange={(e) => change("subject", e.target.value)}>
          <option value="general">{t.subjectGeneral}</option>
          <option value="partnership">{t.subjectPartnership}</option>
          <option value="content">{t.subjectContent}</option>
          <option value="technical">{t.subjectTechnical}</option>
        </select>
      </div>
      <div className="form-field">
        <label htmlFor="cf-message">{t.message} <span aria-hidden="true">*</span></label>
        <textarea id="cf-message" name="message" rows={6} required maxLength={3000} value={v.message} onChange={(e) => change("message", e.target.value)} {...aria("message")} />
        {err("message")}
      </div>
      <div className="form-field check">
        <input id="cf-consent" type="checkbox" checked={v.consent} onChange={(e) => change("consent", e.target.checked)} {...aria("consent")} />
        <label htmlFor="cf-consent">{t.consent}</label>
        {err("consent")}
      </div>
      <button type="submit" className="btn">{t.submit}</button>
    </form>
  );
}
