import { useEffect, useState } from "react";

// A referral's stops, in order. "issue" and "cancelled" are side exits shown under the line.
export const STEPS = [
  ["referred", "Referred"],
  ["accepted", "Accepted"],
  ["packed", "Packed"],
  ["picked_up", "Picked up"],
  ["confirmed", "Confirmed"],
];
export const STATUS_LABEL = { ...Object.fromEntries(STEPS), confirmed: "Patient confirmed", issue: "Problem reported", cancelled: "Cancelled" };

// Patient survey wording. The server stores the keys.
export const RATING_LABEL = { 4: "Great", 3: "Good", 2: "Okay", 1: "Not good" };
export const RIDE_LABEL = {
  own: "I had my own way there",
  someone: "Family or a friend gave me a ride",
  program: "The clinic or my health plan gave me a ride",
  none: "I didn't have a ride",
};
export const RIDE_NEXT_LABEL = { yes: "Yes", no: "No", unsure: "Not sure" };
export const PICKUP_EASE_LABEL = { easy: "Easy", manageable: "Manageable", hard: "Hard" };
export const COOKING_LABEL = { easy: "Easy to make", some: "Some of it was hard to make", hard: "Too hard to make", none: "It didn't need cooking" };
export const HELPFUL_LABEL = { alot: "Yes, a lot", some: "Some", no: "Not really" };

// The patient's survey answers, one short line each, so a care manager can scan them. Answers that point to a
// problem (hard to get, too hard to cook, didn't help, no ride) are marked so they stand out.
export function SurveySummary({ survey }) {
  if (!survey) return null;
  const rows = [
    ["Getting the food", PICKUP_EASE_LABEL[survey.pickupEase], survey.pickupEase === "hard"],
    ["Cooking it", COOKING_LABEL[survey.cooking], ["some", "hard"].includes(survey.cooking)],
    ["Helped their diet", HELPFUL_LABEL[survey.helpful], survey.helpful === "no"],
    ["Pickup overall", RATING_LABEL[survey.rating], survey.rating === 1],
    ["How they got there", RIDE_LABEL[survey.ride], survey.ride === "none"],
    ["Ride next time", RIDE_NEXT_LABEL[survey.needsRideNext], survey.needsRideNext === "yes"],
  ].filter(([, answer]) => answer);
  return (
    <div className={`survey-summary ${survey.needsRideNext === "yes" ? "needs-ride" : ""}`}>
      <p><strong>Patient survey</strong> <span className="muted small">{shortDate(survey.at)}</span></p>
      <dl className="survey-answers">
        {rows.map(([q, answer, flag]) => <div key={q} className={flag ? "flag" : ""}><dt>{q}</dt><dd>{answer}</dd></div>)}
      </dl>
      {survey.comment && <p className="notes">"{survey.comment}"</p>}
    </div>
  );
}

export const ROLE_LABEL = {
  "care-manager": "Care manager",
  "food-partner": "Food partner",
  patient: "Patient",
  "transport-partner": "Transportation",
  admin: "Admin",
  demo: "Full demo",
};

export const when = (iso) => new Date(iso).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
export const shortDate = (iso) => new Date(iso).toLocaleDateString([], { month: "short", day: "numeric" });
export const firstName = (name = "") => name.split(" ")[0];

// Builds a form from a field list and passes the entered values to onSubmit.
// Each field is [name, label, type, options]. A list as the type makes a dropdown.
// options: { optional, defaultValue, placeholder, full } (full = spans the whole row)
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
            <input
              name={name}
              type={type}
              step={type === "number" ? "any" : undefined}
              defaultValue={opts.defaultValue}
              placeholder={opts.placeholder}
              required={!opts.optional}
            />
          )}
        </label>
      ))}
      {error && <p className="error">{error}</p>}
      <button disabled={saving}>{saving ? "Saving…" : submitLabel}</button>
    </form>
  );
}

// A referral drawn as a line with stops. Reached stops are filled; the current one is yellow.
export function Steps({ referral }) {
  const reached = {};
  for (const h of referral.history ?? []) reached[h.status] ??= h;
  const exit = ["issue", "cancelled"].includes(referral.status) ? reached[referral.status] : null;
  return (
    <div className="steps-wrap">
      <ol className="steps" aria-label={`Referral status: ${STATUS_LABEL[referral.status]}`}>
        {STEPS.map(([key, label]) => (
          <li key={key} className={[reached[key] && "done", referral.status === key && "current"].filter(Boolean).join(" ")}>
            <span className="stop-label">{label}</span>
            {reached[key] && <span className="stop-date">{shortDate(reached[key].at)}</span>}
          </li>
        ))}
      </ol>
      {exit && (
        <p className={`exit ${referral.status}`}>
          {STATUS_LABEL[referral.status]} {shortDate(exit.at)}
          {exit.note && <>: {exit.note}</>}
        </p>
      )}
    </div>
  );
}

// Two-step button for actions that are hard to undo, so a stray click doesn't fire them.
export function ConfirmButton({ label, confirmLabel, onConfirm, className = "" }) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!armed) return <button type="button" className={`quiet ${className}`} onClick={() => setArmed(true)}>{label}</button>;
  return (
    <span className="confirm-pair">
      <button type="button" className={`danger ${className}`} disabled={busy} onClick={async () => { setBusy(true); try { await onConfirm(); } finally { setBusy(false); setArmed(false); } }}>
        {busy ? "Working…" : confirmLabel}
      </button>
      <button type="button" className="quiet" onClick={() => setArmed(false)}>Keep it</button>
    </span>
  );
}

// ---- Medically tailored food. The server works out the food plan; these only show it. ----
export const CONDITION_LABEL = {
  dialysis: "Kidney failure on dialysis",
  diabetes: "Diabetes",
  hypertension: "High blood pressure",
  cholesterol: "High cholesterol",
};
export const BENEFIT_LABEL = { meals: "Medically tailored meals", box: "Healthy food box", card: "Grocery allowance card" };
export const PLAN_TYPES = ["Medicare Advantage", "Medicaid", "Medicare", "Commercial", "None or unknown"];

// Diet needs as small labels, for example "Low potassium". Never diagnoses.
export function DietTags({ diet, inline = false }) {
  if (!diet?.tags?.length) return null;
  const Wrap = inline ? "span" : "p";
  return (
    <Wrap className="diet-tags">
      {diet.tags.map((t) => <span key={t} className="diet-tag">{t}</span>)}
    </Wrap>
  );
}

// What to choose and what to limit, side by side, with any notes underneath.
export function FoodLists({ food, chooseTitle = "Choose more", limitTitle = "Limit" }) {
  return (
    <>
      <div className="food-lists">
        <div className="choose">
          <h4>{chooseTitle}</h4>
          <ul>{food.choose.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className="limit">
          <h4>{limitTitle}</h4>
          <ul>{food.limit.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </div>
      {food.notes?.map((n) => <p key={n} className="food-note">{n}</p>)}
    </>
  );
}

// ---- Texts on one pickup: what TrueMatch sent and the patient's 1, 2 or STOP replies. Not a chat. ----
export function MessageThread({ messages, viewer }) {
  if (!messages?.length) return <p className="muted small">No texts yet.</p>;
  const label = (m) => (m.from === "truematch" ? "TrueMatch text" : viewer === "patient" ? "You replied" : "Patient replied");
  return (
    <ol className="thread">
      {[...messages].sort((a, b) => a.at.localeCompare(b.at)).map((m) => (
        <li key={m.id} className={`msg from-${m.from}`}>
          <span className="msg-meta">{label(m)}, {when(m.at)}</span>
          <p>{m.body}</p>
        </li>
      ))}
    </ol>
  );
}

// ---- Getting the food home: during the dialysis visit, a ride to the pickup, or home delivery ----
export const DELIVERY_LABEL = { "dialysis-visit": "No ride needed", ride: "Ride to the pickup", "home-delivery": "Home delivery by a driver" };
export const TRANSPORT_PARTNERS = ["Demo Volunteer Drivers", "Demo Ride Service"];
export const COVERAGE = ["Health plan benefit", "Program or grant", "Volunteer, no cost"];
export const TRIP_STATUS_LABEL = { requested: "requested", scheduled: "scheduled", completed: "done", declined: "declined", cancelled: "cancelled" };

// One line saying how the food gets home, for any view. The ride object is already trimmed for that viewer by the server.
// With no trip arranged, it depends on the partner: boxes at the clinic go home after treatment, store and pantry
// pickups happen at the partner, and meal programs deliver.
export function GettingHome({ referral: r }) {
  const ride = r.ride && r.ride.status !== "cancelled" ? r.ride : null;
  if (!ride) {
    const plain = r.handoff === "home" ? "the partner delivers it to their home"
      : r.handoff === "partner" ? `they pick it up at ${r.pickupLocation}`
      : "they take it home after their dialysis visit";
    return <p className="getting-home">Getting home: {plain}</p>;
  }
  const what = ride.kind === "ride" ? "Ride to the pickup" : "Home delivery";
  return (
    <p className={`getting-home trip-${ride.status}`}>
      Getting home: {what} by {ride.partner}, {TRIP_STATUS_LABEL[ride.status]}{ride.when && ride.status !== "declined" ? ` for ${ride.when}` : ""}
    </p>
  );
}

// ---- Organizing long pages ----
// A section that opens and closes, with a one-line summary that stays visible when it's closed.
// It remembers whether you left it open (per section, in this browser), and listens for Expand all / Collapse all.
const remembered = (id) => { try { return localStorage.getItem(`tm:open:${id}`); } catch { return null; } };
const remember = (id, open) => { try { localStorage.setItem(`tm:open:${id}`, open ? "1" : "0"); } catch { /* storage off: just don't remember */ } };
export const setAllPanels = (open) => window.dispatchEvent(new CustomEvent("tm:panels", { detail: open }));

export function Panel({ id, title, summary, badge, defaultOpen = false, openSignal, className = "", children }) {
  const [open, setOpen] = useState(() => {
    const saved = id ? remembered(id) : null;
    return saved === null ? defaultOpen : saved === "1";
  });
  useEffect(() => {
    const all = (e) => setOpen(e.detail);
    window.addEventListener("tm:panels", all);
    return () => window.removeEventListener("tm:panels", all);
  }, []);
  useEffect(() => { if (openSignal) setOpen(true); }, [openSignal]); // something asked this panel to open (for example "New referral")
  return (
    <details className={`panel ${className}`} open={open} onToggle={(e) => { setOpen(e.currentTarget.open); if (id) remember(id, e.currentTarget.open); }}>
      <summary>
        <span className="panel-head">
          <span className="panel-title">{title}</span>
          {badge}
          {summary && <span className="panel-summary">{summary}</span>}
        </span>
      </summary>
      <div className="panel-body">{children}</div>
    </details>
  );
}

// A small colored label for where a referral stands.
export function StatusPill({ status }) {
  return <span className={`pill pill-${status}`}>{STATUS_LABEL[status]}</span>;
}

// Days since an ISO date, rounded down.
export const daysSince = (iso) => Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
