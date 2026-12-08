// Plan or clinic: the care manager's home. Who needs attention, the patient list, and one patient's details,
// matches and referral.
import { useEffect, useRef, useState } from "react";
import { api } from "./api.js";
import {
  Status, StatusIcon, Switch, Collapsible, Form, DAYS, DIET_LIMITS, STATUS_WORD, plural, when, shortDate, guideStep,
  PICKUP_EASE_LABEL, COOKING_LABEL, HELPFUL_LABEL, RATING_LABEL, RIDE_LABEL, RIDE_NEXT_LABEL,
} from "./ui.jsx";
import Printout from "./Printout.jsx";

const ACTION = { offered: "Match", sent: "Check", rematched: "Check", picked_up: "Check", couldnt_fill: "Rematch" };
const ATTENTION_ICON = { noResponse: "!", rematched: "↻", noMatch: "✕", labs: "↗", weight: "⚖" };

export default function Clinic({ selectedId, onSelect, guide }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const refresh = () => api("/patients")
    .then((d) => (Array.isArray(d?.patients) ? setData(d) : setError("The backend is an older version than the website. Run the CloudShell deploy, then click Reset demo.")))
    .catch((e) => setError(e.message));
  useEffect(() => { refresh(); }, []);

  const q = query.trim().toLowerCase();
  const shown = (data?.patients ?? []).filter((p) => !q || p.firstName?.toLowerCase().startsWith(q) || p.lastName?.toLowerCase().startsWith(q) || p.name.toLowerCase().includes(q));

  return (
    <main className="page clinic">
      <div className="page-head">
        <h1>Plan or clinic</h1>
        <p className="page-meta">Care manager or dietitian{data ? ` · Today is ${data.weekday}` : ""}</p>
      </div>
      {error && <p className="error">{error}</p>}

      <section aria-labelledby="attention-title">
        <h2 id="attention-title" className="label">Needs attention</h2>
        {data && data.attention.length === 0 && <p className="muted">Nothing needs attention.</p>}
        <div className="attention">
          {data?.attention.map((g) => (
            <button key={g.key} className="attention-card" onClick={() => onSelect(g.patients[0].id)}>
              <span className={`attention-icon attention-${g.key}`} aria-hidden="true">{ATTENTION_ICON[g.key]}</span>
              <span>
                <strong>{g.patients[0].name}{g.patients.length > 1 ? ` and ${g.patients.length - 1} more` : ""}</strong>
                <span className="attention-label">{g.label}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <div className="clinic-grid">
        <aside className="patient-list card" aria-label="Patients">
          <div className="list-head">
            <h2 className="label">Patients ({data?.patients.length ?? "…"})</h2>
            <label className="search">
              <span className="sr-only">Search patients by first or last name</span>
              <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name" />
            </label>
          </div>
          <ul>
            {shown.map((p) => (
              <li key={p.id} className={p.id === selectedId ? "selected" : ""}>
                <button className="row-name" onClick={() => onSelect(p.id)} aria-current={p.id === selectedId || undefined}>
                  <strong>{p.name}</strong>
                  <span className="row-status"><Status status={p.status} size={13} />{p.feedback && <span className="tag tag-feedback">Feedback</span>}</span>
                </button>
                <button className="row-action" onClick={() => onSelect(p.id)}>{ACTION[p.status]}</button>
              </li>
            ))}
            {data && shown.length === 0 && <li className="muted empty">No one matches “{query}”.</li>}
          </ul>
          <Collapsible title="+ Add a patient" className="add-patient">
            <AddPatient onAdded={async (p) => { await refresh(); onSelect(p.id); }} />
          </Collapsible>
        </aside>

        <section className="detail card" aria-live="polite">
          {selectedId
            ? <PatientDetail key={selectedId} id={selectedId} onChanged={refresh} guide={guide} />
            : <p className="muted pick">Pick a patient from the list.</p>}
        </section>
      </div>
    </main>
  );
}

function PatientDetail({ id, onChanged, guide }) {
  const [p, setP] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [printing, setPrinting] = useState(false);

  useEffect(() => { api(`/patients/${id}`).then(setP).catch((e) => setError(e.message)); }, [id]);
  // Step 4 of the demo guide: back on Plan or clinic after the partner confirmed pickup.
  useEffect(() => { if (p?.status === "picked_up" && guide?.[2]) guideStep(4); }, [p?.status]);

  async function update(path, body) {
    setBusy(true); setError("");
    try {
      const next = await api(`/patients/${id}/${path}`, body);
      setP(next);
      onChanged();
      return next;
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  const profile = (body) => update("profile", body);
  async function send(partnerId, anyway = false) {
    const next = await update("send", { partnerId, anyway });
    if (next) guideStep(1);
  }

  if (error && !p) return <p className="error">{error}</p>;
  if (!p) return <p className="muted pick">Loading…</p>;
  const first = p.firstName;
  return (
    <>
      <div className="detail-head">
        <h2>{p.name} <span className="detail-where">ZIP {p.zip} · {p.town}</span></h2>
        <Status status={p.status} />
      </div>

      <div className="profile-strip">
        <DietLimits limits={p.dietLimits} onChange={(dietLimits) => profile({ dietLimits })} disabled={busy} />
        <div className="field">
          <span className="label">Treatment days <span className="hint">· tap to change</span></span>
          <div className="day-chips" role="group" aria-label="Treatment days">
            {DAYS.map((d) => {
              const on = p.treatmentDays.includes(d);
              return <button key={d} aria-pressed={on} disabled={busy} onClick={() => profile({ treatmentDays: on ? p.treatmentDays.filter((x) => x !== d) : [...p.treatmentDays, d] })}>{d}</button>;
            })}
          </div>
        </div>
        <div className="field">
          <span className="label">Prefers</span>
          <div className="mini-toggle" role="group" aria-label="Prefers pickup or delivery">
            {["pickup", "delivery"].map((m) => <button key={m} aria-pressed={p.prefers === m} disabled={busy} onClick={() => profile({ prefers: m })}>{m === "pickup" ? "Pickup" : "Delivery"}</button>)}
          </div>
        </div>
        <div className="field">
          <span className="label">Meal benefit <span className="hint">· Medicaid or Medicare</span></span>
          <Switch checked={p.mealBenefit} onChange={(v) => profile({ mealBenefit: v })} label="Meal benefit" disabled={busy} />
        </div>
        <div className="field">
          <span className="label">Share food list <span className="hint">· with food partner</span></span>
          <Switch checked={p.shareList} onChange={(v) => profile({ shareList: v })} label="Share food list with food partner" disabled={busy} />
        </div>
      </div>
      {error && <p className="error">{error}</p>}

      {p.feedback && <p className="feedback-banner"><strong>{first} told us:</strong> {p.feedback.answer}.{p.feedback.rematchedTo ? ` TrueMatch sent a new referral to ${p.feedback.rematchedTo}.` : ""}</p>}

      {p.referral && <ReferralBox p={p} onPrint={() => setPrinting(true)} onChange={setP} />}

      {p.matches.length > 0 && (
        <section className="matches">
          <h3>Top matches</h3>
          <p className="muted">Offer these to {first}.</p>
          <ol className="match-list">
            {p.matches.map((m, i) => (
              <li key={m.partnerId} className={`match-card ${i === 0 ? "top" : ""}`}>
                <span className="rank" aria-label={`Match ${i + 1}`}>{i + 1}</span>
                <MatchBody m={m} />
                {i === 0 && <button className="send" disabled={busy} onClick={() => send(m.partnerId)}>Send</button>}
              </li>
            ))}
          </ol>
        </section>
      )}

      {(p.status === "offered" || p.status === "couldnt_fill") && p.matches.length === 0 && (
        <section className="matches">
          <h3>No partner fits</h3>
          <p className="notice">No partner fits all of {first}'s needs. These are the closest options. Talk them over with the patient before sending.</p>
          {p.closest.length === 0 && <p className="muted">Nothing is close. Check with {first}'s health plan for a meal benefit or other food help.</p>}
          <ol className="match-list">
            {p.closest.map((m, i) => (
              <li key={m.partnerId} className="match-card">
                <span className="rank">{i + 1}</span>
                <div className="match-body">
                  <MatchBody m={m} />
                  <p className="misses"><strong>Misses:</strong> {m.misses.join(" · ")}</p>
                  {m.workarounds.map((w) => <p key={w} className="workaround">{w}</p>)}
                </div>
                <button className="quiet send" disabled={busy} onClick={() => send(m.partnerId, true)}>Send anyway</button>
              </li>
            ))}
          </ol>
        </section>
      )}

      <Collapsible title="Why other partners didn't match" className="plain">
        {p.excluded.length === 0 ? <p className="muted">Every partner fits.</p> : (
          <ul className="excluded">
            {p.excluded.map((x) => <li key={x.partnerId}><strong>{x.name}</strong><span>{x.reasons.join(" · ")}</span></li>)}
          </ul>
        )}
      </Collapsible>

      <Collapsible title="What to pick" note={`Choose and Skip lists for ${p.name}`} className="card-like">
        <FoodListEditor p={p} onEdit={(body) => update("list", body)} busy={busy} />
      </Collapsible>

      <Labs labs={p.labs} />

      <Collapsible title="Diagnoses and health plan" note="Suggests diet limits and a meal benefit" className="card-like">
        <Health p={p} onSave={(body) => update("health", body)} onApply={profile} busy={busy} />
      </Collapsible>
      <Collapsible title="Contact and texts" note={p.textsOk === "Yes" ? `Texts to ${p.phone}` : "Texts off"} className="card-like">
        <Contact p={p} onSave={profile} />
      </Collapsible>
      <Collapsible title="Treatment sessions" note="Weights and blood pressure" className="card-like">
        <Sessions id={p.id} />
      </Collapsible>

      {printing && <Printout p={p} onClose={() => setPrinting(false)} />}
    </>
  );
}

function MatchBody({ m }) {
  return (
    <div className="match-info">
      <strong className="match-name">{m.name}</strong>
      <span>{m.openLabel} · {m.mode === "delivery" ? "Delivery" : "Pickup"}</span>
      <span>{m.address} · {m.hours}{m.miles !== null ? ` · about ${m.miles} mi` : ""}</span>
      {m.eligibility && <span className="eligibility">{m.eligibility}</span>}
      {m.hasThisWeek && <span>Has this week: {m.hasThisWeek}</span>}
      <span><span className="tag">{m.type}{m.pantry ? " · use Choose/Skip" : ""}</span></span>
    </div>
  );
}

// The referral box: where it went, its code, and anything the care manager should know about it.
function ReferralBox({ p, onPrint, onChange }) {
  const r = p.referral;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const mode = r.mode === "delivery" ? "Delivery" : "Pickup";
  const title = r.status === "picked_up" ? <>Picked up · confirmed by {r.partnerName}</>
    : r.status === "sent" ? <>Sent to {r.partnerName}</>
    : r.status === "failed" ? <>Didn't work out · {r.partnerName}</>
    : <>Couldn't fill · {r.partnerName}</>;
  const rematchNote = r.rematch && (r.rematch.by === "patient"
    ? `Rematched automatically. ${r.rematch.reporter ?? p.firstName} reported “${r.rematch.reason}” at ${r.rematch.from}. The next best match, ${r.partnerName}, was sent a new code.`
    : `Rematched automatically. ${r.rematch.from} couldn't fill the referral. The next best match, ${r.partnerName}, was sent a new code.`);
  async function remind() {
    setBusy(true); setError("");
    try { onChange(await api(`/referrals/${r.id}/remind`, {})); } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return (
    <section className={`referral-box status-${r.status}`}>
      <p className="label">Referral</p>
      <h3>{title}</h3>
      <p>{r.day}, {r.hours} · {mode}.{r.status === "sent" ? " Waiting for the partner to confirm." : ""}{r.status === "couldnt_fill" ? " The partner couldn't fill it, and no other partner fits right now." : ""}{r.status === "failed" ? ` ${r.outcomeNote}. No other partner fits right now.` : ""}</p>
      {rematchNote && ["sent", "picked_up"].includes(r.status) && <p className="rematch-note"><StatusIcon status="rematched" size={13} /> {rematchNote}</p>}
      {r.tradeOff && <p className="tradeoff-note">Sent with a trade-off: {r.tradeOff.join(" · ")}.</p>}
      <p className="code-line">{r.code} · {r.sentLabel}</p>
      {r.status !== "couldnt_fill" && r.status !== "failed" && (
        <p className="print-row"><button className="quiet small-btn" onClick={onPrint}>⎙ Print</button> <span className="muted small">Paper copy for patients without a phone</span></p>
      )}
      {r.noResponse && <p className="warning-chip"><span aria-hidden="true">!</span> No partner response in {r.noResponse} days</p>}
      {r.survey && <SurveySummary survey={r.survey} />}
      {(r.messages.length > 0 || (r.status === "sent" && p.textsOk === "Yes")) && (
        <div className="texts">
          <details>
            <summary>Texts ({r.messages.length}){r.comingConfirmed && r.status === "sent" ? <span className="tag">Said they'll be there</span> : null}</summary>
            <TextThread messages={r.messages} />
          </details>
          {r.status === "sent" && p.textsOk === "Yes" && <button className="quiet small-btn" disabled={busy} onClick={remind}>{busy ? "Sending…" : "Text a reminder"}</button>}
          {error && <p className="error">{error}</p>}
        </div>
      )}
    </section>
  );
}

export function TextThread({ messages, viewer = "staff" }) {
  if (!messages?.length) return <p className="muted small">No texts yet.</p>;
  return (
    <ol className="thread">
      {messages.map((m) => (
        <li key={m.id} className={`bubble from-${m.from}`}>
          <span className="bubble-who">{m.from === "patient" ? (viewer === "patient" ? "You replied" : "Patient replied") : "TrueMatch text"} · {when(m.at)}</span>
          {m.body}
        </li>
      ))}
    </ol>
  );
}

function SurveySummary({ survey }) {
  const rows = [
    ["Getting the food", PICKUP_EASE_LABEL[survey.pickupEase], survey.pickupEase === "hard"],
    ["Cooking it", COOKING_LABEL[survey.cooking], ["some", "hard"].includes(survey.cooking)],
    ["Helped their diet", HELPFUL_LABEL[survey.helpful], survey.helpful === "no"],
    ["Pickup overall", RATING_LABEL[survey.rating], survey.rating === 1],
    ["How they got there", RIDE_LABEL[survey.ride], survey.ride === "none"],
    ["Ride next time", RIDE_NEXT_LABEL[survey.needsRideNext], survey.needsRideNext === "yes"],
  ].filter(([, a]) => a);
  return (
    <div className="survey-summary">
      <p><strong>Patient survey</strong> <span className="muted small">{shortDate(survey.at)}</span></p>
      <dl>{rows.map(([q, a, flag]) => <div key={q} className={flag ? "flag" : ""}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
      {survey.comment && <p className="notes">“{survey.comment}”</p>}
    </div>
  );
}

function DietLimits({ limits, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState("");
  return (
    <div className="field diet">
      <span className="label">Diet limits</span>
      <p className="diet-text">{limits.length ? limits.join(", ") : "None set"}
        <button className="link-btn add" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{open ? "Done" : "+ Add"}</button>
      </p>
      {open && (
        <div className="limit-editor">
          <ul className="limit-chips">
            {limits.map((l) => <li key={l}>{l}<button aria-label={`Remove ${l}`} disabled={disabled} onClick={() => onChange(limits.filter((x) => x !== l))}>×</button></li>)}
          </ul>
          <div className="limit-options">
            {DIET_LIMITS.filter((l) => !limits.includes(l)).map((l) => <button key={l} className="quiet small-btn" disabled={disabled} onClick={() => onChange([...limits, l])}>+ {l}</button>)}
          </div>
          <form className="inline-add" onSubmit={(e) => { e.preventDefault(); if (custom.trim()) { onChange([...limits, custom.trim().toLowerCase()]); setCustom(""); } }}>
            <label className="sr-only" htmlFor="custom-limit">Custom limit</label>
            <input id="custom-limit" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Type a custom limit" />
            <button className="quiet small-btn" disabled={disabled}>Add</button>
          </form>
        </div>
      )}
    </div>
  );
}

function FoodListEditor({ p, onEdit, busy }) {
  return (
    <>
      <div className="food-columns">
        {[["choose", "Choose", "✓"], ["skip", "Skip", "✕"]].map(([key, label, mark]) => (
          <FoodColumn key={key} title={label} mark={mark} kind={key} items={p.lists[key]} busy={busy}
            onRemove={(item) => onEdit({ list: key, action: "remove", item })} onAdd={(item) => onEdit({ list: key, action: "add", item })} />
        ))}
      </div>
      <p className="muted small">Changes show on the patient card, the food partner screen and the printout.
        {p.canUndo && <> <button className="link-btn" disabled={busy} onClick={() => onEdit({ action: "undo" })}>Undo last change</button></>}
      </p>
    </>
  );
}
function FoodColumn({ title, mark, kind, items, onRemove, onAdd, busy }) {
  const [value, setValue] = useState("");
  return (
    <div className={`food-col food-${kind}`}>
      <h4><span className="mark" aria-hidden="true">{mark}</span> {title}</h4>
      <ul>
        {items.map((item) => <li key={item}><span>{item}</span><button className="round" aria-label={`Remove ${item} from ${title}`} disabled={busy} onClick={() => onRemove(item)}>−</button></li>)}
      </ul>
      <form className="round-add" onSubmit={(e) => { e.preventDefault(); if (value.trim()) { onAdd(value.trim()); setValue(""); } }}>
        <label className="sr-only" htmlFor={`add-${kind}`}>Add to {title}</label>
        <input id={`add-${kind}`} value={value} onChange={(e) => setValue(e.target.value)} placeholder="Add a food" />
        <button className="round dark" aria-label={`Add to ${title}`} disabled={busy}>+</button>
      </form>
    </div>
  );
}

const LAB_INFO = {
  potassium: ["Potassium", "mEq/L", 3.5, 5.0],
  phosphorus: ["Phosphorus", "mg/dL", 3.5, 5.5],
  albumin: ["Albumin", "g/dL", 3.5, 5.0],
  weightGain: ["Weight gain between treatments", "avg % of dry weight · limit 3.0%", null, 3.0],
};
function Labs({ labs }) {
  const inRange = (key, v) => { const [, , lo, hi] = LAB_INFO[key]; return v !== null && v !== undefined && (lo === null || v >= lo) && v <= hi; };
  const fmt = (key, v) => (v === null || v === undefined ? "not yet" : key === "weightGain" ? `${v}%` : v);
  const line = (key, v, label, notYet) => (
    <span className={`lab-state ${v === null || v === undefined ? "none" : inRange(key, v) ? "in" : "out"}`}>
      <span className="dot" aria-hidden="true" />{label}: {v === null || v === undefined ? notYet : inRange(key, v) ? "in range" : "out of range"}
    </span>
  );
  return (
    <section className="labs">
      <h3>Labs and weight gain: before and after</h3>
      <div className="lab-grid">
        {Object.keys(LAB_INFO).map((key) => {
          const [before, after] = labs[key] ?? [null, null];
          const [label, unit, lo, hi] = LAB_INFO[key];
          return (
            <div key={key} className="lab-card">
              <p className="lab-name">{label} <span className="muted">{unit}</span></p>
              <p className="lab-values"><span className="before">{fmt(key, before)}</span> → <strong>{fmt(key, after)}</strong></p>
              {line(key, before, "Before", "not measured")}
              {line(key, after, "After", key === "weightGain" ? "not measured yet" : "not drawn yet")}
              <span className="muted small">Target {lo === null ? `at most ${hi}%` : `${lo}–${hi}`}</span>
            </div>
          );
        })}
      </div>
      <p className="muted small">Before = week 0. After = week 4. Weight gain = weekly average of (weight before treatment − weight after the last one). Ranges and limits set by the care team (illustrative).</p>
    </section>
  );
}

const CONDITION_LABEL = { dialysis: "Kidney failure on dialysis", diabetes: "Diabetes", hypertension: "High blood pressure", cholesterol: "High cholesterol" };
const PLAN_TYPES = ["Medicare Advantage", "Medicaid", "Medicare", "Commercial", "None or unknown"];
const BENEFIT_LABEL = { meals: "Medically tailored meals", box: "Healthy food box", card: "Grocery allowance card" };
function Health({ p, onSave, onApply, busy }) {
  const h = p.health ?? { conditions: [], plan: {} };
  const s = p.suggestions;
  function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    onSave({ conditions: f.getAll("conditions"), planName: f.get("planName"), planType: f.get("planType"), benefits: f.getAll("benefits") });
  }
  return (
    <>
      {s && (s.limitsToAdd.length > 0 || s.benefit || s.planHelp.length > 0) && (
        <div className="suggestions">
          {s.limitsToAdd.length > 0 && <p>Diagnoses suggest adding: <strong>{s.limitsToAdd.join(", ")}</strong>. <button className="quiet small-btn" disabled={busy} onClick={() => onApply({ dietLimits: [...p.dietLimits, ...s.limitsToAdd] })}>Add to diet limits</button></p>}
          {s.benefit && <p>The plan lists medically tailored meals. <button className="quiet small-btn" disabled={busy} onClick={() => onApply({ mealBenefit: true })}>Turn on meal benefit</button></p>}
          {s.planHelp.map((t) => <p key={t} className="muted small">{t}</p>)}
        </div>
      )}
      <form className="health-form" onSubmit={submit} key={JSON.stringify(h)}>
        <fieldset><legend>Diagnoses</legend>
          {Object.entries(CONDITION_LABEL).map(([k, l]) => <label key={k} className="check"><input type="checkbox" name="conditions" value={k} defaultChecked={h.conditions.includes(k)} /> {l}</label>)}
        </fieldset>
        <fieldset><legend>Health plan</legend>
          <label>Plan name <input name="planName" defaultValue={h.plan?.name ?? ""} placeholder="Optional" /></label>
          <label>Plan type <select name="planType" defaultValue={h.plan?.type ?? "None or unknown"}>{PLAN_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
          {Object.entries(BENEFIT_LABEL).map(([k, l]) => <label key={k} className="check"><input type="checkbox" name="benefits" value={k} defaultChecked={h.plan?.benefits?.includes(k)} /> {l}</label>)}
        </fieldset>
        <button disabled={busy}>Save diagnoses and plan</button>
      </form>
      <p className="muted small">General guidance from diagnoses. The care team and a renal dietitian set each patient's real limits.</p>
    </>
  );
}

function Contact({ p, onSave }) {
  return (
    <>
      <Form key={`${p.phone}-${p.textsOk}-${p.patientEmail}`}
        fields={[
          ["phone", "Mobile phone", "tel", { optional: true, defaultValue: p.phone ?? "", placeholder: "(252) 555-0123" }],
          ["textsOk", "Patient agreed to pickup texts", ["No", "Yes"], { defaultValue: p.textsOk }],
          ["patientEmail", "Email for the patient's own login", "email", { optional: true, defaultValue: p.patientEmail ?? "", placeholder: "Optional" }],
          ["dryWeightKg", "Dry weight (kg), for session alerts", "number", { optional: true, defaultValue: p.dryWeightKg ?? "" }],
        ]}
        submitLabel="Save contact"
        onSubmit={async (v) => { const r = await onSave(v); if (!r) throw new Error("Couldn't save. Check the phone number."); }}
      />
      <p className="muted small">Texts give the place, day and code, and take 1, 2 or STOP. They never mention diagnoses or diet.</p>
    </>
  );
}

function Sessions({ id }) {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api(`/patients/${id}/sessions`).then(setList).catch((e) => setError(e.message)); }, [id]);
  return (
    <>
      {error && <p className="error">{error}</p>}
      {list?.length === 0 && <p className="muted">No sessions logged yet.</p>}
      {list?.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Weight before → after (kg)</th><th>Removed</th><th>BP before → after</th><th>Minutes</th><th>Alerts</th></tr></thead>
            <tbody>{list.map((s) => (
              <tr key={s.recordedAt}><td>{shortDate(s.recordedAt)}</td><td>{s.preWeightKg} → {s.postWeightKg}</td><td>{s.fluidRemovedKg} kg</td><td>{s.preSystolic} → {s.postSystolic}</td><td>{s.minutes}</td><td>{s.alerts.length ? <span className="alert-text">{s.alerts.join(", ")}</span> : "—"}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
      <h4>Log a session</h4>
      <Form
        fields={[["preWeightKg", "Weight before (kg)", "number"], ["postWeightKg", "Weight after (kg)", "number"], ["preSystolic", "Systolic BP before", "number"], ["postSystolic", "Systolic BP after", "number"], ["minutes", "Treatment time (min)", "number"], ["notes", "Notes", "textarea", { optional: true }]]}
        submitLabel="Save session"
        onSubmit={async (v) => { const s = await api(`/patients/${id}/sessions`, v); setList((l) => [s, ...(l ?? [])]); }}
      />
    </>
  );
}

function AddPatient({ onAdded }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const form = useRef(null);
  async function submit(e) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError("");
    try {
      const p = await api("/patients", {
        firstName: f.get("firstName"), lastName: f.get("lastName"), zip: f.get("zip"),
        treatmentDays: f.get("days") === "Tue/Thu/Sat" ? ["Tue", "Thu", "Sat"] : ["Mon", "Wed", "Fri"],
        dietLimits: f.getAll("limits"), prefers: f.get("prefers"), mealBenefit: f.get("benefit") === "on",
        phone: f.get("phone"), textsOk: f.get("textsOk") === "on" ? "Yes" : "No",
      });
      form.current.reset();
      onAdded(p);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return (
    <form ref={form} className="add-form" onSubmit={submit}>
      <label>First name <input name="firstName" required /></label>
      <label>Last name <input name="lastName" required /></label>
      <label>ZIP <input name="zip" inputMode="numeric" pattern="\d{5}" required /></label>
      <label>Treatment days <select name="days"><option>Mon/Wed/Fri</option><option>Tue/Thu/Sat</option></select></label>
      <fieldset><legend>Diet limits</legend>{DIET_LIMITS.map((l) => <label key={l} className="check"><input type="checkbox" name="limits" value={l} /> {l}</label>)}</fieldset>
      <label>Prefers <select name="prefers"><option value="pickup">Pickup</option><option value="delivery">Delivery</option></select></label>
      <label className="check"><input type="checkbox" name="benefit" /> Has a Medicaid or Medicare meal benefit</label>
      <label>Mobile phone <input name="phone" type="tel" placeholder="Optional" /></label>
      <label className="check"><input type="checkbox" name="textsOk" /> Agreed to pickup texts</label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{busy ? "Adding…" : "Add patient"}</button>
      <p className="muted small">Made-up patients only until the HIPAA steps are done.</p>
    </form>
  );
}

export { STATUS_WORD, plural };
