// The left sidebar: views, "Signed in as", Reset demo and Sign out.
// `v` holds the values and click handlers from renderVals() in TrueMatchDemo.jsx.
export default function Sidebar({ v }) {
  return (
    <>
      <aside
        style={{
          flex: "1 1 240px",
          background:
            "radial-gradient(640px 320px at 88% -10%,rgba(1,152,176,0.55),transparent 70%),radial-gradient(520px 300px at 8% 120%,rgba(43,196,220,0.20),transparent 70%),linear-gradient(180deg,#011A3C 0%,#01234D 100%)",
          color: "#fff",
          minWidth: "0",
        }}
      >
        <div
          style={{
            position: "sticky",
            top: "0",
            height: "100vh",
            boxSizing: "border-box",
            padding: "28px 18px 24px",
            display: "flex",
            flexDirection: "column",
            gap: "28px",
            overflowY: "auto",
          }}
        >
          <img
            src="/truematch-logo-dark.png"
            alt="TrueMatch Resource Navigator"
            style={{ width: "184px", maxWidth: "100%", height: "auto", display: "block", margin: "0 6px" }}
          />
          <nav aria-label="Views" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <span
              style={{
                fontSize: "11px",
                fontWeight: "600",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#8FA3B8",
                padding: "0 12px 8px",
              }}
            >
              Views
            </span>
            {v.tabs.map((t, index) => (
              <button
                key={index}
                className="hv-4"
                onClick={t.go}
                style={{
                  minHeight: "48px",
                  padding: "0 14px",
                  border: "none",
                  borderLeft: `3px solid ${t.bar}`,
                  borderRadius: "0 12px 12px 0",
                  background: t.bg,
                  cursor: "pointer",
                  fontSize: "15px",
                  fontWeight: "600",
                  color: t.color,
                  textAlign: "left",
                }}
              >
                {t.label}
              </button>
            ))}
          </nav>
          <div
            style={{
              marginTop: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              padding: "18px 4px 0",
              borderTop: "1px solid rgba(255,255,255,0.12)",
            }}
          >
            {v.presenter ? (
              <label
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  fontSize: "12px",
                  fontWeight: "600",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: "#8FA3B8",
                }}
              >
                Signed in as
                <select
                  value={v.role}
                  onChange={v.onRole}
                  style={{
                    minHeight: "44px",
                    fontSize: "14px",
                    letterSpacing: "0",
                    textTransform: "none",
                    padding: "0 10px",
                    border: "1px solid rgba(255,255,255,0.18)",
                    borderRadius: "10px",
                    background: "rgba(255,255,255,0.08)",
                    color: "#fff",
                  }}
                >
                  <option value="cm" style={{ color: "#011A3C" }}>
                    Social worker · Jordan
                  </option>
                  <option value="admin" style={{ color: "#011A3C" }}>
                    Admin · Pat Lee
                  </option>
                </select>
              </label>
            ) : (
              <span style={{ fontSize: "14px", color: "#C9D6E3" }}>Signed in as {v.userLabel}</span>
            )}
            <div style={{ display: "flex", gap: "8px" }}>
              {v.presenter && (
                <button
                  className="hv-4"
                  onClick={v.reset}
                  style={{
                    flex: "1",
                    minHeight: "44px",
                    padding: "0 10px",
                    whiteSpace: "nowrap",
                    fontSize: "14px",
                    fontWeight: "600",
                    border: "1px solid rgba(255,255,255,0.18)",
                    background: "transparent",
                    color: "#fff",
                    borderRadius: "10px",
                    cursor: "pointer",
                  }}
                >
                  ↺ Reset demo
                </button>
              )}
              <button
                onClick={v.signOut}
                style={{
                  flex: "none",
                  minHeight: "44px",
                  padding: "0 12px",
                  fontSize: "14px",
                  fontWeight: "600",
                  border: "1px solid rgba(255,255,255,0.18)",
                  background: "transparent",
                  color: "#C9D6E3",
                  borderRadius: "10px",
                  cursor: "pointer",
                }}
              >
                Sign out
              </button>
            </div>
            <span className={v.saveProblem ? "save-note problem" : "save-note"} role="status">
              {v.saveText}
            </span>
            <div className="account-links">
              {v.openRequests && <button onClick={v.openRequests}>Access requests</button>}
              <button onClick={v.openAccount}>Account</button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
