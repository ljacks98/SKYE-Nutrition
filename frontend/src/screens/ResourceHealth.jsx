import { Fragment } from "react";

// Resource health (admin only).
// `v` holds the values and click handlers from renderVals() in TrueMatchDemo.jsx.
export default function ResourceHealth({ v }) {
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
            height: "250px",
            background:
              "radial-gradient(640px 320px at 88% -10%,rgba(1,152,176,0.55),transparent 70%),radial-gradient(520px 300px at 8% 120%,rgba(43,196,220,0.20),transparent 70%),linear-gradient(160deg,#011A3C 0%,#022651 100%)",
            borderRadius: "0 0 36px 36px",
          }}
        ></div>
        <div
          style={{
            maxWidth: "1240px",
            margin: "0 auto",
            position: "relative",
            padding: "44px 32px 72px",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: "16px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "4px", flex: "1 1 380px", minWidth: "0" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <span className="eyebrow">Admin</span>
                <h1
                  style={{ margin: "0", fontSize: "46px", lineHeight: "1.05", letterSpacing: "-0.03em", color: "#fff" }}
                >
                  Resource health
                </h1>
              </div>
              <span style={{ fontSize: "15px", color: "#C9D6E3" }}>
                Admin only. Social workers and dietitians never see these scores. Sample referral history, last 90 days
                (illustrative).
              </span>
            </div>
            <div
              className="health-legend"
              style={{
                flex: "none",
                display: "flex",
                gap: "4px",
                flexWrap: "wrap",
                fontSize: "13px",
                color: "#3B4A5E",
                alignItems: "center",
                background: "#fff",
                borderRadius: "999px",
                padding: "6px 8px",
                boxShadow: "0 10px 30px rgba(1,26,60,0.25)",
              }}
            >
              {v.healthLegend.map((l, index) => (
                <button
                  key={index}
                  className="hv-6"
                  onClick={l.pick}
                  aria-pressed={l.pressed}
                  title="Show only these"
                  style={{
                    minHeight: "40px",
                    padding: "0 10px 0 6px",
                    border: l.border,
                    borderRadius: "999px",
                    background: l.bg,
                    fontSize: "13px",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                >
                  {l.badge}
                </button>
              ))}
            </div>
          </div>
          <div
            style={{ display: "flex", justifyContent: "flex-end", gap: "10px", flexWrap: "wrap", marginTop: "-4px" }}
          >
            <button
              className="hv-14"
              onClick={v.rf.start}
              style={{
                minHeight: "48px",
                padding: "0 20px",
                fontSize: "15px",
                fontWeight: "600",
                border: "none",
                borderRadius: "999px",
                background: "#2BC4DC",
                color: "#011A3C",
                cursor: "pointer",
                boxShadow: "0 10px 24px -10px rgba(43,196,220,0.8)",
              }}
            >
              ＋ Add a resource
            </button>
          </div>
          {v.hasAdded ? (
            <>
              <p
                role="status"
                style={{
                  margin: "0",
                  padding: "12px 16px",
                  borderRadius: "14px",
                  background: "#E2F4F7",
                  color: "#015F70",
                  fontSize: "15px",
                  fontWeight: "600",
                }}
              >
                {"✓ "}
                {v.addedMsg}
              </p>
            </>
          ) : null}
          {v.rf.open ? (
            <>
              <section
                style={{
                  background: "#fff",
                  border: "1px solid #E8EDF1",
                  borderRadius: "20px",
                  boxShadow:
                    "0 0 0 1px rgba(1,26,60,0.03),0 1px 2px rgba(1,26,60,0.06),0 10px 20px -8px rgba(1,26,60,0.12),0 28px 56px -18px rgba(1,26,60,0.22),inset 0 1px 0 rgba(255,255,255,0.95)",
                  padding: "24px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "16px",
                  color: "#011A3C",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <h2 style={{ margin: "0", fontSize: "22px" }}>Add a food resource</h2>
                  <span style={{ fontSize: "15px", color: "#46566B" }}>
                    It starts as New. Confirm the details with the site before saving.
                  </span>
                </div>
                <div
                  style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "14px" }}
                >
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#3B4A5E",
                    }}
                  >
                    Name
                    <input
                      value={v.rf.name}
                      onChange={v.rf.onName}
                      placeholder="Site name"
                      style={{
                        minHeight: "48px",
                        fontSize: "16px",
                        padding: "0 12px",
                        border: "1px solid #DDE3E8",
                        borderRadius: "12px",
                        background: "#fff",
                        color: "#011A3C",
                        width: "100%",
                      }}
                    />
                  </label>
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#3B4A5E",
                    }}
                  >
                    Street address or town
                    <input
                      value={v.rf.addr}
                      onChange={v.rf.onAddr}
                      placeholder="e.g. 120 Main St, Ayden"
                      style={{
                        minHeight: "48px",
                        fontSize: "16px",
                        padding: "0 12px",
                        border: "1px solid #DDE3E8",
                        borderRadius: "12px",
                        background: "#fff",
                        color: "#011A3C",
                        width: "100%",
                      }}
                    />
                  </label>
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#3B4A5E",
                    }}
                  >
                    ZIP
                    <select
                      value={v.rf.zip}
                      onChange={v.rf.onZip}
                      style={{
                        minHeight: "48px",
                        fontSize: "16px",
                        padding: "0 12px",
                        border: "1px solid #DDE3E8",
                        borderRadius: "12px",
                        background: "#fff",
                        color: "#011A3C",
                        width: "100%",
                      }}
                    >
                      {v.rf.zipOpts.map((o, index) => (
                        <option key={index} value={o.v}>
                          {o.t}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#3B4A5E",
                    }}
                  >
                    Type
                    <select
                      value={v.rf.kind}
                      onChange={v.rf.onKind}
                      style={{
                        minHeight: "48px",
                        fontSize: "16px",
                        padding: "0 12px",
                        border: "1px solid #DDE3E8",
                        borderRadius: "12px",
                        background: "#fff",
                        color: "#011A3C",
                        width: "100%",
                      }}
                    >
                      {v.rf.kindOpts.map((o, index) => (
                        <option key={index} value={o.v}>
                          {o.t}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#3B4A5E",
                    }}
                  >
                    Pickup or delivery
                    <select
                      value={v.rf.mode}
                      onChange={v.rf.onMode}
                      style={{
                        minHeight: "48px",
                        fontSize: "16px",
                        padding: "0 12px",
                        border: "1px solid #DDE3E8",
                        borderRadius: "12px",
                        background: "#fff",
                        color: "#011A3C",
                        width: "100%",
                      }}
                    >
                      <option value="pickup">Pickup</option>
                      <option value="delivery">Delivery</option>
                    </select>
                  </label>
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      fontSize: "13px",
                      fontWeight: "600",
                      color: "#3B4A5E",
                    }}
                  >
                    Hours
                    <input
                      value={v.rf.hours}
                      onChange={v.rf.onHours}
                      placeholder="e.g. 10 am–12 pm"
                      style={{
                        minHeight: "48px",
                        fontSize: "16px",
                        padding: "0 12px",
                        border: "1px solid #DDE3E8",
                        borderRadius: "12px",
                        background: "#fff",
                        color: "#011A3C",
                        width: "100%",
                      }}
                    />
                  </label>
                </div>
                <div
                  role="group"
                  aria-label="Open days"
                  style={{ display: "flex", flexDirection: "column", gap: "8px" }}
                >
                  <span style={{ fontSize: "13px", fontWeight: "600", color: "#3B4A5E" }}>Open days</span>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {v.rf.days.map((d, index) => (
                      <button
                        key={index}
                        onClick={d.toggle}
                        aria-pressed={d.pressed}
                        style={{
                          minWidth: "52px",
                          minHeight: "44px",
                          borderRadius: "999px",
                          border: `1px solid ${d.border}`,
                          background: d.bg,
                          color: d.color,
                          fontSize: "14px",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                      >
                        {d.d}
                      </button>
                    ))}
                  </div>
                </div>
                <div
                  role="group"
                  aria-label="Food confirmed on hand"
                  style={{ display: "flex", flexDirection: "column", gap: "8px" }}
                >
                  <span style={{ fontSize: "13px", fontWeight: "600", color: "#3B4A5E" }}>
                    {"Confirmed on hand "}
                    <span style={{ fontWeight: "400", color: "#5F6E82" }}>· leave blank if not checked yet</span>
                  </span>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {v.rf.tags.map((t, index) => (
                      <button
                        key={index}
                        onClick={t.toggle}
                        aria-pressed={t.pressed}
                        style={{
                          minHeight: "44px",
                          padding: "0 14px",
                          borderRadius: "999px",
                          border: `1px solid ${t.border}`,
                          background: t.bg,
                          color: t.color,
                          fontSize: "14px",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <label
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    fontSize: "13px",
                    fontWeight: "600",
                    color: "#3B4A5E",
                  }}
                >
                  Notes
                  <input
                    value={v.rf.notes}
                    onChange={v.rf.onNotes}
                    placeholder="e.g. By appointment · Pitt County ID required"
                    style={{
                      minHeight: "48px",
                      fontSize: "16px",
                      padding: "0 12px",
                      border: "1px solid #DDE3E8",
                      borderRadius: "12px",
                      background: "#fff",
                      color: "#011A3C",
                      width: "100%",
                    }}
                  />
                </label>
                {v.rf.hasErr ? (
                  <>
                    <p role="alert" style={{ margin: "0", fontSize: "15px", color: "#C0392B", fontWeight: "600" }}>
                      {v.rf.err}
                    </p>
                  </>
                ) : null}
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button
                    onClick={v.rf.save}
                    style={{
                      minHeight: "48px",
                      padding: "0 22px",
                      fontSize: "16px",
                      fontWeight: "600",
                      border: "none",
                      borderRadius: "12px",
                      background: "#017A8F",
                      color: "#fff",
                      cursor: "pointer",
                      boxShadow: "0 10px 22px -10px rgba(1,122,143,0.75)",
                    }}
                  >
                    Save resource
                  </button>
                  <button
                    onClick={v.rf.cancel}
                    style={{
                      minHeight: "48px",
                      padding: "0 18px",
                      fontSize: "16px",
                      fontWeight: "600",
                      border: "1px solid #DDE3E8",
                      borderRadius: "12px",
                      background: "#fff",
                      color: "#011A3C",
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </section>
            </>
          ) : null}
          {v.hasSugs ? (
            <>
              <section
                style={{
                  background: "#fff",
                  border: "1px solid #E8EDF1",
                  borderRadius: "20px",
                  boxShadow:
                    "0 0 0 1px rgba(1,26,60,0.03),0 1px 2px rgba(1,26,60,0.06),0 10px 20px -8px rgba(1,26,60,0.12),0 28px 56px -18px rgba(1,26,60,0.22),inset 0 1px 0 rgba(255,255,255,0.95)",
                  padding: "18px 20px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <h2 style={{ margin: "0", fontSize: "18px" }}>
                    {"Suggested by care teams · "}
                    {v.sugCount}
                  </h2>
                  <span style={{ fontSize: "14px", color: "#46566B" }}>
                    Verify each one with the site before it goes into matches.
                  </span>
                </div>
                {v.sugs.map((g, index) => (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "14px",
                      flexWrap: "wrap",
                      padding: "12px 14px",
                      borderRadius: "14px",
                      background: "#F7FAFB",
                      boxShadow: "inset 0 0 0 1px rgba(1,26,60,0.06)",
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        flex: "none",
                        width: "36px",
                        height: "36px",
                        borderRadius: "12px",
                        background: "#EEF2F6",
                        color: "#46566B",
                        fontSize: "18px",
                        fontWeight: "800",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      ＋
                    </span>
                    <div
                      style={{ flex: "1 1 300px", minWidth: "0", display: "flex", flexDirection: "column", gap: "3px" }}
                    >
                      <strong style={{ fontSize: "16px" }}>
                        {g.name}
                        {g.sample ? (
                          <>
                            <span
                              style={{
                                marginLeft: "8px",
                                fontSize: "11px",
                                fontWeight: "600",
                                letterSpacing: "0.08em",
                                textTransform: "uppercase",
                                color: "#5F6E82",
                                border: "1px solid #DDE3E8",
                                borderRadius: "4px",
                                padding: "1px 5px",
                              }}
                            >
                              sample
                            </span>
                          </>
                        ) : null}
                      </strong>
                      {g.isOne ? (
                        <>
                          <span style={{ fontSize: "14px", color: "#3B4A5E" }}>{g.details}</span>
                        </>
                      ) : null}
                      {g.isList ? (
                        <>
                          <span style={{ fontSize: "14px", color: "#3B4A5E" }}>
                            {"List · "}
                            {g.listDetails}
                          </span>
                        </>
                      ) : null}
                      {g.hasLink ? (
                        <>
                          <a
                            href={g.link}
                            target="_blank"
                            rel="noopener"
                            style={{ fontSize: "14px", wordBreak: "break-all" }}
                          >
                            {g.link}
                          </a>
                        </>
                      ) : null}
                      <span style={{ fontSize: "13px", color: "#5F6E82" }}>{g.by}</span>
                    </div>
                    {g.isOne ? (
                      <>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            onClick={g.verify}
                            style={{
                              minHeight: "44px",
                              padding: "0 16px",
                              fontSize: "14px",
                              fontWeight: "600",
                              border: "none",
                              borderRadius: "999px",
                              background: "#017A8F",
                              color: "#fff",
                              cursor: "pointer",
                            }}
                          >
                            Verify &amp; add
                          </button>
                          <button
                            onClick={g.dismiss}
                            style={{
                              minHeight: "44px",
                              padding: "0 14px",
                              fontSize: "14px",
                              fontWeight: "600",
                              border: "1px solid #DDE3E8",
                              borderRadius: "999px",
                              background: "#fff",
                              color: "#3B4A5E",
                              cursor: "pointer",
                            }}
                          >
                            Dismiss
                          </button>
                        </div>
                      </>
                    ) : null}
                    {g.isList ? (
                      <>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            onClick={g.review}
                            style={{
                              minHeight: "44px",
                              padding: "0 16px",
                              fontSize: "14px",
                              fontWeight: "600",
                              border: "none",
                              borderRadius: "999px",
                              background: "#017A8F",
                              color: "#fff",
                              cursor: "pointer",
                            }}
                          >
                            {g.reviewLabel}
                          </button>
                          <button
                            onClick={g.dismissAll}
                            style={{
                              minHeight: "44px",
                              padding: "0 14px",
                              fontSize: "14px",
                              fontWeight: "600",
                              border: "1px solid #DDE3E8",
                              borderRadius: "999px",
                              background: "#fff",
                              color: "#3B4A5E",
                              cursor: "pointer",
                            }}
                          >
                            Dismiss list
                          </button>
                        </div>
                      </>
                    ) : null}
                    {g.reviewing ? (
                      <>
                        <div
                          style={{
                            flex: "1 1 100%",
                            display: "flex",
                            flexDirection: "column",
                            borderTop: "1px solid #E3E9EE",
                            marginTop: "4px",
                          }}
                        >
                          <span style={{ fontSize: "13px", color: "#5F6E82", padding: "10px 0 4px" }}>
                            Places found in the file. Ones already in TrueMatch are marked.
                          </span>
                          {g.rows.map((w, index) => (
                            <div
                              key={index}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                flexWrap: "wrap",
                                padding: "9px 0",
                                borderBottom: "1px solid #EDF1F4",
                              }}
                            >
                              <div
                                style={{
                                  flex: "1 1 260px",
                                  minWidth: "0",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "2px",
                                }}
                              >
                                <strong style={{ fontSize: "15px" }}>{w.name}</strong>
                                <span style={{ fontSize: "13px", color: "#46566B" }}>{w.where}</span>
                              </div>
                              {w.existing ? (
                                <>
                                  <span
                                    style={{
                                      fontSize: "13px",
                                      fontWeight: "700",
                                      padding: "4px 10px",
                                      borderRadius: "999px",
                                      background: "#EEF2F6",
                                      color: "#46566B",
                                    }}
                                  >
                                    Already listed
                                  </span>
                                </>
                              ) : null}
                              {w.added ? (
                                <>
                                  <span
                                    style={{
                                      fontSize: "13px",
                                      fontWeight: "700",
                                      padding: "4px 10px",
                                      borderRadius: "999px",
                                      background: "#E2F4F7",
                                      color: "#015F70",
                                    }}
                                  >
                                    Added
                                  </span>
                                </>
                              ) : null}
                              {w.dismissed ? (
                                <>
                                  <span
                                    style={{
                                      fontSize: "13px",
                                      fontWeight: "700",
                                      padding: "4px 10px",
                                      borderRadius: "999px",
                                      background: "#EEF2F6",
                                      color: "#5F6E82",
                                    }}
                                  >
                                    Not added
                                  </span>
                                </>
                              ) : null}
                              {w.isNew ? (
                                <>
                                  <div style={{ display: "flex", gap: "6px" }}>
                                    <button
                                      onClick={w.verify}
                                      style={{
                                        minHeight: "40px",
                                        padding: "0 14px",
                                        fontSize: "14px",
                                        fontWeight: "600",
                                        borderRadius: "999px",
                                        cursor: "pointer",
                                        border: "none",
                                        background: "#017A8F",
                                        color: "#fff",
                                      }}
                                    >
                                      Verify &amp; add
                                    </button>
                                    <button
                                      onClick={w.dismiss}
                                      style={{
                                        minHeight: "40px",
                                        padding: "0 14px",
                                        fontSize: "14px",
                                        fontWeight: "600",
                                        borderRadius: "999px",
                                        cursor: "pointer",
                                        border: "1px solid #DDE3E8",
                                        background: "#fff",
                                        color: "#3B4A5E",
                                      }}
                                    >
                                      Dismiss
                                    </button>
                                  </div>
                                </>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </>
                    ) : null}
                  </div>
                ))}
              </section>
            </>
          ) : null}
          {v.hasAlerts ? (
            <>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  maxHeight: "140px",
                  overflowY: "auto",
                  overscrollBehavior: "contain",
                  scrollbarWidth: "thin",
                  paddingRight: "4px",
                }}
              >
                {v.hAlerts.map((a, index) => (
                  <div
                    key={index}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      border: "1px solid #DDE3E8",
                      borderRadius: "10px",
                      background: "#fff",
                      padding: "10px 14px",
                    }}
                  >
                    <span
                      style={{
                        flex: "none",
                        width: "36px",
                        height: "36px",
                        borderRadius: "12px",
                        background: a.chipBg,
                        color: a.chipColor,
                        fontSize: "16px",
                        fontWeight: "800",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {a.icon}
                    </span>
                    <span style={{ fontSize: "15px", lineHeight: "1.4" }}>
                      <strong>{a.name}.</strong> {a.text}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : null}
          {v.hFiltered ? (
            <>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  flexWrap: "wrap",
                  padding: "8px 8px 8px 16px",
                  borderRadius: "14px",
                  background: "#E2F4F7",
                }}
              >
                <span style={{ fontSize: "15px", color: "#015F70", fontWeight: "600" }}>{v.hFilterText}</span>
                <button
                  className="hv-6"
                  onClick={v.hClear}
                  style={{
                    minHeight: "40px",
                    padding: "0 16px",
                    border: "none",
                    borderRadius: "999px",
                    background: "#fff",
                    color: "#017A8F",
                    fontSize: "14px",
                    fontWeight: "600",
                    cursor: "pointer",
                  }}
                >
                  Show all
                </button>
              </div>
            </>
          ) : null}
          <section
            style={{
              background: "#fff",
              border: "1px solid #E8EDF1",
              borderRadius: "20px",
              boxShadow:
                "0 0 0 1px rgba(1,26,60,0.03),0 1px 2px rgba(1,26,60,0.06),0 10px 20px -8px rgba(1,26,60,0.12),0 28px 56px -18px rgba(1,26,60,0.22),inset 0 1px 0 rgba(255,255,255,0.95)",
              maxHeight: "560px",
              overflow: "auto",
              overscrollBehavior: "contain",
              scrollbarWidth: "thin",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "minmax(230px,2fr) minmax(130px,1fr) minmax(96px,0.7fr) minmax(96px,0.7fr) minmax(150px,1fr) minmax(190px,1.3fr) minmax(150px,1fr)",
                minWidth: "1060px",
                fontSize: "15px",
              }}
            >
              <span
                style={{
                  position: "sticky",
                  top: "0",
                  zIndex: "1",
                  background: "#fff",
                  padding: "14px 10px 10px",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#46566B",
                  fontWeight: "700",
                  borderBottom: "1px solid #DDE3E8",
                }}
              >
                Food resource
              </span>
              <span
                style={{
                  position: "sticky",
                  top: "0",
                  zIndex: "1",
                  background: "#fff",
                  padding: "14px 10px 10px",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#46566B",
                  fontWeight: "700",
                  borderBottom: "1px solid #DDE3E8",
                }}
              >
                Score
              </span>
              <span
                style={{
                  position: "sticky",
                  top: "0",
                  zIndex: "1",
                  background: "#fff",
                  padding: "14px 10px 10px",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#46566B",
                  fontWeight: "700",
                  borderBottom: "1px solid #DDE3E8",
                  textAlign: "right",
                }}
              >
                Referrals, 60 d
              </span>
              <span
                style={{
                  position: "sticky",
                  top: "0",
                  zIndex: "1",
                  background: "#fff",
                  padding: "14px 10px 10px",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#46566B",
                  fontWeight: "700",
                  borderBottom: "1px solid #DDE3E8",
                  textAlign: "right",
                }}
              >
                Pickups, 60 d
              </span>
              <span
                style={{
                  position: "sticky",
                  top: "0",
                  zIndex: "1",
                  background: "#fff",
                  padding: "14px 10px 10px",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#46566B",
                  fontWeight: "700",
                  borderBottom: "1px solid #DDE3E8",
                }}
              >
                Last confirmed pickup
              </span>
              <span
                style={{
                  position: "sticky",
                  top: "0",
                  zIndex: "1",
                  background: "#fff",
                  padding: "14px 10px 10px",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#46566B",
                  fontWeight: "700",
                  borderBottom: "1px solid #DDE3E8",
                }}
              >
                Status
              </span>
              <span
                style={{
                  position: "sticky",
                  top: "0",
                  zIndex: "1",
                  background: "#fff",
                  padding: "14px 10px 10px",
                  fontSize: "12px",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  color: "#46566B",
                  fontWeight: "700",
                  borderBottom: "1px solid #DDE3E8",
                }}
              ></span>
              {v.health.map((r, index) => (
                <Fragment key={index}>
                  <span
                    style={{
                      padding: "12px 10px",
                      borderTop: "1px solid #EDF1F4",
                      background: r.bg,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: "3px",
                    }}
                  >
                    <strong style={{ fontSize: "16px" }}>{r.name}</strong>
                    <span style={{ fontSize: "13px", color: "#56657A" }}>{r.kind}</span>
                  </span>
                  <span
                    style={{
                      padding: "12px 10px",
                      borderTop: "1px solid #EDF1F4",
                      background: r.bg,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: "3px",
                    }}
                  >
                    <span style={{ fontSize: "20px", fontWeight: "700", fontVariantNumeric: "tabular-nums" }}>
                      {r.pct}
                    </span>
                    <span
                      style={{
                        height: "6px",
                        borderRadius: "3px",
                        background: "#EDF1F4",
                        width: "100%",
                        maxWidth: "110px",
                        display: "block",
                      }}
                    >
                      <span
                        style={{
                          display: "block",
                          height: "6px",
                          borderRadius: "3px",
                          background: r.barColor,
                          width: r.pct,
                        }}
                      ></span>
                    </span>
                  </span>
                  <span
                    style={{
                      padding: "12px 10px",
                      borderTop: "1px solid #EDF1F4",
                      background: r.bg,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: "3px",
                      textAlign: "right",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {r.R}
                  </span>
                  <span
                    style={{
                      padding: "12px 10px",
                      borderTop: "1px solid #EDF1F4",
                      background: r.bg,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: "3px",
                      textAlign: "right",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {r.K}
                  </span>
                  <span
                    style={{
                      padding: "12px 10px",
                      borderTop: "1px solid #EDF1F4",
                      background: r.bg,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: "3px",
                      fontSize: "14px",
                    }}
                  >
                    {r.last}
                  </span>
                  <span
                    style={{
                      padding: "12px 10px",
                      borderTop: "1px solid #EDF1F4",
                      background: r.bg,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: "3px",
                    }}
                  >
                    <span style={{ fontSize: "15px" }}>{r.badge}</span>
                    <span style={{ fontSize: "12px", color: "#46566B" }}>{r.note}</span>
                  </span>
                  <span
                    style={{
                      padding: "12px 10px",
                      borderTop: "1px solid #EDF1F4",
                      background: r.bg,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: "3px",
                    }}
                  >
                    {r.canVerify ? (
                      <>
                        <button
                          onClick={r.verify}
                          style={{
                            minHeight: "44px",
                            padding: "0 14px",
                            fontSize: "14px",
                            fontWeight: "600",
                            border: r.btnBorder,
                            borderRadius: "10px",
                            background: r.btnBg,
                            color: r.btnColor,
                            cursor: "pointer",
                          }}
                        >
                          Verified today
                        </button>
                      </>
                    ) : null}
                    {r.hasV ? (
                      <>
                        <span style={{ fontSize: "13px", color: "#3B4A5E" }}>
                          {"✓ "}
                          {r.vText}
                        </span>
                      </>
                    ) : null}
                  </span>
                </Fragment>
              ))}
            </div>
          </section>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "6px",
              fontSize: "14px",
              color: "#3B4A5E",
              lineHeight: "1.5",
              maxWidth: "90ch",
            }}
          >
            <span>
              <strong>Score</strong>
              {" = (pickups + 1) ÷ (referrals + 2), last 60 days. It updates every time a referral outcome changes."}
            </span>
            <span>
              A referral counts as not picked up if the partner taps "Couldn't fill" or doesn't confirm within 7 days.
              Referrals still inside 7 days aren't counted yet.
            </span>
            <span>
              <strong>Paused:</strong>
              {
                " score below 30% over the last 30 days (at least 5 referrals). Hidden from matches until an admin verifies it."
              }
            </span>
            <span>
              <strong>Early warning:</strong>
              {
                " Watch when the score over the last 20 days drops below 50% (at least 4 referrals). It stays in matches."
              }
            </span>
            <span>
              Matches are filtered by diet, treatment days, distance, and transportation. Then: no meal benefit needed
              first, reliable partners (score 50%+) before others, then closest, then soonest open day.
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
