// Shared by the account pages: account type names, dates and a simple form.
import { useState } from "react";

export const ROLE_LABEL = {
  "care-manager": "Care manager",
  "food-partner": "Food partner",
  patient: "Patient",
  admin: "Admin",
  demo: "Full demo",
};

export const when = (iso) => new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });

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
