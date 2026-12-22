// Plan or clinic: needs attention, patient list, matches, referral, foods and labs.
// `v` holds the values and click handlers from renderVals() in TrueMatchDemo.jsx.
export default function Clinic({ v }) {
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
            height: "290px",
            background:
              "radial-gradient(640px 320px at 88% -10%,rgba(1,152,176,0.55),transparent 70%),radial-gradient(520px 300px at 8% 120%,rgba(43,196,220,0.20),transparent 70%),linear-gradient(160deg,#011A3C 0%,#022651 100%)",
            borderRadius: "0 0 36px 36px",
          }}
        ></div>
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
            position: "relative",
            padding: "26px 24px 72px",
            display: "flex",
            flexDirection: "column",
            gap: "18px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span className="eyebrow">Care team workspace</span>
              <h1 style={{ margin: "0", fontSize: "32px", lineHeight: "1.1", letterSpacing: "-0.02em", color: "#fff" }}>
                Longleaf Dialysis Center
              </h1>
            </div>
            <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
              <span
                style={{
                  fontSize: "14px",
                  color: "#C9D6E3",
                  padding: "8px 14px",
                  border: "1px solid rgba(255,255,255,0.16)",
                  borderRadius: "999px",
                  background: "rgba(255,255,255,0.06)",
                }}
              >
                Social worker or dietitian · Today is Monday
              </span>
              <button
                className="hv-3"
                onClick={v.sf.start}
                style={{
                  minHeight: "40px",
                  padding: "0 16px",
                  fontSize: "14px",
                  fontWeight: "600",
                  border: "1px solid rgba(43,196,220,0.6)",
                  borderRadius: "999px",
                  background: "rgba(43,196,220,0.14)",
                  color: "#BFEFF7",
                  cursor: "pointer",
                }}
              >
                ＋ Suggest a resource
              </button>
              {v.hasMySugs ? (
                <>
                  <div style={{ position: "relative" }}>
                    <button
                      className="hv-4"
                      onClick={v.toggleMySugs}
                      aria-expanded={v.mySugExpanded}
                      style={{
                        minHeight: "40px",
                        padding: "0 14px",
                        fontSize: "14px",
                        fontWeight: "600",
                        border: "1px solid rgba(255,255,255,0.22)",
                        borderRadius: "999px",
                        background: "transparent",
                        color: "#C9D6E3",
                        cursor: "pointer",
                      }}
                    >
                      {"Your suggestions · "}
                      {v.mySugCount}
                    </button>
                    {v.mySugOpen ? (
                      <>
                        <div
                          style={{
                            position: "absolute",
                            right: "0",
                            top: "calc(100% + 8px)",
                            zIndex: "5",
                            width: "min(380px,90vw)",
                            display: "flex",
                            flexDirection: "column",
                            gap: "8px",
                            padding: "12px 16px",
                            borderRadius: "14px",
                            background: "#fff",
                            color: "#011A3C",
                            boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "10px",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "12px",
                                fontWeight: "700",
                                letterSpacing: "0.1em",
                                textTransform: "uppercase",
                                color: "#46566B",
                              }}
                            >
                              Your suggestions
                            </span>
                            <button
                              onClick={v.toggleMySugs}
                              aria-label="Close"
                              style={{
                                minHeight: "32px",
                                minWidth: "32px",
                                border: "none",
                                borderRadius: "999px",
                                background: "#F1F5F8",
                                color: "#3B4A5E",
                                fontSize: "14px",
                                cursor: "pointer",
                              }}
                            >
                              ✕
                            </button>
                          </div>
                          {v.mySugs.map((g, index) => (
                            <div
                              key={index}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "10px",
                                flexWrap: "wrap",
                              }}
                            >
                              <span style={{ fontSize: "15px" }}>
                                <strong>{g.name}</strong>
                                <span style={{ color: "#5F6E82" }}>
                                  {" · "}
                                  {g.city}
                                </span>
                              </span>
                              <span
                                style={{
                                  fontSize: "13px",
                                  fontWeight: "700",
                                  padding: "4px 10px",
                                  borderRadius: "999px",
                                  background: g.bg,
                                  color: g.color,
                                }}
                              >
                                {g.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : null}
                  </div>
                </>
              ) : null}
            </div>
          </div>
          {v.sugThanks ? (
            <>
              <div
                role="status"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  flexWrap: "wrap",
                  padding: "12px 16px",
                  borderRadius: "14px",
                  background: "#fff",
                  boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                }}
              >
                <span style={{ fontSize: "15px", color: "#015F70", fontWeight: "600" }}>
                  ✓ Thanks. The TrueMatch team will verify it and add it to matches.
                </span>
                <button
                  onClick={v.closeThanks}
                  aria-label="Close"
                  style={{
                    minHeight: "36px",
                    minWidth: "36px",
                    border: "none",
                    borderRadius: "999px",
                    background: "#F1F5F8",
                    color: "#3B4A5E",
                    fontSize: "16px",
                    cursor: "pointer",
                  }}
                >
                  ✕
                </button>
              </div>
            </>
          ) : null}
          {v.sf.open ? (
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
                  <h2 style={{ margin: "0", fontSize: "22px" }}>Suggest a food resource</h2>
                  <span style={{ fontSize: "15px", color: "#46566B" }}>
                    Know a local pantry or meal program that isn't listed? Just the basics. The TrueMatch team will
                    check the rest before it's added.
                  </span>
                </div>
                {v.sf.isOne ? (
                  <>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
                        gap: "14px",
                      }}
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
                          value={v.sf.name}
                          onChange={v.sf.onName}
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
                        City or county
                        <input
                          value={v.sf.city}
                          onChange={v.sf.onCity}
                          placeholder="e.g. Ayden or Pitt County"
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
                        <span>
                          {"Link "}
                          <span style={{ fontWeight: "400", color: "#5F6E82" }}>(if you have one)</span>
                        </span>
                        <input
                          type="url"
                          value={v.sf.link}
                          onChange={v.sf.onLink}
                          placeholder="Website or Facebook page"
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
                        <span>
                          {"Hours "}
                          <span style={{ fontWeight: "400", color: "#5F6E82" }}>(if you know them)</span>
                        </span>
                        <input
                          value={v.sf.hours}
                          onChange={v.sf.onHours}
                          placeholder="e.g. Tuesdays 10–12"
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
                    {v.sf.hasErr ? (
                      <>
                        <p role="alert" style={{ margin: "0", fontSize: "15px", color: "#C0392B", fontWeight: "600" }}>
                          {v.sf.err}
                        </p>
                      </>
                    ) : null}
                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                      <button
                        onClick={v.sf.send}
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
                        Send suggestion
                      </button>
                      <button
                        onClick={v.sf.cancel}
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
                      <button
                        onClick={v.sf.toList}
                        style={{
                          minHeight: "44px",
                          border: "none",
                          background: "none",
                          padding: "0 4px",
                          fontSize: "15px",
                          fontWeight: "600",
                          color: "#017A8F",
                          cursor: "pointer",
                          textDecoration: "underline",
                        }}
                      >
                        Have a whole list? Send a file instead
                      </button>
                    </div>
                  </>
                ) : null}
                {v.sf.isList ? (
                  <>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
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
                        Your list or document
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,image/*"
                          onChange={v.sf.onFile}
                          style={{
                            fontSize: "16px",
                            border: "1px solid #DDE3E8",
                            borderRadius: "12px",
                            background: "#fff",
                            color: "#011A3C",
                            width: "100%",
                            padding: "10px 12px",
                            minHeight: "52px",
                          }}
                        />
                      </label>
                      <span style={{ fontSize: "13px", color: "#5F6E82", marginTop: "-6px" }}>
                        PDF, Word, Excel or CSV, or a photo of a printed list.
                      </span>
                      {v.sf.hasFile ? (
                        <>
                          <span style={{ fontSize: "14px", fontWeight: "600", color: "#015F70" }}>
                            {"Ready to send: "}
                            {v.sf.fileName}
                          </span>
                        </>
                      ) : null}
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
                        <span>
                          {"Note "}
                          <span style={{ fontWeight: "400", color: "#5F6E82" }}>(optional)</span>
                        </span>
                        <input
                          value={v.sf.listNote}
                          onChange={v.sf.onListNote}
                          placeholder="e.g. My Greenville list, updated last month"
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
                      <div
                        role="note"
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "4px",
                          padding: "12px 14px",
                          borderRadius: "12px",
                          background: "#FFF3CC",
                          color: "#5C4100",
                          fontSize: "14px",
                          lineHeight: "1.45",
                        }}
                      >
                        <strong>Before you send</strong>
                        <span>Please remove patient names and any health information from the list.</span>
                        <span>
                          The TrueMatch team checks every place with the site before it can be used in matches.
                        </span>
                      </div>
                    </div>
                    {v.sf.hasErr ? (
                      <>
                        <p role="alert" style={{ margin: "0", fontSize: "15px", color: "#C0392B", fontWeight: "600" }}>
                          {v.sf.err}
                        </p>
                      </>
                    ) : null}
                    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                      <button
                        onClick={v.sf.sendList}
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
                        Send list
                      </button>
                      <button
                        onClick={v.sf.cancel}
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
                      <button
                        onClick={v.sf.toOne}
                        style={{
                          minHeight: "44px",
                          border: "none",
                          background: "none",
                          padding: "0 4px",
                          fontSize: "15px",
                          fontWeight: "600",
                          color: "#017A8F",
                          cursor: "pointer",
                        }}
                      >
                        ‹ Suggest one place instead
                      </button>
                    </div>
                  </>
                ) : null}
              </section>
            </>
          ) : null}
          <section style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <h2
              style={{
                margin: "0",
                fontSize: "12px",
                textTransform: "uppercase",
                letterSpacing: "0.14em",
                color: "#9FEAF5",
                fontFamily: "Inter,sans-serif",
                fontWeight: "600",
              }}
            >
              Needs attention
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(230px,1fr))", gap: "10px" }}>
              {v.attention.map((a, index) => (
                <button
                  key={index}
                  className="hv-5"
                  onClick={a.pick}
                  aria-pressed={a.pressed}
                  style={{
                    minHeight: "76px",
                    textAlign: "left",
                    border: a.cardBorder,
                    borderRadius: "16px",
                    background: "#fff",
                    boxShadow: a.cardShadow,
                    transition: "transform .15s ease,box-shadow .15s ease",
                    padding: "12px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    cursor: "pointer",
                    color: "#011A3C",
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
                      fontSize: "17px",
                      fontWeight: "800",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {a.icon}
                  </span>
                  <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                    <strong style={{ fontSize: "16px" }}>{a.first}</strong>
                    <span style={{ fontSize: "14px" }}>{a.text}</span>
                  </span>
                </button>
              ))}
              {v.noAttention ? (
                <>
                  <span style={{ fontSize: "15px", color: "#56657A" }}>Nothing needs attention.</span>
                </>
              ) : null}
            </div>
          </section>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "20px", alignItems: "flex-start" }}>
            <section
              style={{
                background: "#fff",
                border: "1px solid #E8EDF1",
                borderRadius: "20px",
                boxShadow:
                  "0 0 0 1px rgba(1,26,60,0.03),0 1px 2px rgba(1,26,60,0.06),0 10px 20px -8px rgba(1,26,60,0.12),0 28px 56px -18px rgba(1,26,60,0.22),inset 0 1px 0 rgba(255,255,255,0.95)",
                padding: "8px 0",
                display: "flex",
                flexDirection: "column",
                flex: "1 1 300px",
                maxWidth: "360px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "10px",
                  padding: "10px 12px 10px 18px",
                  flexWrap: "wrap",
                }}
              >
                <h2
                  style={{
                    margin: "0",
                    fontSize: "12px",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "#56657A",
                    fontFamily: "Inter,sans-serif",
                    fontWeight: "600",
                    whiteSpace: "nowrap",
                  }}
                >
                  Patients ({v.rowCount})
                </h2>
                <input
                  type="search"
                  placeholder="Search name"
                  value={v.query}
                  onChange={v.onQuery}
                  style={{
                    flex: "1 1 140px",
                    maxWidth: "190px",
                    minHeight: "44px",
                    fontSize: "16px",
                    padding: "0 12px",
                    border: "1px solid #DDE3E8",
                    borderRadius: "10px",
                    background: "#fff",
                    outlineColor: "#017A8F",
                  }}
                />
              </div>
              {v.hasAttFilter ? (
                <>
                  <div
                    style={{
                      margin: "0 12px 10px",
                      padding: "8px 8px 8px 14px",
                      borderRadius: "12px",
                      background: "#E2F4F7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    <span style={{ fontSize: "14px", lineHeight: "1.35", color: "#015F70" }}>
                      <strong>{v.attLabel}</strong>
                      {" · "}
                      {v.attCount}
                    </span>
                    <button
                      className="hv-6"
                      onClick={v.clearAtt}
                      style={{
                        minHeight: "36px",
                        padding: "0 14px",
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
              <div style={{ maxHeight: "660px", overflowY: "auto", display: "flex", flexDirection: "column" }}>
                {v.noRows ? (
                  <>
                    <p
                      style={{
                        margin: "0",
                        padding: "16px 18px",
                        fontSize: "16px",
                        color: "#56657A",
                        borderTop: "1px solid #EDF1F4",
                      }}
                    >
                      No patient named “{v.query}”.
                    </p>
                  </>
                ) : null}
                {v.rows.map((r, index) => (
                  <div
                    key={index}
                    className="hv-7"
                    style={{
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "8px 12px 8px 6px",
                      borderTop: "1px solid #EDF1F4",
                      background: r.bg,
                      borderLeft: `4px solid ${r.edge}`,
                      transition: "transform .15s ease,box-shadow .15s ease",
                    }}
                  >
                    <button
                      onClick={r.pick}
                      style={{
                        flex: "1",
                        minHeight: "56px",
                        border: "none",
                        background: "none",
                        textAlign: "left",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                        padding: "0 8px",
                        color: "#011A3C",
                      }}
                    >
                      <strong style={{ fontSize: "18px" }}>{r.first}</strong>
                      <span
                        style={{
                          fontSize: "14px",
                          display: "flex",
                          gap: "10px",
                          alignItems: "center",
                          flexWrap: "wrap",
                        }}
                      >
                        {r.badge}
                        {r.hasFb ? (
                          <>
                            <span
                              style={{
                                fontSize: "12px",
                                fontWeight: "700",
                                border: "1px solid #DDE3E8",
                                borderRadius: "4px",
                                padding: "1px 6px",
                              }}
                            >
                              ” Feedback
                            </span>
                          </>
                        ) : null}
                      </span>
                    </button>
                    <button
                      className="hv-2"
                      onClick={r.pick}
                      style={{
                        minHeight: "44px",
                        minWidth: "88px",
                        padding: "0 18px",
                        fontSize: "14px",
                        fontWeight: "600",
                        border: "none",
                        borderRadius: "999px",
                        background: "#F1F5F8",
                        color: "#017A8F",
                        cursor: "pointer",
                      }}
                    >
                      {r.action}
                    </button>
                  </div>
                ))}
              </div>
            </section>
            <section
              style={{
                background: "#fff",
                border: "1px solid #E8EDF1",
                borderRadius: "20px",
                boxShadow:
                  "0 0 0 1px rgba(1,152,176,0.10),0 1px 2px rgba(1,26,60,0.06),0 10px 20px -8px rgba(1,26,60,0.12),0 34px 70px -24px rgba(1,152,176,0.40),inset 0 1px 0 rgba(255,255,255,0.95)",
                padding: "22px",
                display: "flex",
                flexDirection: "column",
                gap: "20px",
                flex: "1 1 440px",
                minWidth: "0",
              }}
            >
              {v.noSel ? (
                <>
                  <p style={{ margin: "0", fontSize: "18px", color: "#46566B", padding: "24px 0" }}>
                    Pick a patient from the list.
                  </p>
                </>
              ) : null}
              {v.hasSel ? (
                <>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <h2
                      style={{
                        margin: "0",
                        fontSize: "26px",
                        letterSpacing: "-0.01em",
                        display: "flex",
                        alignItems: "baseline",
                        gap: "10px",
                        flexWrap: "wrap",
                      }}
                    >
                      {v.sel.first}
                      <span style={{ fontSize: "14px", fontWeight: "400", color: "#56657A" }}>
                        {"ZIP "}
                        {v.sel.zipText}
                      </span>
                    </h2>
                    <span style={{ fontSize: "16px" }}>{v.sel.badge}</span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "flex-start",
                      gap: "12px 16px",
                      background: "#F1F5F8",
                      borderRadius: "14px",
                      padding: "14px 14px",
                      boxShadow: "inset 0 2px 4px rgba(1,26,60,0.07),inset 0 0 0 1px rgba(1,26,60,0.05)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                        position: "relative",
                        flex: "1 1 120px",
                        minWidth: "115px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#56657A",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                        }}
                      >
                        Diet limits
                      </span>
                      <div style={{ display: "flex", gap: "4px 10px", flexWrap: "wrap", alignItems: "baseline" }}>
                        <span style={{ fontSize: "16px" }}>{v.sel.limitsText}</span>
                        {v.sel.canAddLimit ? (
                          <>
                            <button
                              className="hv-8"
                              onClick={v.sel.toggleLimitMenu}
                              aria-label="Add diet limit"
                              title="Add diet limit"
                              style={{
                                minHeight: "28px",
                                padding: "0 4px",
                                border: "none",
                                background: "none",
                                fontSize: "14px",
                                fontWeight: "600",
                                cursor: "pointer",
                                color: "#016E81",
                              }}
                            >
                              + Add
                            </button>
                          </>
                        ) : null}
                      </div>
                      {v.sel.limitMenu ? (
                        <>
                          <div
                            style={{
                              position: "absolute",
                              top: "100%",
                              left: "0",
                              zIndex: "5",
                              marginTop: "6px",
                              background: "#fff",
                              border: "1px solid #DDE3E8",
                              borderRadius: "10px",
                              padding: "6px",
                              display: "flex",
                              flexDirection: "column",
                              minWidth: "200px",
                              boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
                            }}
                          >
                            {v.sel.limitOptions.map((o, index) => (
                              <button
                                key={index}
                                className="hv-9"
                                onClick={o.add}
                                style={{
                                  minHeight: "44px",
                                  textAlign: "left",
                                  padding: "0 12px",
                                  border: "none",
                                  borderRadius: "6px",
                                  background: "#fff",
                                  fontSize: "15px",
                                  cursor: "pointer",
                                }}
                              >
                                {"+ "}
                                {o.t}
                              </button>
                            ))}
                            <div
                              style={{
                                display: "flex",
                                gap: "6px",
                                padding: "6px 4px 4px",
                                borderTop: "1px solid #EDF1F4",
                                marginTop: "2px",
                              }}
                            >
                              <input
                                value={v.sel.limitTyped}
                                onChange={v.sel.onLimitTyped}
                                onKeyDown={v.sel.limitKey}
                                placeholder="Type a limit"
                                style={{
                                  flex: "1",
                                  minWidth: "0",
                                  minHeight: "44px",
                                  fontSize: "15px",
                                  padding: "0 10px",
                                  border: "1px solid #DDE3E8",
                                  borderRadius: "10px",
                                }}
                              />
                              <button
                                onClick={v.sel.addTyped}
                                aria-label="Add typed limit"
                                title="Add"
                                style={{
                                  flex: "none",
                                  width: "44px",
                                  height: "44px",
                                  border: "none",
                                  borderRadius: "50%",
                                  background: "#011A3C",
                                  color: "#fff",
                                  fontSize: "22px",
                                  lineHeight: "1",
                                  cursor: "pointer",
                                }}
                              >
                                +
                              </button>
                            </div>
                            {v.sel.limitAdded.map((o, index) => (
                              <button
                                key={index}
                                className="hv-9"
                                onClick={o.rm}
                                style={{
                                  minHeight: "44px",
                                  textAlign: "left",
                                  padding: "0 12px",
                                  border: "none",
                                  borderTop: "1px solid #EDF1F4",
                                  background: "#fff",
                                  fontSize: "15px",
                                  cursor: "pointer",
                                  color: "#46566B",
                                }}
                              >
                                {"− Remove "}
                                {o.t}
                              </button>
                            ))}
                          </div>
                        </>
                      ) : null}
                    </div>
                    <div
                      title="Tap a day to change"
                      style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "0 0 auto" }}
                    >
                      <span
                        style={{
                          fontSize: "12px",
                          color: "#56657A",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                        }}
                      >
                        Treatment days
                      </span>
                      <div style={{ display: "flex", gap: "3px" }}>
                        {v.sel.dayChips.map((d, index) => (
                          <button
                            key={index}
                            onClick={d.toggle}
                            aria-pressed={d.on}
                            title={d.title}
                            style={{
                              width: "28px",
                              height: "34px",
                              padding: "0",
                              borderRadius: "6px",
                              border: `1.5px solid ${d.border}`,
                              background: d.bg,
                              color: d.color,
                              fontSize: "12px",
                              fontWeight: "600",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              cursor: "pointer",
                            }}
                          >
                            {d.d}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "0 0 auto" }}>
                      <span
                        id="pref-label"
                        style={{
                          fontSize: "12px",
                          color: "#56657A",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                        }}
                      >
                        Prefers
                      </span>
                      <div
                        role="group"
                        aria-labelledby="pref-label"
                        style={{ display: "flex", flexDirection: "column", gap: "3px" }}
                      >
                        {v.sel.prefOpts.map((o, index) => (
                          <button
                            key={index}
                            onClick={o.pick}
                            aria-pressed={o.pressed}
                            style={{
                              minHeight: "24px",
                              padding: "0 10px",
                              fontSize: "12.5px",
                              fontWeight: "600",
                              border: `1.5px solid ${o.border}`,
                              borderRadius: "999px",
                              background: o.bg,
                              color: o.color,
                              cursor: "pointer",
                              textAlign: "center",
                            }}
                          >
                            {o.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div
                      title="Medicaid or Medicare meal benefit"
                      style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "0 0 auto" }}
                    >
                      <span
                        id="benefit-label"
                        style={{
                          fontSize: "12px",
                          color: "#56657A",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                        }}
                      >
                        Meal benefit
                      </span>
                      <button
                        onClick={v.sel.toggleBenefit}
                        role="switch"
                        aria-checked={v.sel.benefitOn}
                        aria-labelledby="benefit-label"
                        style={{
                          alignSelf: "flex-start",
                          minHeight: "36px",
                          padding: "0",
                          border: "none",
                          background: "none",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          fontSize: "16px",
                          color: "#011A3C",
                        }}
                      >
                        <span
                          style={{
                            position: "relative",
                            width: "44px",
                            height: "24px",
                            borderRadius: "12px",
                            border: "1px solid #DDE3E8",
                            background: v.sel.benefitTrack,
                            flex: "none",
                          }}
                        >
                          <span
                            style={{
                              position: "absolute",
                              top: "2px",
                              left: v.sel.benefitKnobX,
                              width: "16px",
                              height: "16px",
                              borderRadius: "50%",
                              background: v.sel.benefitKnob,
                            }}
                          ></span>
                        </span>
                        {v.sel.benefitText}
                      </button>
                    </div>
                    <div
                      title="Share the food list with the food partner"
                      style={{ display: "flex", flexDirection: "column", gap: "6px", flex: "0 0 auto" }}
                    >
                      <span
                        id="share-label"
                        style={{
                          fontSize: "12px",
                          color: "#56657A",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                        }}
                      >
                        Share list
                      </span>
                      <button
                        onClick={v.sel.toggleShare}
                        role="switch"
                        aria-checked={v.sel.shareOn}
                        aria-labelledby="share-label"
                        style={{
                          alignSelf: "flex-start",
                          minHeight: "36px",
                          padding: "0",
                          border: "none",
                          background: "none",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          fontSize: "16px",
                          color: "#011A3C",
                        }}
                      >
                        <span
                          style={{
                            position: "relative",
                            width: "44px",
                            height: "24px",
                            borderRadius: "12px",
                            border: "1px solid #DDE3E8",
                            background: v.sel.shareTrack,
                            flex: "none",
                          }}
                        >
                          <span
                            style={{
                              position: "absolute",
                              top: "2px",
                              left: v.sel.shareKnobX,
                              width: "16px",
                              height: "16px",
                              borderRadius: "50%",
                              background: v.sel.shareKnob,
                            }}
                          ></span>
                        </span>
                        {v.sel.shareText}
                      </button>
                    </div>
                  </div>
                  {v.sel.hasFb ? (
                    <>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          border: "1px solid #DDE3E8",
                          borderRadius: "10px",
                          padding: "12px 14px",
                        }}
                      >
                        <span
                          style={{
                            flex: "none",
                            width: "32px",
                            height: "32px",
                            borderRadius: "10px",
                            background: "#E2F4F7",
                            color: "#017A8F",
                            fontSize: "15px",
                            fontWeight: "800",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          ”
                        </span>
                        <span style={{ fontSize: "16px" }}>
                          <strong>
                            {v.sel.first}
                            {" told us:"}
                          </strong>{" "}
                          {v.sel.fbText}
                        </span>
                      </div>
                    </>
                  ) : null}
                  {v.showMatches ? (
                    <>
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        {v.hasTop ? (
                          <>
                            <h3 style={{ margin: "0", fontSize: "18px" }}>Top matches</h3>
                            <p style={{ margin: "0", fontSize: "15px", color: "#3B4A5E" }}>{v.matchNote}</p>
                          </>
                        ) : null}
                        {v.top1.map((m, index) => (
                          <div
                            key={index}
                            style={{
                              background: "#fff",
                              border: `${m.bw} solid ${m.bc}`,
                              borderRadius: "14px",
                              boxShadow: m.shadow,
                              padding: "14px 16px",
                              display: "flex",
                              alignItems: "center",
                              gap: "14px",
                              flexWrap: "wrap",
                            }}
                          >
                            <span
                              style={{
                                flex: "none",
                                width: "32px",
                                height: "32px",
                                borderRadius: "50%",
                                background: m.rankBg,
                                color: m.rankColor,
                                fontWeight: "700",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              {m.rank}
                            </span>
                            <div
                              style={{
                                flex: "1",
                                minWidth: "200px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "5px",
                              }}
                            >
                              <strong style={{ fontSize: "17px" }}>{m.name}</strong>
                              <span style={{ fontSize: "14px", color: "#3B4A5E" }}>
                                {"Open "}
                                {m.openText}
                                {" · "}
                                {m.modeText}
                              </span>
                              <span style={{ fontSize: "13px", color: "#56657A" }}>{m.addr}</span>
                              {m.hasElig ? (
                                <>
                                  <span style={{ fontSize: "13px", color: "#3B4A5E", fontWeight: "600" }}>
                                    {m.elig}
                                  </span>
                                </>
                              ) : null}
                              {m.hasHave ? (
                                <>
                                  <span style={{ fontSize: "13px", color: "#3B4A5E" }}>{m.haveText}</span>
                                </>
                              ) : null}
                              <span
                                style={{
                                  alignSelf: "flex-start",
                                  fontSize: "13px",
                                  padding: "3px 9px",
                                  borderRadius: "20px",
                                  background: "#E2F4F7",
                                  color: "#015F70",
                                  fontWeight: "600",
                                }}
                              >
                                {m.tag}
                              </span>
                            </div>
                            {m.isTop ? (
                              <>
                                <button
                                  className="hv-10"
                                  onClick={m.send}
                                  style={{
                                    minHeight: "56px",
                                    padding: "0 32px",
                                    fontSize: "18px",
                                    fontWeight: "600",
                                    border: "none",
                                    borderRadius: "10px",
                                    background: "#017A8F",
                                    color: "#fff",
                                    cursor: "pointer",
                                  }}
                                >
                                  Send
                                </button>
                              </>
                            ) : null}
                          </div>
                        ))}
                        <div
                          role="group"
                          aria-label="More about matches"
                          style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
                        >
                          {v.hasTopRest ? (
                            <>
                              <button
                                onClick={v.mtMore.toggle}
                                aria-expanded={v.mtMore.open}
                                style={{
                                  minHeight: "36px",
                                  padding: "0 14px",
                                  fontSize: "14px",
                                  fontWeight: "600",
                                  borderRadius: "999px",
                                  cursor: "pointer",
                                  border: `1px solid ${v.mtMore.border}`,
                                  background: v.mtMore.bg,
                                  color: v.mtMore.color,
                                }}
                              >
                                {v.topRestLabel}
                              </button>
                            </>
                          ) : null}
                          {v.hasFail ? (
                            <>
                              <button
                                onClick={v.mtWhy.toggle}
                                aria-expanded={v.mtWhy.open}
                                style={{
                                  minHeight: "36px",
                                  padding: "0 14px",
                                  fontSize: "14px",
                                  fontWeight: "600",
                                  borderRadius: "999px",
                                  cursor: "pointer",
                                  border: `1px solid ${v.mtWhy.border}`,
                                  background: v.mtWhy.bg,
                                  color: v.mtWhy.color,
                                }}
                              >
                                {"Why not others · "}
                                {v.failCount}
                              </button>
                            </>
                          ) : null}
                        </div>
                        {v.mtMore.on ? (
                          <>
                            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                              {v.topRest.map((m, index) => (
                                <div
                                  key={index}
                                  style={{
                                    background: "#fff",
                                    border: `${m.bw} solid ${m.bc}`,
                                    borderRadius: "14px",
                                    boxShadow: m.shadow,
                                    padding: "14px 16px",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "14px",
                                    flexWrap: "wrap",
                                  }}
                                >
                                  <span
                                    style={{
                                      flex: "none",
                                      width: "32px",
                                      height: "32px",
                                      borderRadius: "50%",
                                      background: m.rankBg,
                                      color: m.rankColor,
                                      fontWeight: "700",
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                    }}
                                  >
                                    {m.rank}
                                  </span>
                                  <div
                                    style={{
                                      flex: "1",
                                      minWidth: "200px",
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "5px",
                                    }}
                                  >
                                    <strong style={{ fontSize: "17px" }}>{m.name}</strong>
                                    <span style={{ fontSize: "14px", color: "#3B4A5E" }}>
                                      {"Open "}
                                      {m.openText}
                                      {" · "}
                                      {m.modeText}
                                    </span>
                                    <span style={{ fontSize: "13px", color: "#56657A" }}>{m.addr}</span>
                                    {m.hasElig ? (
                                      <>
                                        <span style={{ fontSize: "13px", color: "#3B4A5E", fontWeight: "600" }}>
                                          {m.elig}
                                        </span>
                                      </>
                                    ) : null}
                                    {m.hasHave ? (
                                      <>
                                        <span style={{ fontSize: "13px", color: "#3B4A5E" }}>{m.haveText}</span>
                                      </>
                                    ) : null}
                                    <span
                                      style={{
                                        alignSelf: "flex-start",
                                        fontSize: "13px",
                                        padding: "3px 9px",
                                        borderRadius: "20px",
                                        background: "#E2F4F7",
                                        color: "#015F70",
                                        fontWeight: "600",
                                      }}
                                    >
                                      {m.tag}
                                    </span>
                                  </div>
                                  {m.altClosed ? (
                                    <>
                                      <button
                                        className="hv-2"
                                        onClick={m.pickAlt}
                                        style={{
                                          minHeight: "48px",
                                          padding: "0 22px",
                                          fontSize: "16px",
                                          fontWeight: "600",
                                          border: "1.5px solid #017A8F",
                                          borderRadius: "10px",
                                          background: "#fff",
                                          color: "#017A8F",
                                          cursor: "pointer",
                                        }}
                                      >
                                        Send this instead
                                      </button>
                                    </>
                                  ) : null}
                                  {m.altOpen ? (
                                    <>
                                      <div
                                        style={{
                                          flex: "1 1 100%",
                                          display: "flex",
                                          flexDirection: "column",
                                          gap: "8px",
                                          paddingTop: "8px",
                                          borderTop: "1px solid #EDF1F4",
                                        }}
                                      >
                                        <span style={{ fontSize: "14px", fontWeight: "600", color: "#3B4A5E" }}>
                                          {"Why this one instead of #1? "}
                                          <span style={{ fontWeight: "400", color: "#5F6E82" }}>(optional)</span>
                                        </span>
                                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                          {m.reasons.map((x, index) => (
                                            <button
                                              key={index}
                                              className="hv-2"
                                              onClick={x.go}
                                              style={{
                                                minHeight: "44px",
                                                padding: "0 14px",
                                                fontSize: "14px",
                                                fontWeight: "600",
                                                border: "1px solid #CFE6EB",
                                                borderRadius: "999px",
                                                background: "#fff",
                                                color: "#015F70",
                                                cursor: "pointer",
                                              }}
                                            >
                                              {x.r}
                                            </button>
                                          ))}
                                        </div>
                                        <div style={{ display: "flex", gap: "14px", alignItems: "center" }}>
                                          <button
                                            onClick={m.sendNoReason}
                                            style={{
                                              minHeight: "40px",
                                              padding: "0 16px",
                                              fontSize: "14px",
                                              fontWeight: "600",
                                              border: "none",
                                              borderRadius: "10px",
                                              background: "#017A8F",
                                              color: "#fff",
                                              cursor: "pointer",
                                            }}
                                          >
                                            Send without a reason
                                          </button>
                                          <button
                                            onClick={m.cancelAlt}
                                            style={{
                                              minHeight: "40px",
                                              border: "none",
                                              background: "none",
                                              fontSize: "14px",
                                              color: "#3B4A5E",
                                              textDecoration: "underline",
                                              cursor: "pointer",
                                            }}
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      </div>
                                    </>
                                  ) : null}
                                </div>
                              ))}
                            </div>
                          </>
                        ) : null}
                        {v.mtWhy.on ? (
                          <>
                            <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "14px" }}>
                              {v.failShown.map((x, index) => (
                                <div
                                  key={index}
                                  style={{
                                    background: "#F4F7F9",
                                    borderRadius: "10px",
                                    padding: "7px 12px",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    gap: "4px 14px",
                                    flexWrap: "wrap",
                                    color: "#5F6E82",
                                  }}
                                >
                                  <span style={{ fontWeight: "600" }}>{x.name}</span>
                                  <span style={{ color: "#3B4A5E" }}>{x.reasonText}</span>
                                </div>
                              ))}
                              {v.failMore ? (
                                <>
                                  <button
                                    onClick={v.failToggle}
                                    style={{
                                      alignSelf: "flex-start",
                                      minHeight: "36px",
                                      border: "none",
                                      background: "none",
                                      padding: "0",
                                      color: "#017A8F",
                                      fontSize: "14px",
                                      fontWeight: "600",
                                      cursor: "pointer",
                                    }}
                                  >
                                    {v.failToggleLabel}
                                  </button>
                                </>
                              ) : null}
                            </div>
                          </>
                        ) : null}
                        {v.noTop ? (
                          <>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "flex-start",
                                gap: "12px",
                                border: "1px solid #DDE3E8",
                                borderRadius: "12px",
                                padding: "14px 16px",
                              }}
                            >
                              <span
                                aria-hidden="true"
                                style={{
                                  flex: "none",
                                  width: "32px",
                                  height: "32px",
                                  borderRadius: "10px",
                                  background: "#E2F4F7",
                                  color: "#017A8F",
                                  fontSize: "16px",
                                  fontWeight: "800",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                !
                              </span>
                              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                                <strong style={{ fontSize: "18px" }}>
                                  {"No partner fits all of "}
                                  {v.sel.first}'s needs
                                </strong>
                                <span style={{ fontSize: "15px", lineHeight: "1.4", color: "#3B4A5E" }}>
                                  These are the closest options. Talk them over with the patient before sending. The
                                  referral will note what it misses.
                                </span>
                              </div>
                            </div>
                            {v.closest.map((c, index) => (
                              <div
                                key={index}
                                style={{
                                  background: "#fff",
                                  border: "1px solid #E8EDF1",
                                  borderRadius: "14px",
                                  boxShadow:
                                    "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -8px rgba(1,26,60,0.16),inset 0 1px 0 rgba(255,255,255,0.95)",
                                  padding: "14px 16px",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "14px",
                                  flexWrap: "wrap",
                                }}
                              >
                                <div
                                  style={{
                                    flex: "1",
                                    minWidth: "220px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "5px",
                                  }}
                                >
                                  <strong style={{ fontSize: "17px" }}>{c.name}</strong>
                                  <span style={{ fontSize: "14px", color: "#3B4A5E" }}>
                                    {"Open "}
                                    {c.openText}
                                    {" · "}
                                    {c.modeText}
                                  </span>
                                  <span style={{ fontSize: "13px", color: "#56657A" }}>{c.addr}</span>
                                  {c.hasElig ? (
                                    <>
                                      <span style={{ fontSize: "13px", color: "#3B4A5E", fontWeight: "600" }}>
                                        {c.elig}
                                      </span>
                                    </>
                                  ) : null}
                                  <div
                                    style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "4px" }}
                                  >
                                    {c.misses.map((x, index) => (
                                      <div
                                        key={index}
                                        style={{
                                          display: "flex",
                                          flexDirection: "column",
                                          gap: "1px",
                                          background: "#F4F7F9",
                                          borderRadius: "10px",
                                          padding: "6px 10px",
                                        }}
                                      >
                                        <span style={{ fontSize: "14px", fontWeight: "700" }}>
                                          {"Misses: "}
                                          {x.r}
                                        </span>
                                        {x.hasT ? (
                                          <>
                                            <span style={{ fontSize: "13px", color: "#3B4A5E" }}>{x.t}</span>
                                          </>
                                        ) : null}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                                <button
                                  className="hv-11"
                                  onClick={c.send}
                                  style={{
                                    minHeight: "52px",
                                    padding: "0 20px",
                                    fontSize: "16px",
                                    fontWeight: "600",
                                    border: "1px solid #DDE3E8",
                                    borderRadius: "10px",
                                    background: "#fff",
                                    color: "#011A3C",
                                    cursor: "pointer",
                                  }}
                                >
                                  Send anyway
                                </button>
                              </div>
                            ))}
                            {v.noClosest ? (
                              <>
                                <p style={{ margin: "0", fontSize: "15px", color: "#3B4A5E" }}>
                                  No partner is close enough to suggest. Check the list below, or reach out to the
                                  patient's health plan for other options.
                                </p>
                              </>
                            ) : null}
                          </>
                        ) : null}
                      </div>
                    </>
                  ) : null}
                  {v.showReferral ? (
                    <>
                      <div
                        style={{
                          background: "#fff",
                          border: "1px solid #E8EDF1",
                          borderRadius: "14px",
                          boxShadow:
                            "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -8px rgba(1,26,60,0.16),inset 0 1px 0 rgba(255,255,255,0.95)",
                          padding: "16px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                        }}
                      >
                        <span
                          style={{
                            fontSize: "13px",
                            color: "#56657A",
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                          }}
                        >
                          Referral
                        </span>
                        <strong style={{ fontSize: "18px" }}>{v.ref.headline}</strong>
                        <span style={{ fontSize: "15px", color: "#3B4A5E" }}>{v.ref.detail}</span>
                        {v.ref.showPhone ? (
                          <>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "6px 10px",
                                flexWrap: "wrap",
                                fontSize: "14px",
                                color: "#3B4A5E",
                              }}
                            >
                              <span>
                                <span aria-hidden="true" style={{ color: "#017A8F", marginRight: "6px" }}>
                                  ✉
                                </span>
                                {v.ref.phoneVerb}{" "}
                                <strong style={{ whiteSpace: "nowrap", color: "#011A3C" }}>{v.ref.phone}</strong>
                              </span>
                              <span aria-hidden="true" style={{ color: "#8A97A8" }}>
                                ·
                              </span>
                              <button
                                onClick={v.ref.editPhone}
                                style={{
                                  minHeight: "32px",
                                  padding: "0 4px",
                                  fontSize: "14px",
                                  fontWeight: "600",
                                  border: "none",
                                  background: "none",
                                  color: "#017A8F",
                                  textDecoration: "underline",
                                  textUnderlineOffset: "3px",
                                  cursor: "pointer",
                                }}
                              >
                                Change
                              </button>
                            </div>
                          </>
                        ) : null}
                        {v.ref.editingPhone ? (
                          <>
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "8px",
                                background: "#F4F7F9",
                                borderRadius: "10px",
                                padding: "10px 12px",
                              }}
                            >
                              <div
                                role="group"
                                aria-label="Send the link by"
                                style={{ display: "flex", alignItems: "center", gap: "6px" }}
                              >
                                <span
                                  style={{ fontSize: "13px", fontWeight: "600", color: "#56657A", marginRight: "2px" }}
                                >
                                  Send by
                                </span>
                                {v.ref.viaOpts.map((o, index) => (
                                  <button
                                    key={index}
                                    onClick={o.pick}
                                    aria-pressed={o.pressed}
                                    style={{
                                      minHeight: "30px",
                                      padding: "0 14px",
                                      fontSize: "13px",
                                      fontWeight: "600",
                                      border: `1.5px solid ${o.border}`,
                                      borderRadius: "999px",
                                      background: o.bg,
                                      color: o.color,
                                      cursor: "pointer",
                                    }}
                                  >
                                    {o.label}
                                  </button>
                                ))}
                              </div>
                              <label
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "6px",
                                  fontSize: "14px",
                                  fontWeight: "600",
                                  color: "#3B4A5E",
                                }}
                              >
                                {v.ref.ceLabel}
                                <input
                                  type={v.ref.ceType}
                                  autoComplete="off"
                                  placeholder={v.ref.ceHolder}
                                  value={v.ref.phoneIn}
                                  onChange={v.ref.onPhoneIn}
                                  style={{
                                    minHeight: "40px",
                                    fontSize: "15px",
                                    padding: "0 12px",
                                    border: "1.5px solid #CFD8E0",
                                    borderRadius: "8px",
                                    background: "#fff",
                                    color: "#011A3C",
                                    maxWidth: "300px",
                                  }}
                                />
                              </label>
                              {v.ref.hasPhoneErr ? (
                                <>
                                  <span role="alert" style={{ fontSize: "13px", fontWeight: "600", color: "#C0392B" }}>
                                    {v.ref.phoneErr}
                                  </span>
                                </>
                              ) : null}
                              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                                <button
                                  onClick={v.ref.savePhone}
                                  style={{
                                    minHeight: "36px",
                                    padding: "0 14px",
                                    fontSize: "14px",
                                    fontWeight: "600",
                                    border: "none",
                                    borderRadius: "8px",
                                    background: "#011A3C",
                                    color: "#fff",
                                    cursor: "pointer",
                                  }}
                                >
                                  Save and resend
                                </button>
                                <button
                                  onClick={v.ref.cancelPhone}
                                  style={{
                                    minHeight: "36px",
                                    padding: "0 12px",
                                    fontSize: "14px",
                                    fontWeight: "600",
                                    border: "1px solid #DDE3E8",
                                    borderRadius: "8px",
                                    background: "#fff",
                                    color: "#3B4A5E",
                                    cursor: "pointer",
                                  }}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          </>
                        ) : null}
                        {v.ref.hasRematch ? (
                          <>
                            <span
                              style={{
                                display: "flex",
                                gap: "8px",
                                alignItems: "flex-start",
                                fontSize: "14px",
                                lineHeight: "1.4",
                                border: "1px solid #DDE3E8",
                                borderRadius: "10px",
                                padding: "8px 10px",
                              }}
                            >
                              <span aria-hidden="true" style={{ fontWeight: "800" }}>
                                ↻
                              </span>
                              <span>{v.ref.rematchText}</span>
                            </span>
                          </>
                        ) : null}
                        {v.ref.hasAlt ? (
                          <>
                            <span
                              style={{
                                fontSize: "14px",
                                fontWeight: "600",
                                background: "#F4F7F9",
                                borderRadius: "10px",
                                padding: "6px 10px",
                              }}
                            >
                              {v.ref.altText}
                            </span>
                          </>
                        ) : null}
                        {v.ref.hasTrade ? (
                          <>
                            <span
                              style={{
                                fontSize: "14px",
                                fontWeight: "600",
                                background: "#F4F7F9",
                                borderRadius: "10px",
                                padding: "6px 10px",
                              }}
                            >
                              {"Sent with a trade-off: "}
                              {v.ref.tradeText}
                            </span>
                          </>
                        ) : null}
                        <span
                          style={{ fontSize: "14px", color: "#56657A", fontFamily: "ui-monospace,Menlo,monospace" }}
                        >
                          {v.ref.code}
                          {" · "}
                          {v.ref.sentText}
                        </span>
                        {v.ref.canPrint ? (
                          <>
                            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "4px" }}>
                              <button
                                className="hv-11"
                                onClick={v.ref.print}
                                style={{
                                  flex: "none",
                                  minHeight: "44px",
                                  padding: "0 14px",
                                  fontSize: "15px",
                                  fontWeight: "600",
                                  border: "1px solid #DDE3E8",
                                  borderRadius: "10px",
                                  background: "#fff",
                                  cursor: "pointer",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "6px",
                                }}
                              >
                                ⎙ Print
                              </button>
                              <span
                                style={{
                                  fontSize: "13px",
                                  color: "#56657A",
                                  whiteSpace: "nowrap",
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  minWidth: "0",
                                }}
                              >
                                Paper copy for patients without a phone
                              </span>
                            </div>
                          </>
                        ) : null}
                        {v.ref.stale ? (
                          <>
                            <span
                              style={{
                                alignSelf: "flex-start",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "8px",
                                fontSize: "14px",
                                fontWeight: "600",
                                border: "1px solid #DDE3E8",
                                borderRadius: "6px",
                                padding: "4px 10px",
                              }}
                            >
                              <span
                                style={{
                                  width: "18px",
                                  height: "18px",
                                  borderRadius: "4px",
                                  background: "#011A3C",
                                  color: "#fff",
                                  fontSize: "11px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                !
                              </span>
                              No partner response in 3 days
                            </span>
                          </>
                        ) : null}
                      </div>
                    </>
                  ) : null}
                  <details style={{ border: "1px solid #E3E9EE", borderRadius: "12px", padding: "4px 16px" }}>
                    <summary
                      style={{
                        cursor: "pointer",
                        minHeight: "48px",
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "17px",
                        fontWeight: "700",
                      }}
                    >
                      ▸ Foods to choose and skip
                      <span style={{ fontSize: "13px", fontWeight: "400", color: "#56657A" }}>
                        {"for "}
                        {v.sel.first}
                      </span>
                    </summary>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
                        gap: "20px",
                        padding: "4px 0 16px",
                      }}
                    >
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <strong style={{ fontSize: "16px", paddingBottom: "6px" }}>✓ Choose</strong>
                        {v.pick.choose.map((i, index) => (
                          <div
                            key={index}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "8px",
                              borderBottom: "1px solid #EDF1F4",
                              minHeight: "44px",
                            }}
                          >
                            <span style={{ fontSize: "16px" }}>{i.t}</span>
                            <button
                              className="hv-12"
                              onClick={i.rm}
                              aria-label="Remove"
                              title="Remove"
                              style={{
                                flex: "none",
                                width: "36px",
                                height: "36px",
                                border: "1px solid #DDE3E8",
                                borderRadius: "50%",
                                background: "#fff",
                                fontSize: "20px",
                                lineHeight: "1",
                                cursor: "pointer",
                                color: "#3B4A5E",
                              }}
                            >
                              −
                            </button>
                          </div>
                        ))}
                        <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                          <input
                            value={v.pick.addChoose}
                            onChange={v.pick.onChoose}
                            onKeyDown={v.pick.keyChoose}
                            placeholder="Add a food"
                            style={{
                              flex: "1",
                              minWidth: "0",
                              minHeight: "44px",
                              fontSize: "15px",
                              padding: "0 12px",
                              border: "1px solid #DDE3E8",
                              borderRadius: "10px",
                            }}
                          />
                          <button
                            onClick={v.pick.plusChoose}
                            aria-label="Add"
                            title="Add"
                            style={{
                              flex: "none",
                              width: "44px",
                              height: "44px",
                              border: "none",
                              borderRadius: "50%",
                              background: "#011A3C",
                              color: "#fff",
                              fontSize: "24px",
                              lineHeight: "1",
                              cursor: "pointer",
                            }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <strong style={{ fontSize: "16px", paddingBottom: "6px" }}>✕ Skip</strong>
                        {v.pick.skip.map((i, index) => (
                          <div
                            key={index}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "8px",
                              borderBottom: "1px solid #EDF1F4",
                              minHeight: "44px",
                            }}
                          >
                            <span style={{ fontSize: "16px" }}>{i.t}</span>
                            <button
                              className="hv-12"
                              onClick={i.rm}
                              aria-label="Remove"
                              title="Remove"
                              style={{
                                flex: "none",
                                width: "36px",
                                height: "36px",
                                border: "1px solid #DDE3E8",
                                borderRadius: "50%",
                                background: "#fff",
                                fontSize: "20px",
                                lineHeight: "1",
                                cursor: "pointer",
                                color: "#3B4A5E",
                              }}
                            >
                              −
                            </button>
                          </div>
                        ))}
                        <div style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
                          <input
                            value={v.pick.addSkip}
                            onChange={v.pick.onSkip}
                            onKeyDown={v.pick.keySkip}
                            placeholder="Add a food"
                            style={{
                              flex: "1",
                              minWidth: "0",
                              minHeight: "44px",
                              fontSize: "15px",
                              padding: "0 12px",
                              border: "1px solid #DDE3E8",
                              borderRadius: "10px",
                            }}
                          />
                          <button
                            onClick={v.pick.plusSkip}
                            aria-label="Add"
                            title="Add"
                            style={{
                              flex: "none",
                              width: "44px",
                              height: "44px",
                              border: "none",
                              borderRadius: "50%",
                              background: "#011A3C",
                              color: "#fff",
                              fontSize: "24px",
                              lineHeight: "1",
                              cursor: "pointer",
                            }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        flexWrap: "wrap",
                        paddingBottom: "12px",
                      }}
                    >
                      <span style={{ fontSize: "13px", color: "#56657A" }}>
                        Changes show on the patient card, the food partner screen, and the printout.
                      </span>
                      {v.pick.edited ? (
                        <>
                          <button
                            onClick={v.pick.reset}
                            style={{
                              minHeight: "36px",
                              border: "none",
                              background: "none",
                              fontSize: "13px",
                              color: "#3B4A5E",
                              textDecoration: "underline",
                              cursor: "pointer",
                              padding: "0",
                            }}
                          >
                            Undo changes
                          </button>
                        </>
                      ) : null}
                    </div>
                  </details>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <h3 style={{ margin: "0", fontSize: "18px" }}>Labs and weight gain: before and after</h3>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))",
                        gap: "10px",
                      }}
                    >
                      {v.sel.labs.map((l, index) => (
                        <div
                          key={index}
                          style={{
                            border: "1px solid #E3E9EE",
                            borderRadius: "10px",
                            padding: "12px 14px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "8px",
                          }}
                        >
                          <span style={{ fontSize: "14px", fontWeight: "700" }}>
                            {l.name} <span style={{ fontWeight: "400", color: "#56657A" }}>{l.unit}</span>
                          </span>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "6px",
                              flexWrap: "wrap",
                              fontSize: "22px",
                              fontWeight: "700",
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            <span style={{ color: l.bColor }}>{l.before}</span>
                            <span style={{ fontSize: "17px", color: "#8A99A8" }}>→</span>
                            <span style={{ color: l.aColor }}>{l.after}</span>
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: "3px", fontSize: "13px" }}>
                            <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#56657A" }}>
                              <span
                                style={{
                                  width: "10px",
                                  height: "10px",
                                  borderRadius: "50%",
                                  border: `2px solid ${l.bColor}`,
                                  background: l.bFill,
                                }}
                              ></span>
                              {"Before: "}
                              {l.bWord}
                            </span>
                            <span style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: "600" }}>
                              <span
                                style={{
                                  width: "10px",
                                  height: "10px",
                                  borderRadius: "50%",
                                  border: `2px solid ${l.aRing}`,
                                  background: l.aFill,
                                }}
                              ></span>
                              {"After: "}
                              {l.aWord}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <span
                      title="Before = week 0. After = week 4. Weight gain = weekly average of (weight before treatment − weight after the last one). Ranges and limits set by the care team (illustrative)."
                      style={{
                        fontSize: "11px",
                        color: "#56657A",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      Week 0 → week 4 · Weight gain = weekly avg. (pre-treatment − last post-treatment weight) · Ranges
                      set by care team (illustrative)
                    </span>
                  </div>
                </>
              ) : null}
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
