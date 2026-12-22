import { Fragment } from "react";

// Organization results.
// `v` holds the values and click handlers from renderVals() in TrueMatchDemo.jsx.
export default function OrgResults({ v }) {
  return (
    <>
      <div style={{ position: "relative" }}>
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "0",
            right: "0",
            top: "0",
            height: "300px",
            background:
              "radial-gradient(640px 320px at 88% -10%,rgba(1,152,176,0.55),transparent 70%),radial-gradient(520px 300px at 8% 120%,rgba(43,196,220,0.20),transparent 70%),linear-gradient(160deg,#011A3C 0%,#022651 100%)",
            borderRadius: "0 0 36px 36px",
          }}
        ></div>
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto",
            position: "relative",
            padding: "44px 32px 72px",
            display: "flex",
            flexDirection: "column",
            gap: "22px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span className="eyebrow">Director view</span>
              <h1
                style={{ margin: "0", fontSize: "46px", lineHeight: "1.05", letterSpacing: "-0.03em", color: "#fff" }}
              >
                Organization results
              </h1>
            </div>
            <span style={{ fontSize: "16px", color: "#C9D6E3" }}>
              For a plan or clinic director · All numbers are illustrative
            </span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
              gap: "18px",
              marginTop: "12px",
            }}
          >
            {v.big.map((b, index) => (
              <div
                key={index}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  background: "#fff",
                  border: "1px solid #E8EDF1",
                  borderRadius: "20px",
                  boxShadow: "0 18px 44px rgba(1,26,60,0.18)",
                  padding: "28px 24px 22px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    left: "0",
                    right: "0",
                    top: "0",
                    height: "4px",
                    background: "linear-gradient(90deg,#0198B0,#2BC4DC)",
                  }}
                ></span>
                <span
                  className="mont"
                  style={{
                    fontSize: "64px",
                    fontWeight: "800",
                    letterSpacing: "-0.04em",
                    lineHeight: "1",
                    color: "#017A8F",
                    whiteSpace: "nowrap",
                  }}
                >
                  {b.main}
                  {b.hasRest ? (
                    <>
                      <span style={{ fontSize: "24px", fontWeight: "700", letterSpacing: "-0.01em", color: "#46566B" }}>
                        {b.rest}
                      </span>
                    </>
                  ) : null}
                </span>
                <span style={{ fontSize: "18px", fontWeight: "600", lineHeight: "1.35", textWrap: "pretty" }}>
                  {b.label}
                </span>
                <span style={{ fontSize: "14px", color: "#46566B" }}>{b.sub}</span>
                <span
                  style={{ fontSize: "11px", color: "#5F6E82", textTransform: "uppercase", letterSpacing: "0.08em" }}
                >
                  illustrative
                </span>
              </div>
            ))}
          </div>
          <section
            style={{
              background: "#fff",
              border: "1px solid #E8EDF1",
              borderRadius: "20px",
              boxShadow:
                "0 0 0 1px rgba(1,26,60,0.03),0 1px 2px rgba(1,26,60,0.06),0 10px 20px -8px rgba(1,26,60,0.12),0 28px 56px -18px rgba(1,26,60,0.22),inset 0 1px 0 rgba(255,255,255,0.95)",
              padding: "28px",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))",
              gap: "24px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
                <h2 style={{ margin: "0", fontSize: "22px" }}>Estimated savings</h2>
                <span
                  style={{
                    fontSize: "11px",
                    color: "#56657A",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    border: "1px solid #DDE3E8",
                    borderRadius: "4px",
                    padding: "2px 6px",
                  }}
                >
                  illustrative
                </span>
              </div>
              <label
                style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "15px", fontWeight: "700" }}
              >
                Cost per hospital stay
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    border: "1px solid #DDE3E8",
                    borderRadius: "10px",
                    minHeight: "56px",
                    padding: "0 14px",
                    gap: "6px",
                  }}
                >
                  <span style={{ fontSize: "20px", color: "#56657A" }}>$</span>
                  <input
                    ref={v.costRef}
                    inputMode="numeric"
                    value={v.cost}
                    onChange={v.onCost}
                    style={{
                      border: "none",
                      outline: "none",
                      fontSize: "20px",
                      fontWeight: "600",
                      width: "100%",
                      minHeight: "52px",
                      background: "transparent",
                    }}
                  />
                </span>
                <span style={{ fontSize: "13px", fontWeight: "400", color: "#56657A" }}>example, enter your own</span>
              </label>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", justifyContent: "center" }}>
              <span style={{ fontSize: "17px" }}>Stays avoided × cost per stay = dollars saved</span>
              <span
                style={{
                  fontFamily: "ui-monospace,Menlo,monospace",
                  fontSize: "20px",
                  background: "#F4F7F9",
                  padding: "10px 12px",
                  borderRadius: "10px",
                }}
              >
                {v.sv.line}
              </span>
              <div
                style={{
                  background:
                    "radial-gradient(640px 320px at 88% -10%,rgba(1,152,176,0.55),transparent 70%),radial-gradient(520px 300px at 8% 120%,rgba(43,196,220,0.20),transparent 70%),linear-gradient(160deg,#011A3C 0%,#022651 100%)",
                  color: "#fff",
                  borderRadius: "18px",
                  padding: "20px 22px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                  boxShadow: "0 14px 36px rgba(1,26,60,0.25)",
                }}
              >
                <span
                  className="mont"
                  style={{ fontSize: "52px", fontWeight: "800", letterSpacing: "-0.03em", color: "#7FE3F2" }}
                >
                  {v.sv.saved}
                </span>
              </div>
              <span style={{ fontSize: "13px", color: "#46566B" }}>
                All illustrative. Fewer stays are associated with the program, compared with similar patients. This does
                not prove the program caused it.
              </span>
            </div>
          </section>
          <details
            style={{
              background: "#fff",
              border: "1px solid #E8EDF1",
              borderRadius: "20px",
              boxShadow:
                "0 0 0 1px rgba(1,26,60,0.03),0 1px 2px rgba(1,26,60,0.06),0 10px 20px -8px rgba(1,26,60,0.12),0 28px 56px -18px rgba(1,26,60,0.22),inset 0 1px 0 rgba(255,255,255,0.95)",
              padding: "6px 20px",
            }}
          >
            <summary
              style={{
                cursor: "pointer",
                minHeight: "48px",
                display: "flex",
                alignItems: "center",
                fontSize: "16px",
                fontWeight: "700",
              }}
            >
              ▸ More
            </summary>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "6px 0 18px" }}>
              <p style={{ margin: "0", fontSize: "15px", color: "#3B4A5E", lineHeight: "1.5" }}>
                Enrolled patients (125) compared with 125 similar patients not yet enrolled. Prior period = last six
                months, shown as a 12-week average. Illustrative.
              </p>
              <div style={{ overflowX: "auto" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "minmax(150px,1.4fr) repeat(3,minmax(110px,1fr))",
                    fontSize: "15px",
                    minWidth: "520px",
                  }}
                >
                  <span style={{ padding: "8px 6px", fontWeight: "700", borderBottom: "1px solid #DDE3E8" }}></span>
                  <span
                    style={{
                      padding: "8px 6px",
                      fontWeight: "700",
                      borderBottom: "1px solid #DDE3E8",
                      textAlign: "right",
                    }}
                  >
                    Prior (12-wk avg)
                  </span>
                  <span
                    style={{
                      padding: "8px 6px",
                      fontWeight: "700",
                      borderBottom: "1px solid #DDE3E8",
                      textAlign: "right",
                    }}
                  >
                    Enrolled, last 12 wk
                  </span>
                  <span
                    style={{
                      padding: "8px 6px",
                      fontWeight: "700",
                      borderBottom: "1px solid #DDE3E8",
                      textAlign: "right",
                    }}
                  >
                    Not enrolled, last 12 wk
                  </span>
                  {v.moreRows.map((m, index) => (
                    <Fragment key={index}>
                      <span style={{ padding: "10px 6px", borderBottom: "1px solid #EDF1F4", fontWeight: "600" }}>
                        {m.label}
                      </span>
                      <span style={{ padding: "10px 6px", borderBottom: "1px solid #EDF1F4", textAlign: "right" }}>
                        {m.prior}
                      </span>
                      <span
                        style={{
                          padding: "10px 6px",
                          borderBottom: "1px solid #EDF1F4",
                          textAlign: "right",
                          fontWeight: "700",
                        }}
                      >
                        {m.e}
                      </span>
                      <span style={{ padding: "10px 6px", borderBottom: "1px solid #EDF1F4", textAlign: "right" }}>
                        {m.c}
                      </span>
                    </Fragment>
                  ))}
                </div>
              </div>
              <p style={{ margin: "0", fontSize: "15px", color: "#3B4A5E" }}>
                {
                  "How stays avoided is counted: (enrolled prior − enrolled now) − (not enrolled prior − not enrolled now) = "
                }
                <span style={{ fontFamily: "ui-monospace,Menlo,monospace" }}>{v.sv.method}</span>
              </p>
            </div>
          </details>
          <details
            style={{
              background: "#fff",
              border: "1px solid #E8EDF1",
              borderRadius: "20px",
              boxShadow:
                "0 0 0 1px rgba(1,26,60,0.03),0 1px 2px rgba(1,26,60,0.06),0 10px 20px -8px rgba(1,26,60,0.12),0 28px 56px -18px rgba(1,26,60,0.22),inset 0 1px 0 rgba(255,255,255,0.95)",
              padding: "6px 24px",
            }}
          >
            <summary
              style={{
                cursor: "pointer",
                minHeight: "56px",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                flexWrap: "wrap",
                padding: "10px 0",
              }}
            >
              <span style={{ fontSize: "16px", fontWeight: "700" }}>▸ What patients said</span>
              <span style={{ fontSize: "14px", color: "#46566B" }}>
                {v.said.n}
                {" patients answered the short survey after pickup"}
              </span>
            </summary>
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", padding: "4px 0 22px" }}>
              <span style={{ fontSize: "15px", color: "#46566B" }}>Counts only.</span>
              <ul
                style={{
                  margin: "0",
                  paddingLeft: "22px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  fontSize: "16px",
                  lineHeight: "1.45",
                }}
              >
                {v.said.bullets.map((b, index) => (
                  <li key={index}>
                    <strong>{b.b}</strong>
                    {b.t}
                    {b.has2 ? (
                      <>
                        <strong>{b.b2}</strong>
                        {b.t2}
                      </>
                    ) : null}
                  </li>
                ))}
              </ul>
              <div
                className="survey-tables"
                style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: "12px" }}
              >
                {v.said.tables.map((t, index) => (
                  <div
                    key={index}
                    style={{
                      background: "#F7FAFB",
                      borderRadius: "14px",
                      boxShadow: "inset 0 0 0 1px rgba(1,26,60,0.05)",
                      padding: "4px 12px 8px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "8px",
                        padding: "10px 0",
                        borderBottom: "1px solid #DDE3E8",
                        fontSize: "11px",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        color: "#46566B",
                        fontWeight: "700",
                      }}
                    >
                      <span>{t.head}</span>
                      <span>Patients</span>
                    </div>
                    {t.rows.map((r, index) => (
                      <div
                        key={index}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "8px",
                          padding: "9px 0",
                          borderBottom: "1px solid #EDF1F4",
                          fontSize: "14px",
                          lineHeight: "1.3",
                        }}
                      >
                        <span>{r.label}</span>
                        <strong style={{ fontVariantNumeric: "tabular-nums" }}>{r.n}</strong>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </details>
        </div>
      </div>
    </>
  );
}
