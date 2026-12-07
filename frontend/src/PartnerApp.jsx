// Food partner app: a phone-sized app for pantries, mobile markets and meal delivery services.
// Pantries and mobile markets get four screens (Check in, Referrals, This week, Monthly report); meal delivery
// services get Referrals and a status-only This week. Referrals show codes only, never names or health details.
// Check-in data belongs to the pantry and never links to referrals.
import { useEffect, useRef, useState } from "react";
import { api } from "./api.js";
import { shortDate, timeOf, plural, guideStep } from "./ui.jsx";
import { makeXlsx, download } from "./xlsx.js";

const STATUS_LABEL = { open: "Open", low: "Low", closed: "Closed" };

// `as` is set on the demo phone frame ({ role: "food-partner", partnerId }); real partner accounts leave it empty.
export default function PartnerApp({ as, demo = false }) {
  const [home, setHome] = useState(null);
  const [screen, setScreen] = useState({ name: "home" });
  const [error, setError] = useState("");
  const call = (path, body) => api(path, body, as);
  const reload = () => call("/partner").then(setHome).catch((e) => setError(e.message));
  useEffect(() => { reload(); }, []);
  const go = (name, extra = {}) => { setScreen({ name, ...extra }); setError(""); };

  if (error && !home) return <div className="app-screen"><p className="error">{error}</p></div>;
  if (!home) return <div className="app-screen"><p className="muted">Loading…</p></div>;
  const { partner } = home;
  const pantry = partner.pantry;
  const waiting = home.open.length;
  const word = partner.mode === "delivery" ? "delivery" : "pickup";

  return (
    <div className="app-screen partner-app">
      <header className="app-top">
        <strong>{partner.name}</strong>
        <span>{home.todayLabel}</span>
      </header>
      {screen.name !== "home" && <button className="back-home" onClick={() => go("home")}>‹ Home</button>}
      {error && <p className="error">{error}</p>}

      {screen.name === "home" && (
        <>
          <p className="week-line">This week <span className={`pill pill-${home.week.status}`}>{STATUS_LABEL[home.week.status]}</span></p>
          {home.week.status !== "open" && <p className="paused-note">New referrals are paused until you set Open again.</p>}
          <nav className="big-buttons" aria-label="Partner screens">
            {pantry && <BigButton icon="✓" title="Check in" line={`${plural(home.checkedInToday, "household", "households")} checked in today`} onClick={() => go("checkin")} />}
            <BigButton icon="▣" title="Referrals" line={waiting ? `${waiting} waiting for ${word}` : "None waiting"} onClick={() => go("referrals")} />
            <BigButton icon="≡" title="This week" line={`Status: ${STATUS_LABEL[home.week.status]}${pantry ? ` · checklist ${home.week.sentAt ? "sent" : "not sent"}` : ""}`} onClick={() => go("week")} />
            {pantry && <BigButton icon="↓" title="Monthly report" line={`${home.monthName} so far: ${plural(home.monthVisits, "visit", "visits")}`} onClick={() => go("report")} />}
          </nav>
        </>
      )}
      {screen.name === "checkin" && <CheckIn call={call} partner={partner} onChange={reload} />}
      {screen.name === "referrals" && <Referrals home={home} call={call} demo={demo} onHome={setHome} />}
      {screen.name === "week" && <ThisWeek home={home} call={call} onSaved={setHome} />}
      {screen.name === "report" && <Report call={call} partner={partner} />}
    </div>
  );
}

const BigButton = ({ icon, title, line, onClick }) => (
  <button className="big-button" onClick={onClick}>
    <span className="icon-square" aria-hidden="true">{icon}</span>
    <span className="big-text"><strong>{title}</strong><span>{line}</span></span>
    <span className="chev" aria-hidden="true">›</span>
  </button>
);

// ---- Check in: one check-in for every visitor, referred or not ----
function CheckIn({ call, partner, onChange }) {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(null); // a visitor's details, or "new"
  const [error, setError] = useState("");
  const load = () => call("/partner/visitors").then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);
  async function checkIn(v) {
    try { await call(`/partner/visitors/${encodeURIComponent(v.id)}`, { checkIn: true }); await load(); onChange(); } catch (e) { setError(e.message); }
  }
  if (open) return <VisitorForm visitor={open === "new" ? null : open} prefill={query} call={call} onDone={async () => { setOpen(null); setQuery(""); await load(); onChange(); }} />;
  const q = query.trim().toLowerCase();
  const digits = q.replace(/\D/g, "");
  const list = (data?.visitors ?? []).filter((v) => !q || v.name.toLowerCase().includes(q) || (digits && v.phone?.replace(/\D/g, "").includes(digits)));
  return (
    <section>
      <h2>Check in</h2>
      {data && <p className="totals">Today: <strong>{plural(data.today.households, "household", "households")}</strong> · <strong>{plural(data.today.people, "person", "people")}</strong></p>}
      <label className="app-search"><span className="sr-only">Search by name or phone</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search name or phone" />
      </label>
      <button className="new-visitor" onClick={() => setOpen("new")}>+ New visitor</button>
      <p className="hint-line">Tap a name to check or change details.</p>
      {error && <p className="error">{error}</p>}
      <ul className="visitors">
        {list.map((v) => (
          <li key={v.id}>
            <div>
              <button className="visitor-name" onClick={() => setOpen(v)}>{v.name}</button>
              <span className="visitor-meta">{v.household} in household{v.phone ? ` · ${v.phone}` : ""} · {v.lastVisit ? `Last visit ${shortDate(v.lastVisit)}` : "First visit"}</span>
            </div>
            {v.inToday ? <span className="in-today">✓ In today</span> : <button className="checkin-btn" onClick={() => checkIn(v)}>Check in</button>}
          </li>
        ))}
        {data && list.length === 0 && <li className="muted">No one matches. Tap + New visitor.</li>}
      </ul>
      <p className="privacy-foot">Only {partner.name} sees this list. It is never shared with clinics or health plans.</p>
    </section>
  );
}

function VisitorForm({ visitor, prefill, call, onDone }) {
  const looksLikePhone = /\d{3}/.test(prefill);
  const [values, setValues] = useState({
    name: visitor?.name ?? (looksLikePhone ? "" : prefill), phone: visitor?.phone ?? (looksLikePhone ? prefill : ""),
    household: visitor?.household ?? "", fields: visitor?.fields ?? [],
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const edited = visitor && (values.name !== visitor.name || values.phone !== (visitor.phone ?? "") || String(values.household) !== String(visitor.household) || JSON.stringify(values.fields) !== JSON.stringify(visitor.fields ?? []));
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  async function save(checkIn) {
    if (!values.name.trim()) return setError("Enter the visitor's name.");
    if (!(Number(values.household) >= 1)) return setError("Enter how many people are in the household.");
    setBusy(true); setError("");
    const body = { ...values, household: Number(values.household), checkIn };
    try {
      if (visitor) await call(`/partner/visitors/${encodeURIComponent(visitor.id)}`, body);
      else await call("/partner/visitors", body);
      onDone();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  return (
    <section className="visitor-form">
      <h2>{visitor ? "Visitor details" : "New visitor"}</h2>
      <label>Name <input value={values.name} onChange={set("name")} autoComplete="off" /></label>
      <label>Phone <input type="tel" value={values.phone} onChange={set("phone")} autoComplete="off" /></label>
      <label>People in household <input type="number" min="1" value={values.household} onChange={set("household")} /></label>
      {values.fields.map((f, i) => (
        <div key={i} className="custom-field">
          <input aria-label="Field name" placeholder="Field name" value={f.name} onChange={(e) => setValues((v) => ({ ...v, fields: v.fields.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) }))} />
          <input aria-label="Value" placeholder="Value" value={f.value} onChange={(e) => setValues((v) => ({ ...v, fields: v.fields.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) }))} />
          <button className="round" aria-label="Remove this field" onClick={() => setValues((v) => ({ ...v, fields: v.fields.filter((_, j) => j !== i) }))}>−</button>
        </div>
      ))}
      <button className="add-field" onClick={() => setValues((v) => ({ ...v, fields: [...v.fields, { name: "", value: "" }] }))}>+ Add a field</button>
      {visitor && <p className="earlier">Earlier visits this month: {visitor.visitsThisMonth.filter((d) => !visitor.inToday || d !== visitor.visitsThisMonth.at(-1)).map(shortDate).join(", ") || "none"}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="app-actions">
        {!visitor?.inToday && <button className="primary-big" disabled={busy} onClick={() => save(true)}>{edited ? "Save and check in" : "Check in"}</button>}
        {visitor?.inToday && <p className="in-today big">✓ In today</p>}
        {visitor && <button className="outline-big" disabled={busy || !edited} onClick={() => save(false)}>Save changes</button>}
        <button className="link-btn" onClick={onDone}>Cancel</button>
      </div>
    </section>
  );
}

// ---- Referrals: confirm pickup for referred patients. Not tied to check-in. ----
function Referrals({ home, call, demo, onHome }) {
  const [view, setView] = useState({ name: "list" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const word = home.partner.mode === "delivery" ? "Delivered" : "Picked up";
  async function act(r, action, code) {
    setBusy(true); setError("");
    try {
      const res = await call(`/partner/referrals/${r.id}`, { action, code });
      onHome(res.home);
      setView({ name: "done", result: res.result, code: res.code });
      if (res.result === "picked_up" && code) guideStep(3);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  if (view.name === "done") return (
    <section className="done-screen">
      <span className={`done-mark ${view.result}`} aria-hidden="true">{view.result === "picked_up" ? "✓" : "✕"}</span>
      <p className="done-word">{view.result === "picked_up" ? word : "Couldn't fill"}</p>
      <p className="done-code">{view.code}</p>
      {view.result !== "picked_up" && <p className="muted">TrueMatch is finding the patient a new place.</p>}
      <button className="outline-big" onClick={() => setView({ name: "list" })}>Back to list</button>
    </section>
  );
  if (view.name === "scan") return <Scan referral={view.r} demo={demo} busy={busy} error={error} onCode={(code) => act(view.r, "picked_up", code)} onCancel={() => setView({ name: "detail", r: view.r })} />;
  if (view.name === "detail") {
    const r = view.r;
    return (
      <section className="ref-detail">
        <button className="back-link" onClick={() => setView({ name: "list" })}>‹ All referrals</button>
        <p className="big-code">{r.code}</p>
        <p className="ref-when">{r.day}, {r.hours} · {r.mode === "delivery" ? "Delivery" : "Pickup"}</p>
        {r.lists ? (
          <>
            <div className="mini-lists">
              <div><h3>✓ Choose</h3><ul>{r.lists.choose.map((x) => <li key={x}>{x}</li>)}</ul></div>
              <div><h3>✕ Skip</h3><ul>{r.lists.skip.map((x) => <li key={x}>{x}</li>)}</ul></div>
            </div>
            <p className="muted small">General examples. Each patient's limits are set by their care team.</p>
          </>
        ) : <p className="grey-box">The patient has their own food list and will pick their own food.</p>}
        {error && <p className="error">{error}</p>}
        <div className="app-actions bottom">
          <button className="primary-big" disabled={busy} onClick={() => setView({ name: "scan", r })}>Scan patient's QR</button>
          <button className="outline-big" disabled={busy} onClick={() => act(r, "picked_up")}>{word}</button>
          <button className="link-btn" disabled={busy} onClick={() => act(r, "couldnt_fill")}>Couldn't fill</button>
        </div>
      </section>
    );
  }
  return (
    <section>
      <h2>Referrals</h2>
      {home.open.length === 0 && <p className="muted">No open referrals right now.</p>}
      <ul className="ref-codes">
        {home.open.map((r) => (
          <li key={r.id}><button onClick={() => setView({ name: "detail", r })}><strong>{r.code}</strong><span>{r.day}, {r.hours} · {r.mode === "delivery" ? "Delivery" : "Pickup"}</span></button></li>
        ))}
      </ul>
      {home.done.length > 0 && (
        <>
          <h3 className="label">Done</h3>
          <ul className="done-list">
            {home.done.map((r) => (
              <li key={r.id}><span className="mono">{r.code}</span><span className={`done-status ${r.status}`}>{r.status === "picked_up" ? `✓ ${word}` : "✕ Couldn't fill"}</span></li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

// Reads QR codes with the browser's built-in reader where it has one, and with a small bundled reader elsewhere.
async function makeReader(video) {
  const native = "BarcodeDetector" in window && (await window.BarcodeDetector.getSupportedFormats?.().then((f) => f.includes("qr_code")).catch(() => false));
  if (native) {
    const detector = new window.BarcodeDetector({ formats: ["qr_code"] });
    return async () => (await detector.detect(video).catch(() => []))[0]?.rawValue ?? null;
  }
  const { default: jsQR } = await import("jsqr");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  return async () => {
    const { videoWidth: w, videoHeight: h } = video;
    if (!w || !h) return null;
    const scale = Math.min(1, 640 / Math.max(w, h));
    canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(frame.data, frame.width, frame.height, { inversionAttempts: "dontInvert" })?.data ?? null;
  };
}

// Camera view, then Scan. On a real partner phone the camera reads the code on its own. On the demo phone frame
// there's no camera, so Scan stands in for reading the patient's code.
function Scan({ referral, demo, busy, error, onCode, onCancel }) {
  const video = useRef(null);
  const reader = useRef(null);
  const [camera, setCamera] = useState(demo ? "demo" : "starting");
  const latest = useRef(onCode);
  latest.current = onCode;
  useEffect(() => {
    if (demo) return;
    if (!(window.isSecureContext && navigator.mediaDevices?.getUserMedia)) { setCamera("none"); return; }
    let stream, timer, stopped = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped) return;
        video.current.srcObject = stream;
        await video.current.play();
        reader.current = await makeReader(video.current);
        setCamera("on");
        const look = async () => {
          if (stopped) return;
          const value = await reader.current().catch(() => null);
          if (value) return latest.current(value);
          timer = setTimeout(look, 250);
        };
        look();
      } catch { if (!stopped) setCamera("none"); }
    })();
    return () => { stopped = true; clearTimeout(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, []);
  async function scanNow() {
    if (demo) return onCode(`truematch:${referral.code}`);
    const value = await reader.current?.().catch(() => null);
    if (value) onCode(value);
  }
  return (
    <section className="scan">
      <h2>Scan patient's QR</h2>
      <div className="viewfinder">
        {!demo && <video ref={video} muted playsInline aria-label="Camera view" />}
        <span className="corners" aria-hidden="true" />
        {camera !== "on" && <p className="viewfinder-note">{camera === "none" ? "The camera didn't open. Allow the camera for this site, or tap Picked up after checking the code." : camera === "demo" ? `Point the camera at the patient's code (${referral.code}).` : "Opening the camera…"}</p>}
      </div>
      {error && <p className="error">{error}</p>}
      <div className="app-actions">
        <button className="primary-big" disabled={busy || camera === "none" || camera === "starting"} onClick={scanNow}>{busy ? "Checking…" : "Scan"}</button>
        <button className="link-btn" onClick={onCancel}>Cancel</button>
      </div>
    </section>
  );
}

// ---- This week: status for everyone; checklist and pounds for pantries ----
function ThisWeek({ home, call, onSaved }) {
  const pantry = home.partner.pantry;
  const [status, setStatus] = useState(home.week.status);
  const [checklist, setChecklist] = useState(home.week.checklist);
  const [pounds, setPounds] = useState(Object.fromEntries(Object.entries(home.week.pounds ?? {}).map(([k, v]) => [k, String(v)])));
  const [sentAt, setSentAt] = useState(home.week.sentAt);
  const [changed, setChanged] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const total = Object.values(pounds).reduce((sum, v) => sum + (Number(v) || 0), 0);
  async function saveStatus(s) {
    setStatus(s); setError("");
    try { onSaved(await call("/partner/week", { status: s })); } catch (e) { setError(e.message); }
  }
  async function send() {
    setBusy(true); setError("");
    try {
      const next = await call("/partner/week/send", { checklist, pounds });
      onSaved(next); setSentAt(next.week.sentAt); setChanged(false);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  const toggle = (key) => { setChecklist((c) => (c.includes(key) ? c.filter((x) => x !== key) : [...c, key])); setChanged(true); };
  return (
    <section className="this-week">
      <h2>This week</h2>
      <h3>How busy are you this week?</h3>
      <div className="status-buttons" role="group" aria-label="This week's status">
        {["open", "low", "closed"].map((s) => <button key={s} aria-pressed={status === s} onClick={() => saveStatus(s)}>{STATUS_LABEL[s]}</button>)}
      </div>
      <p className="muted small">{status === "open" ? "We send you referrals as usual." : "New referrals are paused until you set Open again."}</p>
      {pantry && (
        <>
          <h3>What do you have this week?</h3>
          <p className="muted small">Tap all that apply.</p>
          <div className="check-tiles">
            {home.checklistItems.map((c) => (
              <label key={c.key} className={`check-tile ${checklist.includes(c.key) ? "on" : ""}`}>
                <input type="checkbox" checked={checklist.includes(c.key)} onChange={() => toggle(c.key)} />
                <span><strong>{c.label}</strong>{c.hint && <span className="tile-hint">{c.hint}</span>}</span>
              </label>
            ))}
          </div>
          <h3>Pounds for the food bank</h3>
          <p className="muted small">Enter what you weighed this week. It goes into your monthly report.</p>
          <div className="pounds">
            {home.poundTypes.map((t) => (
              <label key={t.key} className="pound-row">
                <span><strong>{t.label}</strong>{t.hint && <span className="tile-hint">{t.hint}</span>}</span>
                <span className="pound-input"><input inputMode="decimal" value={pounds[t.key] ?? ""} onChange={(e) => { setPounds((p) => ({ ...p, [t.key]: e.target.value })); setChanged(true); }} aria-label={`${t.label} pounds`} /> lbs</span>
              </label>
            ))}
            <p className="pound-total">Total this week <strong>{Math.round(total * 10) / 10} lbs</strong></p>
          </div>
          {error && <p className="error">{error}</p>}
          <button className="primary-big" disabled={busy} onClick={send}>{busy ? "Sending…" : "Send"}</button>
          <p className="send-status" role="status">{changed ? "You have changes. Tap Send to update." : sentAt ? `✓ Sent ${timeOf(sentAt)}. Thank you.` : "Not sent yet this week."}</p>
        </>
      )}
      {!pantry && error && <p className="error">{error}</p>}
    </section>
  );
}

// ---- Monthly report: counts only ----
function Report({ call, partner }) {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { call("/partner/report").then(setReport).catch((e) => setError(e.message)); }, []);
  function downloadReport() {
    const range = (w) => `${shortDate(w.start)} – ${shortDate(w.end)}`;
    const rows = [
      [`${report.partner} monthly report`], [`${report.month} ${report.year}, through ${shortDate(report.through)}. Counts only.`], [],
      ["Week", "Households", "Individuals", "Visits", "Pounds"],
      ...report.weeks.map((w) => [range(w), w.households, w.individuals, w.visits, w.pounds]),
      ["Month total", report.totals.households, report.totals.individuals, report.totals.visits, report.totals.pounds],
      [], ["Pounds by type", "Pounds"],
      ...report.poundsByType.map((t) => [t.label, t.pounds]),
      ["Total", report.totals.pounds],
      [], ["A household counts once per row, however many times it visited. Names and phone numbers stay with the pantry."],
    ];
    const header = [3, 6 + report.weeks.length];
    const totals = [4 + report.weeks.length, 4 + report.weeks.length + 3 + report.poundsByType.length];
    download(makeXlsx({ sheetName: `${report.month} ${report.year}`, rows, bold: [0, ...header, ...totals], widths: [26, 13, 13, 10, 10] }),
      `${partner.name.replace(/[^\w]+/g, "-")}-${report.month}-${report.year}.xlsx`);
  }
  if (error) return <p className="error">{error}</p>;
  if (!report) return <p className="muted">Loading…</p>;
  return (
    <section className="report">
      <h2>Monthly report</h2>
      <p className="muted">{report.month} {report.year} · so far</p>
      <div className="report-tiles">
        {[["Households", report.totals.households], ["Individuals", report.totals.individuals], ["Visits", report.totals.visits], ["Pounds", report.totals.pounds]].map(([label, n]) => (
          <div key={label} className="report-tile"><strong>{n}</strong><span>{label}</span></div>
        ))}
      </div>
      <p className="muted small">Counts only. Names and phone numbers stay with {partner.name}. Pounds come from your weekly weigh-in on This week.</p>
      <button className="primary-big" onClick={downloadReport}>Download report</button>
    </section>
  );
}
