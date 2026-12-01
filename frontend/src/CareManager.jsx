import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "./api.js";
import {
  Form, Steps, ConfirmButton, SurveySummary, DietTags, FoodLists, MessageThread, GettingHome, Panel, StatusPill, setAllPanels, daysSince,
  DELIVERY_LABEL, TRANSPORT_PARTNERS, COVERAGE, STATUS_LABEL, CONDITION_LABEL, BENEFIT_LABEL, PLAN_TYPES, when, shortDate, firstName,
} from "./shared.jsx";
import Results from "./Results.jsx";

const CLINICS = ["Riverbend Dialysis Center", "Eastgate Kidney Care"];
const NEEDS = ["Renal-friendly food box", "Groceries for the household", "Fresh produce bag", "Ready-to-eat meals"];

const PATIENT_FIELDS = [
  ["name", "Full name", "text"],
  ["dob", "Date of birth", "date"],
  ["dryWeightKg", "Dry weight (kg)", "number"],
  ["householdSize", "People in household", "number", { defaultValue: 1 }],
  ["schedule", "Schedule", ["Mon/Wed/Fri", "Tue/Thu/Sat"]],
  ["access", "Access", ["Fistula", "Graft", "Catheter"]],
  ["clinic", "Clinic", CLINICS],
  ["community", "Community", ["City", "Rural"]],
  ["optedIn", "Opted in to food referrals", ["Yes", "No"]],
  ["patientEmail", "Patient's email for their own login", "email", { optional: true, placeholder: "Optional" }],
  ["phone", "Mobile phone for pickup texts", "tel", { optional: true, placeholder: "(919) 555-0123" }],
  ["textsOk", "Patient agreed to pickup texts", ["No", "Yes"]],
  ["address", "Home address (for rides and delivery)", "text", { optional: true, placeholder: "Street, city" }],
];

// These forms use labels; the server wants keys.
const deliveryKey = (label) => Object.entries(DELIVERY_LABEL).find(([, l]) => l === label)?.[0] ?? "dialysis-visit";
const TRANSPORT_FIELDS = [
  ["delivery", "How the food gets home", Object.values(DELIVERY_LABEL)],
  ["transportPartner", "Transportation partner (for a ride or delivery)", TRANSPORT_PARTNERS],
  ["coverage", "Who pays for the trip", COVERAGE],
];

const SESSION_FIELDS = [
  ["preWeightKg", "Weight before (kg)", "number"],
  ["postWeightKg", "Weight after (kg)", "number"],
  ["preSystolic", "Systolic BP before", "number"],
  ["postSystolic", "Systolic BP after", "number"],
  ["minutes", "Treatment time (min)", "number"],
  ["notes", "Notes", "textarea", { optional: true }],
];

const BEFORE_PICKUP = ["referred", "accepted", "packed"];
const IN_PROGRESS = [...BEFORE_PICKUP, "picked_up"];
const OPEN = [...IN_PROGRESS, "issue"]; // still needs something before it can close
const needWord = (n) => `${n} need${n === 1 ? "s" : ""} attention`;

// Why a referral needs the care manager's attention, or null. One short phrase, shown as a red badge.
function attention(r) {
  if (r.status === "issue") return "Problem reported";
  if (r.ride?.status === "declined" && BEFORE_PICKUP.includes(r.status)) return "Ride declined";
  if (r.status === "picked_up" && daysSince(r.history.at(-1).at) >= 3) return "Not confirmed for 3+ days";
  return null;
}

// Patients whose latest survey answer says they'll need a ride next time.
function needsRide(referrals) {
  const latest = {};
  for (const r of referrals.filter((x) => x.survey).sort((a, b) => a.survey.at.localeCompare(b.survey.at))) latest[r.patientId] = r;
  return new Set(Object.values(latest).filter((r) => r.survey.needsRideNext === "yes").map((r) => r.patientId));
}

export default function CareManager({ foodPartners = [] }) {
  const [tab, setTab] = useState("patients");
  return (
    <>
      <nav className="tabs" aria-label="Care manager pages">
        <button aria-pressed={tab === "patients"} onClick={() => setTab("patients")}>Patients and referrals</button>
        <button aria-pressed={tab === "results"} onClick={() => setTab("results")}>Results for partners</button>
      </nav>
      {tab === "patients" ? <Patients foodPartners={foodPartners} /> : <Results />}
    </>
  );
}

function Patients({ foodPartners }) {
  const [patients, setPatients] = useState(null); // null until loaded
  const [referrals, setReferrals] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [sessions, setSessions] = useState({}); // { patientId: [newest session, ...] }
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const search = useRef(null);

  useEffect(() => {
    api("/patients").then(setPatients).catch((e) => setError(e.message));
    api("/referrals").then(setReferrals).catch((e) => setError(e.message));
  }, []);

  // Press / anywhere (outside a text box) to jump to the patient search.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) { e.preventDefault(); search.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const selected = patients?.find((p) => p.id === selectedId) ?? null;

  // Load a patient's treatment history when they're chosen. Results are filed by patient ID,
  // so a slow reply can never show up under the wrong patient.
  useEffect(() => {
    if (!selectedId) return;
    api(`/patients/${selectedId}/sessions`)
      .then((list) => setSessions((all) => ({ ...all, [selectedId]: list })))
      .catch((e) => setError(e.message));
  }, [selectedId]);

  const replacePatient = (updated) => setPatients((list) => list.map((p) => (p.id === updated.id ? updated : p)));
  const replaceReferral = (updated) => setReferrals((list) => list.map((r) => (r.id === updated.id ? updated : r)));

  async function addPatient(values) {
    const patient = await api("/patients", values);
    setPatients((list) => [...(list ?? []), patient]);
    setSelectedId(patient.id);
  }

  const rideSet = useMemo(() => needsRide(referrals ?? []), [referrals]);
  const flags = (p) => {
    const theirs = (referrals ?? []).filter((r) => r.patientId === p.id);
    return { active: theirs.filter((r) => OPEN.includes(r.status)).length, alert: theirs.some(attention), ride: rideSet.has(p.id) };
  };
  const sortedPatients = [...(patients ?? [])]
    .filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => Number(flags(b).alert) - Number(flags(a).alert) || a.name.localeCompare(b.name)); // anyone needing attention first

  return (
    <main className="layout">
      <aside>
        <h2>Patients</h2>
        <label className="search">
          <span className="sr-only">Find a patient</span>
          <input ref={search} type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a patient   ( / )" />
        </label>
        {!patients && !error && <p className="muted">Loading patients…</p>}
        {patients?.length === 0 && <p className="muted">No patients yet. Add the first one below.</p>}
        {patients?.length > 0 && sortedPatients.length === 0 && <p className="muted small">No one matches "{query}".</p>}
        <ul className="patients">
          {sortedPatients.map((p) => {
            const f = flags(p);
            return (
              <li key={p.id}>
                <button className={`${p.id === selectedId ? "active" : ""} ${f.alert ? "alert" : ""}`} onClick={() => setSelectedId(p.id)}>
                  <span className="pname">{p.name}</span>
                  <span className="pmeta">
                    {f.alert && <span className="pflag">Needs attention</span>}
                    {f.active ? `${f.active} active` : "No active referrals"}
                    {p.community === "Rural" ? " · Rural" : ""}
                    {f.ride ? " · Needs a ride" : ""}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <Panel id="add-patient" title="Add a patient">
          <Form fields={PATIENT_FIELDS} submitLabel="Add patient" onSubmit={addPatient} />
        </Panel>
      </aside>

      <section>
        {error && <p className="error">{error}</p>}
        {selected ? (
          <PatientPage
            key={selected.id}
            patient={selected}
            referrals={(referrals ?? []).filter((r) => r.patientId === selected.id)}
            sessions={sessions[selected.id]}
            needsRide={rideSet.has(selected.id)}
            foodPartners={foodPartners}
            onBack={() => setSelectedId(null)}
            onPatient={replacePatient}
            onReferral={replaceReferral}
            onNewReferral={(r) => setReferrals((list) => [r, ...(list ?? [])])}
            onSession={(s) => setSessions((all) => ({ ...all, [s.patientId]: [s, ...(all[s.patientId] ?? [])] }))}
          />
        ) : (
          <Board referrals={referrals} patients={patients} needsRide={rideSet} onOpen={setSelectedId} />
        )}
      </section>
    </main>
  );
}

// One patient, in sections that open and close. Each closed section keeps a one-line summary,
// so the page reads top to bottom without scrolling through every form.
function PatientPage({ patient: p, referrals, sessions, needsRide, foodPartners, onBack, onPatient, onReferral, onNewReferral, onSession }) {
  const [filter, setFilter] = useState("all");
  const [newSignal, setNewSignal] = useState(0);
  const newRef = useRef(null);
  const groups = {
    all: referrals,
    attention: referrals.filter(attention),
    active: referrals.filter((r) => OPEN.includes(r.status)),
    done: referrals.filter((r) => ["confirmed", "cancelled"].includes(r.status)),
  };
  const shown = groups[filter];
  const active = referrals.filter((r) => OPEN.includes(r.status)).length;
  const o = p.outcomes ?? {};
  const lastSession = sessions?.[0];

  async function save(path, values) { onPatient(await api(`/patients/${p.id}/${path}`, values)); }
  function openNewReferral() {
    setNewSignal((n) => n + 1);
    setTimeout(() => newRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }

  return (
    <>
      <div className="patient-head">
        <button className="back quiet" onClick={onBack}>All referrals</button>
        <h2>{p.name}</h2>
        <p className="chips">
          <span className="chip">{active ? `${active} active referral${active > 1 ? "s" : ""}` : "No active referrals"}</span>
          {groups.attention.length > 0 && <span className="chip chip-alert">{needWord(groups.attention.length)}</span>}
          {needsRide && <span className="chip chip-teal">Needs a ride next time</span>}
          <span className="chip">{p.community === "Rural" ? "Rural" : "City"}</span>
          <span className="chip">{p.schedule}</span>
          <span className="chip">{p.textsOk === "Yes" ? "Texts on" : "Texts off"}</span>
          {p.food && <span className="chip chip-teal">Tailored food</span>}
        </p>
        <div className="head-actions">
          {p.optedIn === "Yes" && <button onClick={openNewReferral}>New referral</button>}
          <button className="quiet" onClick={() => setAllPanels(true)}>Expand all</button>
          <button className="quiet" onClick={() => setAllPanels(false)}>Collapse all</button>
        </div>
      </div>

      <Panel id="referrals" title="Food referrals" defaultOpen
        summary={referrals.length ? `${referrals.length} total, ${active} active` : "None yet"}
        badge={groups.attention.length > 0 && <span className="badge-alert">{needWord(groups.attention.length)}</span>}>
        {referrals.length > 0 && (
          <div className="filter-chips" role="group" aria-label="Show referrals">
            {[["all", "All"], ["attention", "Needs attention"], ["active", "In progress"], ["done", "Done"]].map(([key, label]) => (
              <button key={key} aria-pressed={filter === key} onClick={() => setFilter(key)}>{label} <span>{groups[key].length}</span></button>
            ))}
          </div>
        )}
        {referrals.length === 0 && <p className="muted">No food referrals yet.</p>}
        {referrals.length > 0 && shown.length === 0 && <p className="muted">Nothing here right now.</p>}
        <ul className="ref-list">
          {shown.map((r) => <ReferralRow key={r.id} referral={r} patient={p} onChange={onReferral} />)}
        </ul>
      </Panel>

      <div ref={newRef} className="scroll-target">
        <Panel id="new-referral" title="Send a new referral" openSignal={newSignal}
          summary={p.optedIn === "Yes" ? (p.community === "Rural" ? "Rural food options are suggested first" : "Choose a food partner") : "Not opted in yet"}>
          {p.optedIn === "Yes"
            ? <NewReferral patient={p} foodPartners={foodPartners} onSent={onNewReferral} />
            : <p className="muted">{p.name} hasn't opted in to food referrals, so referrals can't be sent yet.</p>}
        </Panel>
      </div>

      <Panel id="food" title="Food for their health"
        summary={p.food ? p.food.tags.join(", ") : p.health?.tailorFood === "Yes" ? "Needs a diagnosis checked" : "Not tailored"}>
        <HealthAndFood key={`health-${p.health?.updatedAt ?? ""}`} patient={p} onSave={(v) => save("health", v)} />
      </Panel>

      <Panel id="contact" title="Contact, texts and community"
        summary={`${p.textsOk === "Yes" ? `Texts to ${p.phone}` : "Texts off"} · ${p.community === "Rural" ? "Rural" : "City"} · ${p.address || "No address"}`}>
        <Form
          key={`contact-${p.textsOk}-${p.phone ?? ""}-${p.address ?? ""}-${p.community ?? ""}`}
          fields={[
            ["phone", "Mobile phone", "tel", { optional: true, defaultValue: p.phone ?? "", placeholder: "(919) 555-0123" }],
            ["textsOk", "Patient agreed to pickup texts", ["No", "Yes"], { defaultValue: p.textsOk ?? "No" }],
            ["community", "Community", ["City", "Rural"], { defaultValue: p.community ?? "City" }],
            ["address", "Home address (for rides and delivery)", "text", { optional: true, defaultValue: p.address ?? "", placeholder: "Street, city", full: true }],
          ]}
          submitLabel="Save contact"
          onSubmit={(v) => save("contact", v)}
        />
        <p className="muted small">Texts say when food is ready and give the pickup code. They never mention diagnoses or diet. Rural patients see rural food partners first.</p>
      </Panel>

      <Panel id="details" title="Patient details" summary={`${p.clinic} · ${p.access} · ${p.dryWeightKg} kg dry weight`}>
        <dl className="facts">
          <div><dt>Household</dt><dd>{p.householdSize} {p.householdSize === 1 ? "person" : "people"}</dd></div>
          <div><dt>Clinic</dt><dd>{p.clinic || "Not recorded"}</dd></div>
          <div><dt>Food referrals</dt><dd>{p.optedIn === "Yes" ? "Opted in" : "Not opted in"}</dd></div>
          <div><dt>Schedule</dt><dd>{p.schedule}</dd></div>
          <div><dt>Access</dt><dd>{p.access}</dd></div>
          <div><dt>Dry weight</dt><dd>{p.dryWeightKg} kg</dd></div>
          <div><dt>Born</dt><dd>{p.dob || "Not recorded"}</dd></div>
          <div><dt>Patient login</dt><dd>{p.patientEmail || "None"}</dd></div>
        </dl>
      </Panel>

      <Panel id="outcomes" title="Outcomes for organization results"
        summary={o.updatedAt ? `Hospital stays ${o.hospitalBefore ?? "?"} → ${o.hospitalAfter ?? "?"}, ER visits ${o.erBefore ?? "?"} → ${o.erAfter ?? "?"}` : "Not recorded yet"}>
        <p className="muted small">Counts for the 12 weeks before TrueMatch and the latest 12 weeks. They feed the organization results that partners see, as totals only.</p>
        <Outcomes key={`out-${o.updatedAt ?? ""}`} outcomes={p.outcomes} onSave={(v) => save("outcomes", v)} />
      </Panel>

      <Panel id="sessions" title="Treatment sessions"
        summary={!sessions ? "Loading…" : lastSession ? `${sessions.length} logged, last ${shortDate(lastSession.recordedAt)}${sessions.some((x) => x.alerts.length) ? `, ${sessions.filter((x) => x.alerts.length).length} with alerts` : ""}` : "None logged"}>
        <History sessions={sessions} />
        <h4>Log a treatment session</h4>
        <Form fields={SESSION_FIELDS} submitLabel="Save session" onSubmit={async (v) => onSession(await api(`/patients/${p.id}/sessions`, v))} />
      </Panel>
    </>
  );
}

// One referral as a row that opens. Closed, it shows where it stands and anything needing attention.
function ReferralRow({ referral: r, patient, onChange }) {
  const flag = attention(r);
  async function cancel() { onChange(await api(`/referrals/${r.id}/status`, { status: "cancelled", note: "Cancelled by care manager" })); }
  return (
    <li className={`ref-row ${flag ? "has-alert" : ""}`}>
      <Panel defaultOpen={Boolean(flag)}
        title={<><StatusPill status={r.status} /> <strong>{r.need}</strong></>}
        badge={flag && r.status !== "issue" && <span className="badge-alert">{flag}</span>}
        summary={`${r.partner} · ${r.pickupWindow} · ${r.ref}`}>
        <p className="ref-meta">{r.partnerType ? `${r.partnerType}. ` : ""}Pickup at {r.pickupLocation}, {r.pickupWindow}. Pickup code <code>{r.pickupCode}</code></p>
        <DietTags diet={r.diet} />
        <GettingHome referral={r} />
        {BEFORE_PICKUP.includes(r.status) && r.handoff !== "home" && (
          <details className="change-transport">
            <summary>Change how the food gets home</summary>
            <Form
              fields={TRANSPORT_FIELDS.map(([name, label, options]) => [name, label, options, {
                defaultValue: name === "delivery" ? DELIVERY_LABEL[r.delivery ?? "dialysis-visit"] : name === "transportPartner" ? r.ride?.partner : r.ride?.coverage,
              }])}
              submitLabel="Save"
              onSubmit={async (values) => onChange(await api(`/referrals/${r.id}/transport`, { ...values, delivery: deliveryKey(values.delivery) }))}
            />
            <p className="muted small">The transportation partner sees the patient's first name, address, phone, and the place and time. Nothing about their health.</p>
          </details>
        )}
        <Steps referral={r} />
        <SurveySummary survey={r.survey} />
        <TextHistory referral={r} patient={patient} onChange={onChange} />
        {[...BEFORE_PICKUP, "issue"].includes(r.status) && (
          <ConfirmButton label="Cancel referral" confirmLabel="Yes, cancel it" onConfirm={cancel} />
        )}
      </Panel>
    </li>
  );
}

// The texts TrueMatch sent about a pickup and the patient's 1, 2 or STOP replies, plus a reminder button.
// There's no reply box: care teams already have their own way to reach patients.
function TextHistory({ referral: r, patient, onChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const count = r.messages?.length ?? 0;
  const beforePickup = BEFORE_PICKUP.includes(r.status);
  async function remind() {
    setBusy(true); setError("");
    try { onChange(await api(`/referrals/${r.id}/remind`, {})); } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return (
    <div className="text-history">
      <details>
        <summary>
          Texts ({count})
          {r.comingConfirmed && beforePickup && <span className="badge-ok">Said they'll be there</span>}
        </summary>
        <MessageThread messages={r.messages} viewer="care-manager" />
      </details>
      {beforePickup && patient.textsOk === "Yes" && (
        <button className="quiet" disabled={busy} onClick={remind}>{busy ? "Sending…" : "Text a pickup reminder"}</button>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}

const HANDOFF_LABEL = { clinic: "Drops off at the dialysis clinic", partner: "Pick up at the partner", home: "Delivers to the patient's home" };

// The new referral form: pick a food partner from cards (rural ones first for rural patients), and the pickup place,
// time hint and transportation choices follow the partner.
function NewReferral({ patient: p, foodPartners, onSent }) {
  const rural = p.community === "Rural";
  const home = rural ? "Rural" : "City";
  const away = rural ? "City" : "Rural";
  const [show, setShow] = useState("near");
  const lists = {
    near: foodPartners.filter((f) => f.area === home),
    far: foodPartners.filter((f) => f.area === away),
    all: [...foodPartners].sort((a, b) => Number(b.area === home) - Number(a.area === home)), // their area first
  };
  const [partnerName, setPartnerName] = useState(lists.near[0]?.name ?? foodPartners[0]?.name ?? "");
  const partner = foodPartners.find((f) => f.name === partnerName);
  // At the clinic, food goes home after a treatment. Anywhere else, suggest a day off from dialysis.
  const mwf = p.schedule?.startsWith("Mon");
  const placeFor = (f) => (!f ? p.clinic : f.handoff === "clinic" ? p.clinic : f.handoff === "home" ? "Home delivery" : `${f.name}, ${f.place}`);
  const timeFor = (f) => (!f || f.handoff === "clinic" ? `${mwf ? "Wednesday" : "Thursday"} after treatment` : f.handoff === "home" ? `${mwf ? "Tuesday" : "Friday"} afternoon` : `${mwf ? "Tuesday" : "Friday"} 10 AM - 2 PM`);
  const [place, setPlace] = useState(placeFor(partner));
  const [time, setTime] = useState(timeFor(partner));
  const [edited, setEdited] = useState({ place: false, time: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState("");

  function choose(f) {
    setPartnerName(f.name);
    if (!edited.place) setPlace(placeFor(f));
    if (!edited.time) setTime(timeFor(f));
  }

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const v = Object.fromEntries(new FormData(form));
    setBusy(true); setError(""); setSent("");
    try {
      const r = await api("/referrals", {
        patientId: p.id, need: v.need, partner: partnerName, pickupWindow: time, pickupLocation: place, notes: v.notes,
        delivery: partner?.handoff === "home" ? "dialysis-visit" : deliveryKey(v.delivery), transportPartner: v.transportPartner, coverage: v.coverage,
      });
      onSent(r);
      setSent(`Sent to ${r.partner}. Pickup code ${r.pickupCode}.`);
      form.reset(); setEdited({ place: false, time: false }); setPlace(placeFor(partner)); setTime(timeFor(partner));
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }

  return (
    <form className="new-referral" onSubmit={submit}>
      <p className="muted small">{p.food ? "The food partner will pack to the diet needs from Food for their health. They won't see the diagnoses." : "This referral won't carry diet needs. Turn on tailored food under Food for their health to add them."}</p>
      <fieldset>
        <legend>Food partner</legend>
        <div className="filter-chips" role="group" aria-label="Show food partners">
          {[["near", `${home} (suggested)`], ["far", away], ["all", "All"]].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={show === key} onClick={() => setShow(key)}>{label} <span>{lists[key].length}</span></button>
          ))}
        </div>
        <div className="partner-grid">
          {lists[show].map((f) => (
            <label key={f.name} className={`partner-card ${partnerName === f.name ? "picked" : ""}`}>
              <input type="radio" name="partner" value={f.name} checked={partnerName === f.name} onChange={() => choose(f)} />
              <span className="partner-top"><strong>{f.name}</strong><span className={`area area-${f.area.toLowerCase()}`}>{f.area}</span></span>
              <span className="partner-type">{f.type} · {f.place}</span>
              <span className="partner-handoff">{HANDOFF_LABEL[f.handoff]}. {f.hours}.</span>
              <span className="partner-offers">{f.offers.map((x) => <span key={x}>{x}</span>)}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="form">
        <label>What the household needs
          <select name="need" key={partner?.handoff === "home" ? "home" : "pickup"} defaultValue={partner?.handoff === "home" ? "Ready-to-eat meals" : NEEDS[0]}>{NEEDS.map((n) => <option key={n}>{n}</option>)}</select>
        </label>
        <label>{partner?.handoff === "home" ? "Delivery day and time" : "Pickup day and time"}
          <input value={time} onChange={(e) => { setTime(e.target.value); setEdited((x) => ({ ...x, time: true })); }} required />
        </label>
        <label className="full">{partner?.handoff === "home" ? "Delivered to" : "Pickup place"}
          <input value={place} onChange={(e) => { setPlace(e.target.value); setEdited((x) => ({ ...x, place: true })); }} required />
        </label>
        {partner && <p className="muted small full">{partner.name}: {partner.hours}. Change the day or place if the patient asks.</p>}
        <label className="full">Notes for the food partner
          <textarea name="notes" rows={2} placeholder="Low-potassium items, no stairs, etc." />
        </label>
        {partner?.handoff !== "home" && TRANSPORT_FIELDS.map(([name, label, options]) => (
          <label key={name}>{label}<select name={name}>{options.map((o) => <option key={o}>{o}</option>)}</select></label>
        ))}
        {partner?.handoff === "home" && <p className="muted small full">{partner.name} delivers to the patient's home, so no ride is needed.</p>}
        {error && <p className="error full">{error}</p>}
        {sent && <p className="notice full" role="status">{sent}</p>}
        <button disabled={busy}>{busy ? "Sending…" : "Send referral"}</button>
      </div>
    </form>
  );
}

// Diagnoses and health plan. TrueMatch turns them into what to choose, what to limit, and the food help the plan offers.
function HealthAndFood({ patient, onSave }) {
  const health = patient.health ?? {};
  const plan = health.plan ?? {};
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true); setError("");
    try {
      await onSave({
        conditions: form.getAll("conditions"),
        tailorFood: form.get("tailorFood"),
        planName: form.get("planName"),
        planType: form.get("planType"),
        benefits: form.getAll("benefits"),
      });
    } catch (e) { setError(e.message); } finally { setSaving(false); }
  }
  return (
    <div className="health">
      <form className="form health-form" onSubmit={submit}>
        <fieldset className="checks">
          <legend>Diagnoses</legend>
          {Object.entries(CONDITION_LABEL).map(([key, label]) => (
            <label key={key}><input type="checkbox" name="conditions" value={key} defaultChecked={health.conditions?.includes(key)} /> {label}</label>
          ))}
        </fieldset>
        <label>
          Patient wants food tailored to their health
          <select name="tailorFood" defaultValue={health.tailorFood ?? "No"}>
            <option>Yes</option>
            <option>No</option>
          </select>
        </label>
        <label>
          Health plan
          <input name="planName" defaultValue={plan.name ?? ""} placeholder="Plan name" maxLength={80} />
        </label>
        <label>
          Plan type
          <select name="planType" defaultValue={plan.type ?? ""}>
            <option value="">Not recorded</option>
            {PLAN_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <fieldset className="checks">
          <legend>Food benefits the plan offers</legend>
          {Object.entries(BENEFIT_LABEL).map(([key, label]) => (
            <label key={key}><input type="checkbox" name="benefits" value={key} defaultChecked={plan.benefits?.includes(key)} /> {label}</label>
          ))}
        </fieldset>
        {error && <p className="error">{error}</p>}
        <button disabled={saving}>{saving ? "Saving…" : "Save food plan"}</button>
        <p className="muted small">Diagnoses stay with the care team. Food partners only see the diet needs.</p>
      </form>

      {patient.food ? (
        <div className="food-plan">
          <DietTags diet={patient.food} />
          <FoodLists food={patient.food} />
          <h4>Ways to get this food</h4>
          <ol className="food-options">
            {patient.food.options.map((o) => <li key={o.title}><strong>{o.title}.</strong> {o.detail}</li>)}
          </ol>
          <p className="muted small">General guidance for the demo. A registered dietitian sets each patient's real limits.</p>
        </div>
      ) : (
        <p className="muted food-plan">
          {health.tailorFood === "Yes" ? "Check a diagnosis to build the food plan." : `Food isn't tailored for ${firstName(patient.name)} yet. Check their diagnoses and choose Yes once they agree.`}
        </p>
      )}
    </div>
  );
}

const LAB_CHOICES = [["", "Not recorded"], ["in", "All in range"], ["out", "Not all in range"]];

// Before/after counts for one patient. Blank fields are left as they were.
function Outcomes({ outcomes = {}, onSave }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const rows = [
    ["Hospital stays", "hospitalBefore", "hospitalAfter"],
    ["Emergency visits", "erBefore", "erAfter"],
    ["Missed dialysis treatments", "missedBefore", "missedAfter"],
  ];
  async function submit(event) {
    event.preventDefault();
    setSaving(true); setError(""); setSaved(false);
    try { await onSave(Object.fromEntries(new FormData(event.currentTarget))); setSaved(true); }
    catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }
  return (
    <form className="outcomes" onSubmit={submit}>
      <table>
        <thead><tr><th></th><th>12 weeks before TrueMatch</th><th>Latest 12 weeks</th></tr></thead>
        <tbody>
          {rows.map(([label, before, after]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td><input name={before} type="number" min="0" max="365" step="1" defaultValue={outcomes[before] ?? ""} aria-label={`${label}, 12 weeks before TrueMatch`} /></td>
              <td><input name={after} type="number" min="0" max="365" step="1" defaultValue={outcomes[after] ?? ""} aria-label={`${label}, latest 12 weeks`} /></td>
            </tr>
          ))}
          <tr>
            <th scope="row">Potassium, phosphorus and albumin</th>
            {["labsBefore", "labsNow"].map((name) => (
              <td key={name}>
                <select name={name} defaultValue={outcomes[name] ?? ""} aria-label={`Labs, ${name === "labsBefore" ? "before TrueMatch" : "latest"}`}>
                  {LAB_CHOICES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      {error && <p className="error">{error}</p>}
      {saved && <p className="notice" role="status">Saved. Organization results now include these numbers.</p>}
      <button disabled={saving}>{saving ? "Saving…" : "Save outcomes"}</button>
      {outcomes.updatedAt && <p className="muted small">Last updated {when(outcomes.updatedAt)}.</p>}
    </form>
  );
}

// The care manager's overview. Tiles at the top count each group and filter the list when clicked;
// what needs attention comes first; each group opens and closes; a search box narrows it to one patient.
function Board({ referrals, patients, needsRide, onOpen }) {
  const [focus, setFocus] = useState("");
  const [query, setQuery] = useState("");
  if (!referrals || !patients) return <p className="muted">Loading referrals…</p>;
  const match = (r) => r.patientName.toLowerCase().includes(query.trim().toLowerCase());
  const live = referrals.filter(match);
  const latestRide = Object.values(
    live.filter((r) => r.survey).sort((a, b) => a.survey.at.localeCompare(b.survey.at)).reduce((m, r) => ({ ...m, [r.patientId]: r }), {})
  ).filter((r) => needsRide.has(r.patientId));
  const groups = [
    ["attention", "Needs attention", live.filter(attention), true],
    ["referred", "Waiting for the food partner", live.filter((r) => r.status === "referred" && !attention(r))],
    ["accepted", "Accepted, being packed", live.filter((r) => r.status === "accepted" && !attention(r))],
    ["packed", "Ready for pickup", live.filter((r) => r.status === "packed" && !attention(r))],
    ["picked_up", "Picked up, waiting for the patient to confirm", live.filter((r) => r.status === "picked_up" && !attention(r))],
    ["ride", "Need a ride for their next pickup", latestRide],
  ];
  const closed = referrals.filter((r) => r.status === "confirmed").length;
  const open = referrals.filter((r) => r.status !== "cancelled").length;
  const row = (r, key) => (
    <li key={r.id}>
      <button onClick={() => onOpen(r.patientId)}>
        <strong>{r.patientName}</strong>
        <span>
          {key === "ride" ? (r.survey.comment || "Said they'll need a ride next time.") : `${r.need}, ${r.pickupWindow}`}
          {key === "attention" && r.status !== "issue" && <span className="badge-alert">{attention(r)}</span>}
        </span>
        <span className="muted">{key === "ride" ? `Answered ${shortDate(r.survey.at)}` : <><StatusPill status={r.status} /> {shortDate(r.history.at(-1).at)}</>}</span>
      </button>
    </li>
  );
  return (
    <>
      <h2>Referrals</h2>
      <p className="lede">{referrals.length === 0 ? "No referrals yet. Choose a patient to send the first one." : `${closed} of ${open} referrals are closed: the patient confirmed they got their food.`}</p>
      <div className="tiles" role="group" aria-label="Filter referrals">
        {groups.map(([key, label, list]) => (
          <button key={key} className={`tile tile-${key}`} aria-pressed={focus === key} onClick={() => setFocus(focus === key ? "" : key)}>
            <span className="tile-count">{list.length}</span>
            <span className="tile-label">{label}</span>
          </button>
        ))}
      </div>
      <div className="board-tools">
        <label className="search"><span className="sr-only">Find a patient's referrals</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a patient's referrals" />
        </label>
        {focus && <button className="quiet" onClick={() => setFocus("")}>Show all groups</button>}
        <button className="quiet" onClick={() => setAllPanels(true)}>Expand all</button>
        <button className="quiet" onClick={() => setAllPanels(false)}>Collapse all</button>
      </div>
      {groups.filter(([key, , list]) => list.length > 0 && (!focus || focus === key)).map(([key, label, list, first]) => (
        <Panel key={key} id={`board-${key}`} className={`board-group ${key}`} defaultOpen={first || key === "packed"}
          title={<>{label} <span className="count">{list.length}</span></>}>
          <ul className="board-list">{list.map((r) => row(r, key))}</ul>
        </Panel>
      ))}
      {focus && groups.find(([k]) => k === focus)[2].length === 0 && <p className="muted">Nothing in this group right now.</p>}
      {patients.length === 0 && <p className="muted">Add a patient on the left to get started.</p>}
    </>
  );
}

// Width of the fluid-removed bar: 5 kg or more fills it.
const barWidth = (kg) => `${Math.min(Math.max(kg, 0) / 5, 1) * 100}%`;

function History({ sessions }) {
  if (!sessions) return <p className="muted">Loading treatment history…</p>;
  if (sessions.length === 0) return <p className="muted">No sessions yet. Log the first one below.</p>;

  // Newest first. Each treatment is a stop on the patient's route; a stop with alerts turns red.
  return (
    <ol className="route">
      {sessions.map((s) => (
        <li key={s.recordedAt} className={s.alerts.length ? "stop flagged" : "stop"}>
          <time dateTime={s.recordedAt}>{when(s.recordedAt)}</time>
          <dl className="readings">
            <div><dt>Weight</dt><dd>{s.preWeightKg} → {s.postWeightKg} kg</dd></div>
            <div>
              <dt>Fluid removed</dt>
              <dd>
                {s.fluidRemovedKg} kg
                <span className="track"><span className="bar" style={{ width: barWidth(s.fluidRemovedKg) }} /></span>
              </dd>
            </div>
            <div><dt>Systolic BP</dt><dd>{s.preSystolic} → {s.postSystolic}</dd></div>
            <div><dt>Time</dt><dd>{s.minutes} min</dd></div>
          </dl>
          {s.alerts.length > 0 && (
            <p className="alerts">{s.alerts.map((a) => <span key={a} className="alert">{a}</span>)}</p>
          )}
          {s.notes && <p className="notes">{s.notes}</p>}
        </li>
      ))}
    </ol>
  );
}
