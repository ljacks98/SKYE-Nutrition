import { useEffect, useState } from "react";
import { api, demoView, refreshSignIn } from "./api.js";
import { ROLE_LABEL, PhoneFrame, ScreenGuard } from "./ui.jsx";
import Clinic, { TextThread } from "./Clinic.jsx";
import PartnerApp from "./PartnerApp.jsx";
import PatientCard from "./PatientCard.jsx";
import OrgResults from "./OrgResults.jsx";
import ResourceHealth from "./ResourceHealth.jsx";
import { Waiting, Account, AdminRequests } from "./Access.jsx";

// Decides what the signed-in person sees. The server enforces the same rules, so this only chooses screens.
export default function App({ user, signOut }) {
  const [me, setMe] = useState(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState("home"); // home | account | requests

  async function loadMe(fresh = false) {
    setError("");
    try {
      if (fresh) await refreshSignIn();
      setMe(await api("/me"));
    } catch (e) { setError(e.message); }
  }
  useEffect(() => { loadMe(); }, []);

  if (error && !me) return <main className="page"><p className="error">{error}</p></main>;
  if (!me) return <main className="page"><p className="muted">Loading…</p></main>;
  const signedIn = user?.signInDetails?.loginId ?? me.email;

  // Food partners and patients get their own phone-sized screen, with no staff header.
  if (!me.demo && me.role === "food-partner" && page === "home") return <Solo signOut={signOut} onAccount={() => setPage("account")}><ScreenGuard><PartnerApp /></ScreenGuard></Solo>;
  if (!me.demo && me.role === "patient" && page === "home") return <Solo signOut={signOut} onAccount={() => setPage("account")}><ScreenGuard><PatientCard /></ScreenGuard></Solo>;

  return <Staff me={me} page={page} setPage={setPage} signOut={signOut} signedIn={signedIn} reloadMe={loadMe} />;
}

const Solo = ({ children, signOut, onAccount }) => (
  <div className="solo">
    {children}
    <p className="solo-links"><button className="link-btn" onClick={onAccount}>Account</button> · <button className="link-btn" onClick={signOut}>Sign out</button></p>
  </div>
);

const GUIDE = [
  ["Plan or clinic: pick Denise, see the top 3 matches, tap Send.", "Go to Plan or clinic"],
  ["Patient card: show her QR code.", "Go to Patient card"],
  ["Food partner: open her code and tap “Scan patient's QR.”", "Go to Food partner"],
  ["Plan or clinic: status now says Picked up. Her labs show before and after.", "Back to Plan or clinic"],
  ["Organization results: read the four numbers, then type a cost per stay.", "Go to results"],
  ["Sign in as Admin. Resource health shows one partner paused for a recheck. Tap Verified today.", "Go to Resource health"],
];
const readGuide = () => { try { return JSON.parse(localStorage.getItem("tm:guide")) ?? [] } catch { return []; } };
const saveGuide = (g) => { try { localStorage.setItem("tm:guide", JSON.stringify(g)); } catch { /* private browsing */ } };

function Staff({ me, page, setPage, signOut, signedIn, reloadMe }) {
  const presenter = me.demo || me.admin;
  const [as, setAs] = useState(me.admin ? "admin" : "care-manager"); // the "Signed in as" switch
  const [tab, setTab] = useState("clinic");
  const [patientId, setPatientId] = useState(""); // selected on Plan or clinic
  const [cardPatient, setCardPatient] = useState(me.views?.patients[0]?.id ?? ""); // Patient card tab
  const [partnerId, setPartnerId] = useState(me.views?.partners.find((p) => p.id === "living-waters")?.id ?? me.views?.partners[0]?.id ?? ""); // Food partner tab
  const [alerts, setAlerts] = useState(me.healthAlerts ?? 0);
  const [reloads, setReloads] = useState(0);
  const [resetting, setResetting] = useState(false);
  const [guide, setGuide] = useState(readGuide);
  const [error, setError] = useState("");
  demoView.role = "care-manager"; demoView.patientId = ""; demoView.partnerId = "";

  // After Reset demo the lists change, so keep the Viewing as choices pointing at a patient and partner that exist.
  useEffect(() => {
    if (!me.views) return;
    if (!me.views.patients.some((p) => p.id === cardPatient)) setCardPatient(me.views.patients[0]?.id ?? "");
    if (!me.views.partners.some((p) => p.id === partnerId)) setPartnerId(me.views.partners.find((p) => p.id === "living-waters")?.id ?? me.views.partners[0]?.id ?? "");
    setAlerts(me.healthAlerts ?? 0);
  }, [me]);

  useEffect(() => {
    const onStep = (e) => setGuide((g) => {
      const n = e.detail - 1;
      if (g[n] || (n > 0 && !g[n - 1] && n !== 4 && n !== 5)) return g; // steps 1-4 happen in order; 5 and 6 any time
      const next = [...g]; next[n] = true; saveGuide(next); return next;
    });
    window.addEventListener("tm:guide", onStep);
    return () => window.removeEventListener("tm:guide", onStep);
  }, []);

  const denise = me.views?.patients.find((p) => p.name === "Denise Carter")?.id ?? me.views?.patients[0]?.id;
  const adminView = as === "admin";
  const tabs = [
    ["clinic", "Plan or clinic"],
    ...(presenter ? [["partner", "Food partner"], ["patient", "Patient card"]] : []),
    ["results", "Organization results"],
    ...(presenter && adminView ? [["health", `Resource health${alerts ? ` (${alerts})` : ""}`]] : []),
  ];
  async function guideGo(i) {
    setPage("home");
    if (i === 0 || i === 3) { setTab("clinic"); setPatientId(denise); }
    if (i === 1) { setTab("patient"); setCardPatient(denise); }
    if (i === 2) {
      let target = me.views.partners.find((p) => p.id === "living-waters")?.id ?? partnerId;
      try { const d = await api(`/patients/${denise}`); if (d.referral?.partnerId) target = d.referral.partnerId; } catch { /* keep the default */ }
      setPartnerId(target); setTab("partner");
    }
    if (i === 4) setTab("results");
    if (i === 5) { setAs("admin"); setTab("health"); }
  }
  async function resetDemo() {
    setResetting(true); setError("");
    try {
      await api("/demo/seed", {});
      await reloadMe();
      setPatientId(""); setGuide([]); saveGuide([]); setReloads((n) => n + 1);
    } catch (e) { setError(e.message); } finally { setResetting(false); }
  }
  const name = me.name ? me.name.split(" ")[0].replace(/^./, (c) => c.toUpperCase()) : signedIn;
  const done = guide.filter(Boolean).length;
  const key = `${reloads}`;

  return (
    <div className="app">
      <header className="staff-header">
        <button className="brand" onClick={() => { setPage("home"); setTab("clinic"); }} aria-label="TrueMatch Resource Navigator, home">
          <img src="/truematch-logo.png" alt="" width="171" height="38" />
        </button>
        <div className="signed-in">
          <span className="muted small">Signed in as</span>
          {presenter ? (
            <select value={as} onChange={(e) => { setAs(e.target.value); if (e.target.value !== "admin" && tab === "health") setTab("clinic"); }} aria-label="Signed in as">
              <option value="care-manager">Care manager · {name}</option>
              <option value="admin">Admin · {name}</option>
            </select>
          ) : <strong>{ROLE_LABEL[me.role] ?? "Care manager"} · {name}</strong>}
        </div>
        {me.demo && <button className="reset" disabled={resetting} onClick={resetDemo}>↺ {resetting ? "Resetting…" : "Reset demo"}</button>}
        <nav className="tabs" aria-label="Views">
          {tabs.map(([k, label]) => (
            <button key={k} aria-current={page === "home" && tab === k ? "page" : undefined} onClick={() => { setPage("home"); setTab(k); }}>{label}</button>
          ))}
        </nav>
        <nav className="account-links" aria-label="Account">
          {me.admin && <button className="link-btn" aria-current={page === "requests" ? "page" : undefined} onClick={() => setPage("requests")}>Access requests</button>}
          <button className="link-btn" aria-current={page === "account" ? "page" : undefined} onClick={() => setPage("account")}>Account</button>
          <button className="link-btn" onClick={signOut}>Sign out</button>
        </nav>
      </header>

      {me.demo && page === "home" && (
        <details className="demo-guide" open>
          <summary><strong>Demo guide</strong> <span className="muted">· {done} of 6 done</span></summary>
          <ol>
            {GUIDE.map(([text, button], i) => (
              <li key={text} className={guide[i] ? "done" : ""}>
                <p><span className="step-num" aria-hidden="true">{guide[i] ? "✓" : i + 1}</span>{text}{guide[i] && <span className="sr-only"> Done.</span>}</p>
                <button onClick={() => guideGo(i)}>{button}</button>
              </li>
            ))}
          </ol>
        </details>
      )}
      {error && <p className="error banner">{error}</p>}

      {page === "account" && <Account me={me} />}
      {page === "requests" && me.admin && <AdminRequests />}
      {page === "home" && !me.role && !me.demo && <Waiting me={me} onCheckAgain={() => reloadMe(true)} />}
      {page === "home" && (me.role || me.demo) && (
        <ScreenGuard key={`${tab}-${key}`}>
          {tab === "clinic" && <Clinic key={`c${key}`} selectedId={patientId} onSelect={setPatientId} guide={guide} />}
          {tab === "partner" && (
            <FramePage title="Food partner" key={`p${key}-${partnerId}`}
              intro={<>
                <p>What a pantry, meal vendor or driver sees. Pantries get four jobs: check in visitors, scan referred patients, send a weekly checklist, and download a monthly report. Meal delivery services only see referrals and their weekly status.</p>
                <p>Check-in and report data belong to the pantry. They never link to referrals, clinics, plans or health details. Referrals show codes only.</p>
              </>}
              picker={<label className="viewing-as">Viewing as (demo)
                <select value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>{me.views.partners.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
              </label>}>
              <PartnerApp as={{ role: "food-partner", partnerId }} demo />
            </FramePage>
          )}
          {tab === "patient" && <PatientCardPage key={`t${key}-${cardPatient}`} patients={me.views.patients} patientId={cardPatient} onPick={setCardPatient} />}
          {tab === "results" && <OrgResults key={`r${key}`} />}
          {tab === "health" && adminView && <ResourceHealth key={`h${key}`} onAlerts={setAlerts} />}
        </ScreenGuard>
      )}
    </div>
  );
}

const FramePage = ({ title, intro, picker, children, extra }) => (
  <main className="page frame-page">
    <div className="frame-side">
      <h1>{title}</h1>
      <div className="frame-intro">{intro}</div>
      {picker}
      {extra}
    </div>
    <PhoneFrame label={`${title} screen`}>{children}</PhoneFrame>
  </main>
);

// The Patient card tab: the phone frame, plus the texts on the patient's phone so a presenter can answer them.
function PatientCardPage({ patients, patientId, onPick }) {
  const [card, setCard] = useState(null);
  const [frame, setFrame] = useState(0);
  const [error, setError] = useState("");
  const as = { role: "patient", patientId };
  async function reply(body) {
    setError("");
    try { setCard(await api(`/referrals/${card.texts.referralId}/messages`, { body }, as)); setFrame((n) => n + 1); } catch (e) { setError(e.message); }
  }
  const first = patients.find((p) => p.id === patientId)?.name.split(" ")[0] ?? "the patient";
  return (
    <FramePage title="Patient card"
      intro={<p>The patient shows this card at pickup. Only the food partner confirms pickup. “Tell us” is optional and doesn't change status unless something went wrong. “What to pick” shows the same Choose and Skip lists the partner sees, in case the patient picks out their own food. “Recipes” shows easy kidney-friendly recipes, filtered to fit the patient's diet limits.</p>}
      picker={<label className="viewing-as">Viewing as (demo)
        <select value={patientId} onChange={(e) => onPick(e.target.value)}>{patients.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
      </label>}
      extra={card?.texts && (
        <details className="phone-texts">
          <summary>Texts on {first}'s phone ({card.texts.messages.length})</summary>
          {!card.texts.on && <p className="muted small">{first} hasn't agreed to texts.</p>}
          <TextThread messages={card.texts.messages} viewer="patient" />
          {card.texts.on && (
            <p className="text-replies"><span className="muted small">Demo: text back</span>
              {["1", "2", "STOP"].map((b) => <button key={b} className="quiet small-btn" onClick={() => reply(b)}>Reply {b}</button>)}
            </p>
          )}
          {error && <p className="error">{error}</p>}
        </details>
      )}>
      <PatientCard key={frame} as={as} onData={setCard} />
    </FramePage>
  );
}
