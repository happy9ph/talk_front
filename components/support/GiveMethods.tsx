"use client";
import { useRef, useState } from "react";
import Icon, { type IconName } from "@/components/ui/Icon";
import type { SUPPORT_DETAILS } from "@/lib/support";

type Details = typeof SUPPORT_DETAILS;
export type GiveDict = Record<
  | "methodsLabel" | "toProvide" | "copy" | "copied" | "stepsTitle" | "reference"
  | "mmTitle" | "mmShort" | "mmText" | "mmStep1" | "mmStep2" | "mmStep3" | "mmNumber" | "mmName"
  | "bankTitle" | "bankShort" | "bankText" | "bankName" | "accountName" | "accountNumber" | "iban" | "swift" | "monthlyHint"
  | "onlineTitle" | "onlineShort" | "onlineText" | "cardCta" | "paypalCta" | "soon"
  | "onsiteTitle" | "onsiteShort" | "onsiteText" | "onsiteAddress" | "onsiteSchedule", string>;

type Method = "mobile" | "bank" | "online" | "onsite";

// Moyens de don en onglets (motif ARIA tablist). Aucune valeur n'est inventee : un champ vide affiche « A communiquer ».
export default function GiveMethods({ t, details }: { t: GiveDict; details: Details }) {
  const methods: { id: Method; icon: IconName; title: string; short: string }[] = [
    { id: "mobile", icon: "phone", title: t.mmTitle, short: t.mmShort },
    { id: "bank", icon: "bank", title: t.bankTitle, short: t.bankShort },
    { id: "online", icon: "card", title: t.onlineTitle, short: t.onlineShort },
    { id: "onsite", icon: "pin", title: t.onsiteTitle, short: t.onsiteShort },
  ];
  const [active, setActive] = useState<Method>("mobile");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const k = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!k) return;
    e.preventDefault();
    const n = (i + k + methods.length) % methods.length;
    setActive(methods[n].id);
    tabs.current[n]?.focus();
  };

  return (
    <div className="give">
      <div className="give-tabs" role="tablist" aria-label={t.methodsLabel} aria-orientation="vertical">
        {methods.map((m, i) => (
          <button key={m.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`give-tab-${m.id}`} aria-controls={`give-panel-${m.id}`}
            aria-selected={active === m.id} tabIndex={active === m.id ? 0 : -1} onClick={() => setActive(m.id)} onKeyDown={(e) => onKey(e, i)}>
            <span className="gt-icon"><Icon name={m.icon} size={20} /></span>
            <span className="gt-text"><strong>{m.title}</strong><small>{m.short}</small></span>
          </button>
        ))}
      </div>

      {methods.map((m) => (
        <div key={m.id} className="give-panel" role="tabpanel" id={`give-panel-${m.id}`} aria-labelledby={`give-tab-${m.id}`} hidden={active !== m.id} tabIndex={0}>
          {m.id === "mobile" && (
            <>
              <h3>{t.mmTitle}</h3>
              <p className="gp-lede">{t.mmText}</p>
              <ul className="gp-accounts">
                {details.mobileMoney.map((a) => (
                  <li key={a.provider}>
                    <span className="gp-provider">{a.provider}</span>
                    <dl className="gp-acc-fields">
                      <Field label={t.mmNumber} value={a.number} t={t} />
                      <Field label={t.mmName} value={a.name} t={t} />
                    </dl>
                  </li>
                ))}
              </ul>
              <Steps title={t.stepsTitle} steps={[t.mmStep1, t.mmStep2, t.mmStep3]} />
              <dl className="gp-ref"><Field label={t.reference} value={details.reference} t={t} wide /></dl>
            </>
          )}
          {m.id === "bank" && (
            <>
              <h3>{t.bankTitle}</h3>
              <p className="gp-lede">{t.bankText}</p>
              <dl className="gp-fields">
                <Field label={t.bankName} value={details.bank.bankName} t={t} />
                <Field label={t.accountName} value={details.bank.accountName} t={t} />
                <Field label={t.accountNumber} value={details.bank.accountNumber} t={t} />
                <Field label={t.iban} value={details.bank.iban} t={t} />
                <Field label={t.swift} value={details.bank.swift} t={t} />
                <Field label={t.reference} value={details.reference} t={t} />
              </dl>
              <p className="gp-hint"><Icon name="calendar" size={16} /> {t.monthlyHint}</p>
            </>
          )}
          {m.id === "online" && (
            <>
              <h3>{t.onlineTitle}</h3>
              <p className="gp-lede">{t.onlineText}</p>
              <div className="gp-cta">
                <PayLink href={details.online.cardUrl} label={t.cardCta} soon={t.soon} icon="card" />
                <PayLink href={details.online.paypalUrl} label={t.paypalCta} soon={t.soon} icon="globe" ghost />
              </div>
              <p className="gp-hint"><Icon name="lock" size={16} /> {t.onlineShort}</p>
            </>
          )}
          {m.id === "onsite" && (
            <>
              <h3>{t.onsiteTitle}</h3>
              <p className="gp-lede">{t.onsiteText}</p>
              <dl className="gp-fields">
                <Field label={t.onsiteAddress} value={details.onsite.address} t={t} copyable={false} />
                <Field label={t.onsiteSchedule} value={details.onsite.schedule} t={t} copyable={false} />
              </dl>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function Field({ label, value, t, wide, copyable = true }: { label: string; value: string | null; t: GiveDict; wide?: boolean; copyable?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (!value) return;
    try { await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* presse-papiers indisponible */ }
  };
  return (
    <div className={`gp-field${wide ? " wide" : ""}`}>
      <dt>{label}</dt>
      <dd>
        {value ? <span className="gp-value">{value}</span> : <span className="gp-pending">{t.toProvide}</span>}
        {value && copyable && (
          <button type="button" className="gp-copy" onClick={copy} aria-label={`${t.copy} : ${label}`}>
            <Icon name={copied ? "check" : "copy"} size={15} /> <span aria-live="polite">{copied ? t.copied : t.copy}</span>
          </button>
        )}
      </dd>
    </div>
  );
}

function Steps({ title, steps }: { title: string; steps: string[] }) {
  return (
    <div className="gp-steps">
      <p className="gp-label">{title}</p>
      <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
    </div>
  );
}

function PayLink({ href, label, soon, icon, ghost }: { href: string | null; label: string; soon: string; icon: IconName; ghost?: boolean }) {
  if (!href) return <span className={`btn${ghost ? " ghost" : ""} is-soon`} aria-disabled="true"><Icon name={icon} size={16} /> {label}<small>{soon}</small></span>;
  return <a className={`btn${ghost ? " ghost" : ""}`} href={href} target="_blank" rel="noopener noreferrer"><Icon name={icon} size={16} /> {label}</a>;
}
