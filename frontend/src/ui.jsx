// Small pieces shared by every view: status icons, switches, collapsible sections, forms and date helpers.
import { Component, useState } from "react";

export const ROLE_LABEL = {
  "care-manager": "Care manager",
  "food-partner": "Food partner",
  patient: "Patient",
  admin: "Admin",
  demo: "Full demo",
};

export const STATUS_WORD = { offered: "Offered", sent: "Sent", rematched: "Rematched", picked_up: "Picked up", couldnt_fill: "Couldn't fill" };
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const DIET_LIMITS = ["low potassium", "low phosphorus", "low sodium", "fluid limit", "diabetes-friendly"];

export const when = (iso) => new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
export const shortDate = (iso) => new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString([], { month: "short", day: "numeric" });
export const timeOf = (iso) => new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Status is always an icon and a word, never color alone.
export function StatusIcon({ status, size = 15 }) {
  const s = size, r = s / 2 - 1.25, c = s / 2;
  const common = { width: s, height: s, viewBox: `0 0 ${s} ${s}`, "aria-hidden": true, className: `status-icon status-${status}` };
  if (status === "offered") return <svg {...common}><circle cx={c} cy={c} r={r} fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
  if (status === "sent") return <svg {...common}><circle cx={c} cy={c} r={r} fill="none" stroke="currentColor" strokeWidth="1.5" /><path d={`M${c} ${c - r} A${r} ${r} 0 0 0 ${c} ${c + r} Z`} fill="currentColor" /></svg>;
  if (status === "rematched") return (
    <svg {...common}><circle cx={c} cy={c} r={c} fill="var(--sign)" />
      <path d={`M${c + 3} ${c - 2.2} A3.4 3.4 0 1 0 ${c + 3.2} ${c + 1.2}`} fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
      <path d={`M${c + 3.6} ${c - 4.4} L${c + 3.3} ${c - 1.8} L${c + 0.9} ${c - 2.4}`} fill="none" stroke="#fff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (status === "picked_up") return <svg {...common}><circle cx={c} cy={c} r={c} fill="var(--line)" /><path d={`M${c - 3.4} ${c + 0.2} L${c - 1} ${c + 2.6} L${c + 3.6} ${c - 2.4}`} fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  if (status === "couldnt_fill") return <svg {...common}><rect x="1" y="1" width={s - 2} height={s - 2} rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d={`M${c - 2.8} ${c - 2.8} L${c + 2.8} ${c + 2.8} M${c + 2.8} ${c - 2.8} L${c - 2.8} ${c + 2.8}`} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>;
  return null;
}
export const Status = ({ status, size }) => (
  <span className={`status status-word-${status}`}><StatusIcon status={status} size={size} /> {STATUS_WORD[status]}</span>
);

// An on/off switch with its state written next to it.
export function Switch({ checked, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={`switch ${checked ? "on" : ""}`} disabled={disabled} onClick={() => onChange(!checked)}>
      <span className="switch-track"><span className="switch-knob" /></span>
      <span className="switch-word">{checked ? "Yes" : "No"}</span>
    </button>
  );
}

// A section that opens and closes, built on <details> so it works with a keyboard and screen readers.
export function Collapsible({ title, note, children, className = "", defaultOpen = false }) {
  return (
    <details className={`collapsible ${className}`} open={defaultOpen || undefined}>
      <summary><span className="collapsible-title">{title}</span>{note && <span className="collapsible-note">{note}</span>}</summary>
      <div className="collapsible-body">{children}</div>
    </details>
  );
}

// A phone-sized screen for the food partner app and the patient card. On a real phone it fills the screen.
export const PhoneFrame = ({ children, label }) => (
  <div className="phone" role="region" aria-label={label}>
    <div className="phone-screen">{children}</div>
  </div>
);

// A simple labeled form; the values come back as an object of strings.
export function Form({ fields, submitLabel, onSubmit, className = "" }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSaving(true);
    setError("");
    try {
      await onSubmit(Object.fromEntries(new FormData(form)));
      form.reset();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }
  return (
    <form className={`form ${className}`} onSubmit={handleSubmit}>
      {fields.map(([name, label, type, opts = {}]) => (
        <label key={name} className={opts.full || type === "textarea" ? "full" : ""}>
          {label}
          {Array.isArray(type) ? (
            <select name={name} defaultValue={opts.defaultValue}>
              {type.map((option) => <option key={option}>{option}</option>)}
            </select>
          ) : type === "textarea" ? (
            <textarea name={name} rows={2} placeholder={opts.placeholder} required={!opts.optional} />
          ) : (
            <input name={name} type={type} step={type === "number" ? "any" : undefined} defaultValue={opts.defaultValue} placeholder={opts.placeholder} required={!opts.optional} />
          )}
        </label>
      ))}
      {error && <p className="error">{error}</p>}
      <button disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
    </form>
  );
}

// Answers to the after-pickup survey, as the patient sees them and as staff read them.
export const PICKUP_EASE_LABEL = { easy: "Easy", manageable: "Manageable", hard: "Hard" };
export const COOKING_LABEL = { easy: "Easy to make", some: "Some of it was hard to make", hard: "Too hard to make", none: "It didn't need cooking" };
export const HELPFUL_LABEL = { alot: "Yes, a lot", some: "Some", no: "Not really" };
export const RATING_LABEL = { 4: "Great", 3: "Good", 2: "Okay", 1: "Not good" };
export const RIDE_LABEL = { own: "I had my own way there", someone: "Family or a friend gave me a ride", program: "The clinic or my health plan gave me a ride", none: "I didn't have a ride" };
export const RIDE_NEXT_LABEL = { yes: "Yes", no: "No", unsure: "Not sure" };

// Catches a screen that fails to draw, so one broken screen shows a message instead of a blank page.
export class ScreenGuard extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error("TrueMatch screen error:", error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="page">
        <p className="error">This screen couldn't load. If the site was just updated, click Reset demo at the top, then reload the page. If it keeps happening, the backend may need its CloudShell deploy.</p>
        <button className="quiet" onClick={() => location.reload()}>Reload the page</button>
      </main>
    );
  }
}

// Tells the demo guide a step happened (see App.jsx).
export const guideStep = (n) => window.dispatchEvent(new CustomEvent("tm:guide", { detail: n }));
