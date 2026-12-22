import { useEffect, useState } from "react";
import { api, refreshSignIn } from "./api.js";
import { DATA } from "./data.js";
import { ROLE_LABEL } from "./ui.jsx";
import { Waiting, Account, AdminRequests } from "./Access.jsx";
import TrueMatchDemo from "./TrueMatchDemo.jsx";

// A volunteer enters the site code and PIN once per phone or tablet, so remember it on this device.
const JOINED = "truematch:joined-site";
const joinedHere = (id) => { try { return localStorage.getItem(JOINED) === id; } catch { return false; } };
const rememberJoined = (id, joined) => { try { if (joined) localStorage.setItem(JOINED, id); else localStorage.removeItem(JOINED); } catch { /* private browsing */ } };

// Decides what a signed-in person can open. Account types come from the backend; an admin approves each one.
//   Not approved yet: the request access page
//   Care manager:     Plan or clinic, Organization results
//   Food partner:     the partner app. Patient: the patient app
//   Full demo, admin: every view. Admins also approve access requests
export default function Gate({ signOut }) {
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

  const shell = (children) => (
    <div className="account-shell">
      <header className="account-bar">
        <img src="/truematch-logo-dark.png" alt="TrueMatch Resource Navigator" />
        <div className="account-links">
          {page !== "home" && <button onClick={() => setPage("home")}>‹ Back to TrueMatch</button>}
          <button onClick={signOut}>Sign out</button>
        </div>
      </header>
      {children}
    </div>
  );

  if (!me) return shell(
    <main className="single">
      {error ? <><p className="error" role="alert">{error}</p><p><button onClick={() => loadMe()}>Try again</button></p></> : <p className="muted">Loading…</p>}
    </main>
  );

  const presenter = !!(me.demo || me.admin);
  const approved = presenter || !!me.role;
  const solo = !presenter && (me.role === "food-partner" || me.role === "patient");

  // Each food partner or patient account opens on the matching sample record, or on a sample one if there is no match.
  let start = {};
  if (solo && me.role === "food-partner") {
    const id = (DATA.sources.find((s) => s.name === me.partner?.name) ?? DATA.sources.find((s) => s.id === "S4")).id;
    start = { tab: "partner", partnerId: id, joined: joinedHere(id) ? { [id]: true } : {} }; // "Join your site" shows once per device
  } else if (solo) {
    const id = (DATA.patients.find((p) => p.full === me.patient?.name) ?? DATA.patients[0]).id;
    start = { tab: "card", cardId: id, patAuth: { [id]: true } };
  }

  return (
    <>
      {!approved && page === "home" && shell(<Waiting key={me.request?.status} me={me} onCheckAgain={() => loadMe(true)} />)}
      {page === "account" && shell(<Account me={me} />)}
      {page === "requests" && me.admin && shell(<AdminRequests />)}
      {/* Kept in place behind the account pages, so opening them doesn't reset the demo. */}
      {approved && (
        <div hidden={page !== "home"}>
          <TrueMatchDemo
            start={start}
            solo={solo}
            onJoined={start.partnerId ? (joined) => rememberJoined(start.partnerId, !!joined[start.partnerId]) : undefined}
            presenter={presenter}
            userLabel={`${me.name} · ${ROLE_LABEL[me.role] ?? "Care manager"}`}
            signOut={signOut}
            openAccount={() => setPage("account")}
            openRequests={me.admin ? () => setPage("requests") : undefined}
          />
          {solo && (
            <p className="solo-links">
              <button onClick={() => setPage("account")}>Account</button>
              <button onClick={signOut}>Sign out</button>
            </p>
          )}
        </div>
      )}
    </>
  );
}
