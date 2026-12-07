// Patient card: a phone-sized page the patient opens from a text message. Large text throughout.
// Four tabs: My card (shown at pickup, so no name on it), What to pick, Recipes, Tell us.
import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { api } from "./api.js";
import { guideStep, PICKUP_EASE_LABEL, COOKING_LABEL, HELPFUL_LABEL, RATING_LABEL, RIDE_LABEL, RIDE_NEXT_LABEL } from "./ui.jsx";
import { recipesFor } from "./recipes.js";

const TABS = [["card", "My card"], ["pick", "What to pick"], ["recipes", "Recipes"], ["tell", "Tell us"]];
const TELL_OPTIONS = [["closed", "The place was closed"], ["missing", "They didn't have what I need"], ["diet", "The food was not right for my diet"], ["travel", "I couldn't get there"], ["other", "Something else"]];

// `as` is set on the demo phone frame ({ role: "patient", patientId }); real patient accounts leave it empty.
export default function PatientCard({ as, onData }) {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("card");
  const [error, setError] = useState("");
  const call = (path, body) => api(path, body, as);
  const take = (d) => { setData(d); onData?.(d); return d; };
  useEffect(() => { call("/card").then(take).catch((e) => setError(e.message)); }, []);

  if (error && !data) return <div className="app-screen"><p className="error">{error}</p></div>;
  if (!data) return <div className="app-screen"><p className="muted">Loading…</p></div>;
  return (
    <div className="app-screen patient-card">
      <h1 className="card-heading">{tab === "card" ? "Pickup card" : data.name}</h1>
      <div className="card-tabs" role="tablist" aria-label="Patient card">
        {TABS.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>{label}</button>
        ))}
      </div>
      {error && <p className="error">{error}</p>}
      <div role="tabpanel">
        {tab === "card" && <MyCard data={data} />}
        {tab === "pick" && <WhatToPick data={data} onShare={async (share) => { try { take(await call("/card/share", { share })); } catch (e) { setError(e.message); } }} />}
        {tab === "recipes" && <Recipes limits={data.dietLimits} />}
        {tab === "tell" && <TellUs data={data} call={call} onData={take} onSeeCard={() => setTab("card")} />}
      </div>
    </div>
  );
}

function MyCard({ data }) {
  const c = data.card;
  const [qr, setQr] = useState("");
  useEffect(() => {
    if (!c) return;
    QRCode.toDataURL(`truematch:${c.code}`, { margin: 1, width: 360, color: { dark: "#011A3C", light: "#ffffff" } }).then(setQr);
    guideStep(2);
  }, [c?.code]);
  if (!c) return <p className="card-big-text">{data.finding ? "Your care team is finding a new place for you." : "Your care team will set this up with you."}</p>;
  const delivery = c.mode === "delivery";
  return (
    <div className="my-card">
      <div className="qr-box">
        {qr && <img src={qr} alt={`QR code for ${c.code}`} />}
        <p className="qr-code-text">{c.code}</p>
      </div>
      {c.status === "picked_up" && <p className="picked-note">✓ {delivery ? "Delivered" : "Picked up"}. Thank you.</p>}
      <p className="card-label">Where</p>
      <p className="card-value">{c.where}</p>
      <p className="card-label">Day</p>
      <p className="card-value">{c.day}, {c.hours}</p>
      <p className="grey-box">Show this code at {delivery ? "delivery" : "pickup"}.</p>
    </div>
  );
}

function WhatToPick({ data, onShare }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="what-to-pick">
      <p>Use this list if you pick out your own food.</p>
      <div className="grey-box share-box">
        <p>{data.shareList ? "Your food partner can see this list." : "Only you can see this list."}</p>
        <button className="outline" disabled={busy} onClick={async () => { setBusy(true); await onShare(!data.shareList); setBusy(false); }}>
          {data.shareList ? "Stop sharing with food partner" : "Share with food partner"}
        </button>
      </div>
      <h2 className="pick-head choose"><span className="mark" aria-hidden="true">✓</span> Choose</h2>
      <ul className="big-list">{data.lists.choose.map((x) => <li key={x}>{x}</li>)}</ul>
      <h2 className="pick-head skip"><span className="mark" aria-hidden="true">✕</span> Skip</h2>
      <ul className="big-list">{data.lists.skip.map((x) => <li key={x}>{x}</li>)}</ul>
      <p className="small-note">These are general examples. Your care team sets your limits. Ask them if you are not sure.</p>
    </div>
  );
}

function Recipes({ limits }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null);
  const all = recipesFor(limits);
  const q = query.trim().toLowerCase();
  const list = all.filter((r) => !q || r.name.toLowerCase().includes(q) || r.ingredients.some((i) => i.toLowerCase().includes(q)));
  if (open) return (
    <article className="recipe">
      <button className="back-link" onClick={() => setOpen(null)}>‹ All recipes</button>
      <h2>{open.name}</h2>
      <p className="muted">Kidney-friendly · {open.time} · {open.method}</p>
      <h3>You need</h3>
      <ul className="ingredients">{open.ingredients.map((i) => <li key={i}>{i}</li>)}</ul>
      <h3>Steps</h3>
      <ol className="steps">{open.steps.map((s, i) => <li key={s}><span className="step-num" aria-hidden="true">{i + 1}</span>{s}</li>)}</ol>
      <p className="grey-box"><strong>Tip:</strong> {open.tip}</p>
    </article>
  );
  return (
    <div className="recipes">
      <p className="recipes-intro">Easy kidney-friendly recipes.</p>
      <p className="muted">Picked to fit your list: {limits.length ? limits.join(", ") : "no limits set"}</p>
      <label className="app-search"><span className="sr-only">Search a food</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search a food, like cabbage" />
      </label>
      <div className="recipe-scroll">
        {list.length === 0 && <p className="muted">No recipes with “{query}”. Try another food.</p>}
        {list.map((r) => (
          <button key={r.name} className="recipe-btn" onClick={() => setOpen(r)}>
            <span><strong>{r.name}</strong><span>{r.time} · {r.method}</span></span><span className="chev" aria-hidden="true">›</span>
          </button>
        ))}
      </div>
      <p className="small-note">General ideas. Ask your care team how much is right for you.</p>
    </div>
  );
}

function TellUs({ data, call, onData, onSeeCard }) {
  const [told, setTold] = useState(data.feedback ? { answer: data.feedback.answer, rematch: data.feedback.key && data.feedback.key !== "other", newPartner: data.feedback.rematchedTo ?? null } : null);
  const [changing, setChanging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (!data.card && !data.finding && data.status === "offered") return <p className="card-big-text">Nothing to tell us yet. Your care team will set up your food first.</p>;
  async function tell(answer) {
    setBusy(true); setError("");
    try { const res = await call("/card/tell", { answer }); onData(res); setTold(res.told); setChanging(false); } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return (
    <div className="tell-us">
      {data.surveyDue && <Survey call={call} onData={onData} />}
      {told && !changing ? (
        <div className="told">
          <span className="done-mark picked_up" aria-hidden="true">✓</span>
          <p className="done-word">Thank you</p>
          <p>You told us: “{told.answer}.”</p>
          {told.rematch && told.newPartner && <><p>We found you a new place: <strong>{told.newPartner}</strong>.</p><button className="primary-big" onClick={onSeeCard}>See my new card</button></>}
          {told.rematch && !told.newPartner && <p>Your care team is finding a new place for you.</p>}
          {!told.rematch && <p>Your care team will reach out.</p>}
          <button className="link-btn" onClick={() => setChanging(true)}>Change answer</button>
        </div>
      ) : (
        <>
          <h2>Did something go wrong?</h2>
          <p>Tap one. Your care team will see it and help.</p>
          <div className="tell-options">
            {TELL_OPTIONS.map(([key, label]) => <button key={key} disabled={busy} onClick={() => tell(key)}>{label}</button>)}
          </div>
          {error && <p className="error">{error}</p>}
        </>
      )}
    </div>
  );
}

// The after-pickup survey: a few optional taps that tell the care team how the pickup and cooking went.
function Survey({ call, onData }) {
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const question = (legend, name, options) => (
    <fieldset className="choices">
      <legend>{legend}</legend>
      {options.map(([value, label]) => (
        <label key={value} className={String(answers[name]) === String(value) ? "picked" : ""}>
          <input type="radio" name={name} value={value} checked={String(answers[name]) === String(value)} onChange={() => setAnswers((a) => ({ ...a, [name]: value }))} />
          {label}
        </label>
      ))}
    </fieldset>
  );
  async function send() {
    setBusy(true); setError("");
    try { onData(await call("/card/survey", { survey: answers })); } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return (
    <section className="survey">
      <h2>How did it go?</h2>
      <p>A few quick taps help your care team plan your next pickup. Answer what you can.</p>
      {question("How manageable was getting your food?", "pickupEase", Object.entries(PICKUP_EASE_LABEL))}
      {question("How easy was the food to cook or prepare?", "cooking", Object.entries(COOKING_LABEL))}
      {question("Did this food help you eat for your health?", "helpful", Object.entries(HELPFUL_LABEL))}
      {question("How was it overall?", "rating", [4, 3, 2, 1].map((n) => [n, RATING_LABEL[n]]))}
      {question("How did you get your food?", "ride", Object.entries(RIDE_LABEL))}
      {question("Will you need a ride next time?", "needsRideNext", Object.entries(RIDE_NEXT_LABEL))}
      {error && <p className="error">{error}</p>}
      <button className="primary-big" disabled={busy} onClick={send}>{busy ? "Sending…" : "Send"}</button>
    </section>
  );
}
