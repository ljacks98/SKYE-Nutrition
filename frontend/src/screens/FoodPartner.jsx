// The food partner phone app.
// `v` holds the values and click handlers from renderVals() in TrueMatchDemo.jsx.
export default function FoodPartner({ v }) {
  return (
    <>
      <div
        style={{
          background:
            "radial-gradient(640px 320px at 88% -10%,rgba(1,152,176,0.55),transparent 70%),radial-gradient(520px 300px at 8% 120%,rgba(43,196,220,0.20),transparent 70%),linear-gradient(160deg,#011A3C 0%,#022651 100%)",
          minHeight: "100%",
        }}
      >
        <div
          style={{
            maxWidth: "1040px",
            margin: "0 auto",
            padding: "56px 32px 72px",
            display: "flex",
            gap: "56px",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <aside
            style={{ flex: "1 1 260px", maxWidth: "360px", display: "flex", flexDirection: "column", gap: "16px" }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <span className="eyebrow">Pantry &amp; delivery app</span>
              <h1
                style={{ margin: "0", fontSize: "46px", lineHeight: "1.05", letterSpacing: "-0.03em", color: "#fff" }}
              >
                Food partner
              </h1>
            </div>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#C9D6E3" }}>
              What a pantry, meal vendor, or driver sees. Volunteers join once per phone or tablet with a site code and
              PIN. Pantries get four jobs: check in visitors, scan referred patients, send a weekly checklist, and
              download a monthly report. Meal delivery services only see referrals and their weekly status.
            </p>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#C9D6E3" }}>
              Check-in and report data belong to the pantry. They never link to referrals, clinics, plans or health
              details. Referrals show codes only.
            </p>
            <label
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                fontSize: "12px",
                fontWeight: "600",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "#9FEAF5",
              }}
            >
              Viewing as (demo)
              <select
                value={v.fp.id}
                onChange={v.onPartner}
                style={{
                  minHeight: "56px",
                  fontSize: "17px",
                  letterSpacing: "0",
                  textTransform: "none",
                  padding: "0 14px",
                  border: "1px solid rgba(255,255,255,0.3)",
                  borderRadius: "14px",
                  background: "#fff",
                  color: "#011A3C",
                  boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
                }}
              >
                {v.partnerOptions.map((o, index) => (
                  <option key={index} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
          </aside>
          <div
            style={{
              width: "390px",
              maxWidth: "100%",
              border: "10px solid #050E1F",
              borderRadius: "46px",
              boxShadow: "0 0 0 1px rgba(255,255,255,0.14),0 40px 90px rgba(0,0,0,0.5),0 0 140px rgba(1,152,176,0.45)",
              background: "linear-gradient(180deg,#EEF4F7 0px,#F7FAFB 220px)",
              height: "780px",
              overflowY: "auto",
              overscrollBehavior: "contain",
              scrollbarWidth: "thin",
              padding: "28px 22px 26px",
              display: "flex",
              flexDirection: "column",
              gap: "18px",
            }}
          >
            <div
              aria-hidden="true"
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "-10px 0 -6px" }}
            >
              <img src="/truematch-logo-light.png" alt="" style={{ height: "22px", width: "auto", display: "block" }} />
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: "700",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "#017A8F",
                  background: "#E2F4F7",
                  borderRadius: "999px",
                  padding: "4px 10px",
                }}
              >
                Partner
              </span>
            </div>
            {v.fp.needJoin ? (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", paddingTop: "10px" }}>
                  <h2 style={{ margin: "0", fontSize: "28px", lineHeight: "1.2" }}>Join your site</h2>
                  <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.45", color: "#3B4A5E" }}>
                    Enter the site code and PIN from your coordinator. You only do this once on this phone or tablet.
                  </p>
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      fontSize: "15px",
                      fontWeight: "600",
                      color: "#3B4A5E",
                    }}
                  >
                    Site code
                    <input
                      value={v.fp.jCode}
                      onChange={v.fp.onJCode}
                      autoCapitalize="characters"
                      style={{
                        minHeight: "56px",
                        fontSize: "18px",
                        padding: "0 14px",
                        border: "1px solid #DDE3E8",
                        borderRadius: "14px",
                        background: "#fff",
                        color: "#011A3C",
                        width: "100%",
                        boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                        fontFamily: "ui-monospace,Menlo,monospace",
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                      }}
                    />
                  </label>
                  <label
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      fontSize: "15px",
                      fontWeight: "600",
                      color: "#3B4A5E",
                    }}
                  >
                    PIN
                    <input
                      type="password"
                      inputMode="numeric"
                      value={v.fp.jPin}
                      onChange={v.fp.onJPin}
                      style={{
                        minHeight: "56px",
                        fontSize: "18px",
                        padding: "0 14px",
                        border: "1px solid #DDE3E8",
                        borderRadius: "14px",
                        background: "#fff",
                        color: "#011A3C",
                        width: "100%",
                        boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                        letterSpacing: "0.3em",
                      }}
                    />
                  </label>
                  {v.fp.jHasErr ? (
                    <>
                      <p role="alert" style={{ margin: "0", fontSize: "16px", color: "#C0392B", fontWeight: "600" }}>
                        {v.fp.jErr}
                      </p>
                    </>
                  ) : null}
                  <button
                    onClick={v.fp.join}
                    style={{
                      minHeight: "56px",
                      fontSize: "18px",
                      fontWeight: "600",
                      border: "none",
                      borderRadius: "14px",
                      background: "#017A8F",
                      color: "#fff",
                      cursor: "pointer",
                      boxShadow: "0 10px 22px -10px rgba(1,122,143,0.75)",
                    }}
                  >
                    Join site
                  </button>
                  <p style={{ margin: "0", fontSize: "14px", color: "#5F6E82" }}>
                    {"Demo: the code and PIN for "}
                    {v.fp.siteName}
                    {" are filled in."}
                  </p>
                </div>
              </>
            ) : null}
            {v.fp.joined ? (
              <>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "2px",
                    borderBottom: "1px solid #EDF1F4",
                    paddingBottom: "12px",
                  }}
                >
                  <strong style={{ fontSize: "20px" }}>{v.fp.name}</strong>
                  <span style={{ fontSize: "15px", color: "#56657A" }}>Monday, October 12</span>
                </div>
                {v.fp.multi ? (
                  <>
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        fontSize: "15px",
                        fontWeight: "600",
                        color: "#3B4A5E",
                      }}
                    >
                      Switch site
                      <select
                        value={v.fp.id}
                        onChange={v.fp.onSwitch}
                        style={{
                          flex: "1",
                          minWidth: "0",
                          minHeight: "44px",
                          fontSize: "15px",
                          padding: "0 10px",
                          border: "1px solid #E3E9EE",
                          borderRadius: "12px",
                          background: "#fff",
                          color: "#011A3C",
                        }}
                      >
                        {v.fp.joinedOpts.map((o, index) => (
                          <option key={index} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                ) : null}
                {v.fp.isSettings ? (
                  <>
                    <button
                      onClick={v.fp.home}
                      style={{
                        alignSelf: "flex-start",
                        minHeight: "44px",
                        border: "none",
                        background: "none",
                        fontSize: "16px",
                        cursor: "pointer",
                        padding: "0",
                        color: "#3B4A5E",
                      }}
                    >
                      ‹ Home
                    </button>
                    <h2 style={{ margin: "0", fontSize: "26px" }}>Site PIN &amp; devices</h2>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        padding: "14px 16px",
                        borderRadius: "16px",
                        background: "#EEF3F6",
                        boxShadow: "inset 0 1px 3px rgba(1,26,60,0.06)",
                      }}
                    >
                      <span style={{ fontSize: "15px", color: "#3B4A5E" }}>Site code</span>
                      <strong style={{ fontSize: "22px", fontFamily: "ui-monospace,Menlo,monospace" }}>
                        {v.fp.code}
                      </strong>
                      <span style={{ fontSize: "15px", color: "#3B4A5E", marginTop: "6px" }}>PIN</span>
                      <strong
                        style={{ fontSize: "22px", fontFamily: "ui-monospace,Menlo,monospace", letterSpacing: "0.2em" }}
                      >
                        {v.fp.pin}
                      </strong>
                    </div>
                    {v.fp.pinChanged ? (
                      <>
                        <p role="status" style={{ margin: "0", fontSize: "16px", color: "#015F70", fontWeight: "600" }}>
                          New PIN set. Share it with your current volunteers.
                        </p>
                      </>
                    ) : null}
                    <button
                      onClick={v.fp.changePin}
                      style={{
                        minHeight: "52px",
                        fontSize: "17px",
                        fontWeight: "600",
                        border: "1px solid #E8EDF1",
                        borderRadius: "14px",
                        background: "#fff",
                        color: "#011A3C",
                        cursor: "pointer",
                        boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                      }}
                    >
                      Change PIN
                    </button>
                    <button
                      onClick={v.fp.signOutAll}
                      style={{
                        minHeight: "52px",
                        fontSize: "17px",
                        fontWeight: "600",
                        border: "1.5px solid #C0392B",
                        borderRadius: "14px",
                        background: "#fff",
                        color: "#C0392B",
                        cursor: "pointer",
                      }}
                    >
                      Sign out all devices
                    </button>
                    <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.45", color: "#5F6E82" }}>
                      Use these when a volunteer leaves. Everyone enters the site code and PIN again.
                    </p>
                  </>
                ) : null}
                {v.fp.isHome ? (
                  <>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "16px", color: "#3B4A5E" }}>This week</span>
                      <span
                        style={{
                          fontSize: "16px",
                          fontWeight: "700",
                          padding: "4px 12px",
                          borderRadius: "20px",
                          background: v.fp.pillBg,
                          color: v.fp.pillColor,
                        }}
                      >
                        {v.fp.statusLabel}
                      </span>
                    </div>
                    {v.fp.paused ? (
                      <>
                        <p style={{ margin: "-6px 0 0", fontSize: "16px", lineHeight: "1.4", color: "#3B4A5E" }}>
                          New referrals are paused until you set Open again.
                        </p>
                      </>
                    ) : null}
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      {v.fp.menu.map((m, index) => (
                        <button
                          key={index}
                          className="hv-13"
                          onClick={m.go}
                          style={{
                            minHeight: "84px",
                            border: "1px solid #E8EDF1",
                            borderRadius: "16px",
                            background: "#fff",
                            padding: "12px 16px",
                            display: "flex",
                            alignItems: "center",
                            gap: "14px",
                            cursor: "pointer",
                            textAlign: "left",
                            color: "#011A3C",
                            boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                          }}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              flex: "none",
                              width: "44px",
                              height: "44px",
                              borderRadius: "12px",
                              background: "#E2F4F7",
                              color: "#017A8F",
                              fontSize: "22px",
                              fontWeight: "700",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {m.icon}
                          </span>
                          <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "3px" }}>
                            <strong style={{ fontSize: "21px" }}>{m.label}</strong>
                            <span style={{ fontSize: "16px", color: "#3B4A5E" }}>{m.sub}</span>
                          </span>
                          <span aria-hidden="true" style={{ fontSize: "24px" }}>
                            ›
                          </span>
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={v.fp.openSettings}
                      style={{
                        alignSelf: "center",
                        minHeight: "44px",
                        border: "none",
                        background: "none",
                        fontSize: "15px",
                        fontWeight: "600",
                        color: "#017A8F",
                        cursor: "pointer",
                      }}
                    >
                      Site PIN &amp; devices
                    </button>
                  </>
                ) : null}
                {v.fp.isCheckin ? (
                  <>
                    <button
                      onClick={v.fp.home}
                      style={{
                        alignSelf: "flex-start",
                        minHeight: "44px",
                        border: "none",
                        background: "none",
                        fontSize: "16px",
                        cursor: "pointer",
                        padding: "0",
                        color: "#3B4A5E",
                      }}
                    >
                      ‹ Home
                    </button>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "baseline",
                        gap: "10px",
                        flexWrap: "wrap",
                      }}
                    >
                      <h2 style={{ margin: "0", fontSize: "26px" }}>Check in</h2>
                      <span style={{ fontSize: "16px", color: "#3B4A5E" }}>
                        {"Today: "}
                        {v.ci.todayHh}
                        {" · "}
                        {v.ci.todayPeople}
                      </span>
                    </div>
                    {v.ci.notEditing ? (
                      <>
                        <input
                          type="search"
                          aria-label="Search visitors by name or phone"
                          placeholder="Search name or phone"
                          value={v.ci.query}
                          onChange={v.ci.onQuery}
                          style={{
                            minHeight: "56px",
                            fontSize: "19px",
                            padding: "0 16px",
                            border: "1px solid #E3E9EE",
                            borderRadius: "14px",
                            background: "#fff",
                            color: "#011A3C",
                            outlineColor: "#017A8F",
                            boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                          }}
                        />
                      </>
                    ) : null}
                    {v.ci.listShown ? (
                      <>
                        <span style={{ fontSize: "15px", color: "#3B4A5E", marginTop: "-6px" }}>
                          Tap a name to check or change details.
                        </span>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "8px",
                            maxHeight: "330px",
                            overflowY: "auto",
                            paddingRight: "4px",
                          }}
                        >
                          {v.ci.results.map((v, index) => (
                            <div
                              key={index}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                border: "1.5px solid #DDE3E8",
                                borderRadius: "12px",
                                padding: "10px 12px",
                              }}
                            >
                              <button
                                onClick={v.open}
                                style={{
                                  flex: "1",
                                  minWidth: "0",
                                  minHeight: "48px",
                                  border: "none",
                                  background: "none",
                                  padding: "0",
                                  textAlign: "left",
                                  cursor: "pointer",
                                  color: "#011A3C",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "2px",
                                }}
                              >
                                <strong
                                  style={{
                                    fontSize: "18px",
                                    textDecoration: "underline",
                                    textUnderlineOffset: "3px",
                                    textDecorationColor: "#C9D3DB",
                                  }}
                                >
                                  {v.name}
                                </strong>
                                <span style={{ fontSize: "15px", color: "#3B4A5E" }}>{v.sub}</span>
                              </button>
                              {v.canCheck ? (
                                <>
                                  <button
                                    onClick={v.check}
                                    style={{
                                      flex: "none",
                                      minHeight: "48px",
                                      padding: "0 14px",
                                      fontSize: "16px",
                                      fontWeight: "600",
                                      border: "none",
                                      borderRadius: "14px",
                                      background: "#017A8F",
                                      color: "#fff",
                                      cursor: "pointer",
                                      boxShadow: "0 10px 22px -10px rgba(1,122,143,0.75)",
                                    }}
                                  >
                                    Check in
                                  </button>
                                </>
                              ) : null}
                              {v.done ? (
                                <>
                                  <span style={{ flex: "none", fontSize: "15px", fontWeight: "700", color: "#015F70" }}>
                                    ✓ In today
                                  </span>
                                </>
                              ) : null}
                            </div>
                          ))}
                          {v.ci.noResults ? (
                            <>
                              <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.4", color: "#3B4A5E" }}>
                                No one found for “{v.ci.query}”.
                              </p>
                            </>
                          ) : null}
                        </div>
                        <button
                          onClick={v.ci.openForm}
                          style={{
                            minHeight: "60px",
                            fontSize: "19px",
                            fontWeight: "600",
                            border: "1px solid #E8EDF1",
                            borderRadius: "16px",
                            background: "#fff",
                            color: "#011A3C",
                            cursor: "pointer",
                            boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                          }}
                        >
                          + New visitor
                        </button>
                      </>
                    ) : null}
                    {v.ci.formOpen ? (
                      <>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "14px",
                            border: "1px solid #DDE3E8",
                            borderRadius: "14px",
                            padding: "16px",
                          }}
                        >
                          <strong style={{ fontSize: "20px" }}>New visitor</strong>
                          <label
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                              fontSize: "16px",
                              fontWeight: "600",
                            }}
                          >
                            Name
                            <input
                              value={v.ci.nvName}
                              onChange={v.ci.onName}
                              style={{
                                minHeight: "52px",
                                fontSize: "18px",
                                padding: "0 12px",
                                border: "1px solid #E3E9EE",
                                borderRadius: "14px",
                                background: "#fff",
                                boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                              }}
                            />
                          </label>
                          <label
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                              fontSize: "16px",
                              fontWeight: "600",
                            }}
                          >
                            Phone
                            <input
                              type="tel"
                              value={v.ci.nvPhone}
                              onChange={v.ci.onPhone}
                              style={{
                                minHeight: "52px",
                                fontSize: "18px",
                                padding: "0 12px",
                                border: "1px solid #E3E9EE",
                                borderRadius: "14px",
                                background: "#fff",
                                boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                              }}
                            />
                          </label>
                          <label
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                              fontSize: "16px",
                              fontWeight: "600",
                            }}
                          >
                            People in household
                            <input
                              type="number"
                              min="1"
                              inputMode="numeric"
                              value={v.ci.nvSize}
                              onChange={v.ci.onSize}
                              style={{
                                minHeight: "52px",
                                fontSize: "18px",
                                padding: "0 12px",
                                border: "1px solid #E3E9EE",
                                borderRadius: "14px",
                                width: "120px",
                                background: "#fff",
                                boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                              }}
                            />
                          </label>
                          {v.ci.nvExtras.map((x, index) => (
                            <div
                              key={index}
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "8px",
                                border: "1.5px dashed #9FB0BF",
                                borderRadius: "10px",
                                padding: "10px 12px",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  gap: "8px",
                                }}
                              >
                                <span style={{ fontSize: "15px", fontWeight: "700" }}>Extra field</span>
                                <button
                                  onClick={x.rm}
                                  aria-label="Remove this field"
                                  style={{
                                    minHeight: "40px",
                                    border: "none",
                                    background: "none",
                                    padding: "0 4px",
                                    fontSize: "15px",
                                    color: "#3B4A5E",
                                    textDecoration: "underline",
                                    cursor: "pointer",
                                  }}
                                >
                                  Remove
                                </button>
                              </div>
                              <label
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "4px",
                                  fontSize: "15px",
                                  fontWeight: "600",
                                }}
                              >
                                Field name
                                <input
                                  value={x.label}
                                  onChange={x.onLabel}
                                  placeholder="e.g. ZIP code"
                                  style={{
                                    minHeight: "48px",
                                    fontSize: "17px",
                                    padding: "0 10px",
                                    border: "1px solid #E3E9EE",
                                    borderRadius: "14px",
                                    color: "#011A3C",
                                    fontWeight: "400",
                                    background: "#fff",
                                    boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                                  }}
                                />
                              </label>
                              <label
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "4px",
                                  fontSize: "15px",
                                  fontWeight: "600",
                                }}
                              >
                                Value
                                <input
                                  value={x.value}
                                  onChange={x.onValue}
                                  style={{
                                    minHeight: "48px",
                                    fontSize: "17px",
                                    padding: "0 10px",
                                    border: "1px solid #E3E9EE",
                                    borderRadius: "14px",
                                    color: "#011A3C",
                                    fontWeight: "400",
                                    background: "#fff",
                                    boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                                  }}
                                />
                              </label>
                            </div>
                          ))}
                          <button
                            onClick={v.ci.addNvField}
                            style={{
                              alignSelf: "flex-start",
                              minHeight: "32px",
                              padding: "0 10px",
                              fontSize: "14px",
                              fontWeight: "600",
                              border: "1px solid #011A3C",
                              borderRadius: "10px",
                              background: "#fff",
                              color: "#011A3C",
                              cursor: "pointer",
                            }}
                          >
                            + Add a field
                          </button>
                          {v.ci.hasErr ? (
                            <>
                              <span role="alert" style={{ fontSize: "16px", fontWeight: "600", color: "#011A3C" }}>
                                {v.ci.err}
                              </span>
                            </>
                          ) : null}
                          <button
                            onClick={v.ci.add}
                            style={{
                              minHeight: "60px",
                              fontSize: "19px",
                              fontWeight: "600",
                              border: "none",
                              borderRadius: "14px",
                              background: "#017A8F",
                              color: "#fff",
                              cursor: "pointer",
                              boxShadow: "0 10px 22px -10px rgba(1,122,143,0.75)",
                            }}
                          >
                            Check in
                          </button>
                          <button
                            onClick={v.ci.closeForm}
                            style={{
                              minHeight: "44px",
                              fontSize: "16px",
                              border: "none",
                              background: "none",
                              color: "#3B4A5E",
                              textDecoration: "underline",
                              cursor: "pointer",
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : null}
                    {v.ci.editOpen ? (
                      <>
                        <button
                          onClick={v.ci.closeEdit}
                          style={{
                            alignSelf: "flex-start",
                            minHeight: "44px",
                            border: "none",
                            background: "none",
                            fontSize: "16px",
                            cursor: "pointer",
                            padding: "0",
                            color: "#3B4A5E",
                          }}
                        >
                          ‹ Back to list
                        </button>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "14px",
                            border: "1px solid #DDE3E8",
                            borderRadius: "14px",
                            padding: "16px",
                          }}
                        >
                          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                            <strong style={{ fontSize: "20px" }}>Visitor details</strong>
                            <span style={{ fontSize: "16px", lineHeight: "1.4", color: "#3B4A5E" }}>
                              {v.ci.ed.visitsText}
                            </span>
                          </div>
                          <label
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                              fontSize: "16px",
                              fontWeight: "600",
                            }}
                          >
                            Name
                            <input
                              value={v.ci.ed.name}
                              onChange={v.ci.ed.onName}
                              style={{
                                minHeight: "52px",
                                fontSize: "18px",
                                padding: "0 12px",
                                border: "1px solid #E3E9EE",
                                borderRadius: "14px",
                                background: "#fff",
                                boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                              }}
                            />
                          </label>
                          <label
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                              fontSize: "16px",
                              fontWeight: "600",
                            }}
                          >
                            Phone
                            <input
                              type="tel"
                              value={v.ci.ed.phone}
                              onChange={v.ci.ed.onPhone}
                              style={{
                                minHeight: "52px",
                                fontSize: "18px",
                                padding: "0 12px",
                                border: "1px solid #E3E9EE",
                                borderRadius: "14px",
                                background: "#fff",
                                boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                              }}
                            />
                          </label>
                          <label
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                              fontSize: "16px",
                              fontWeight: "600",
                            }}
                          >
                            People in household
                            <input
                              type="number"
                              min="1"
                              inputMode="numeric"
                              value={v.ci.ed.size}
                              onChange={v.ci.ed.onSize}
                              style={{
                                minHeight: "52px",
                                fontSize: "18px",
                                padding: "0 12px",
                                border: "1px solid #E3E9EE",
                                borderRadius: "14px",
                                width: "120px",
                                background: "#fff",
                                boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                              }}
                            />
                          </label>
                          {v.ci.ed.extras.map((x, index) => (
                            <div
                              key={index}
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "8px",
                                border: "1.5px dashed #9FB0BF",
                                borderRadius: "10px",
                                padding: "10px 12px",
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  gap: "8px",
                                }}
                              >
                                <span style={{ fontSize: "15px", fontWeight: "700" }}>Extra field</span>
                                <button
                                  onClick={x.rm}
                                  aria-label="Remove this field"
                                  style={{
                                    minHeight: "40px",
                                    border: "none",
                                    background: "none",
                                    padding: "0 4px",
                                    fontSize: "15px",
                                    color: "#3B4A5E",
                                    textDecoration: "underline",
                                    cursor: "pointer",
                                  }}
                                >
                                  Remove
                                </button>
                              </div>
                              <label
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "4px",
                                  fontSize: "15px",
                                  fontWeight: "600",
                                }}
                              >
                                Field name
                                <input
                                  value={x.label}
                                  onChange={x.onLabel}
                                  placeholder="e.g. ZIP code"
                                  style={{
                                    minHeight: "48px",
                                    fontSize: "17px",
                                    padding: "0 10px",
                                    border: "1px solid #E3E9EE",
                                    borderRadius: "14px",
                                    color: "#011A3C",
                                    fontWeight: "400",
                                    background: "#fff",
                                    boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                                  }}
                                />
                              </label>
                              <label
                                style={{
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "4px",
                                  fontSize: "15px",
                                  fontWeight: "600",
                                }}
                              >
                                Value
                                <input
                                  value={x.value}
                                  onChange={x.onValue}
                                  style={{
                                    minHeight: "48px",
                                    fontSize: "17px",
                                    padding: "0 10px",
                                    border: "1px solid #E3E9EE",
                                    borderRadius: "14px",
                                    color: "#011A3C",
                                    fontWeight: "400",
                                    background: "#fff",
                                    boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                                  }}
                                />
                              </label>
                            </div>
                          ))}
                          <button
                            onClick={v.ci.ed.addField}
                            style={{
                              alignSelf: "flex-start",
                              minHeight: "32px",
                              padding: "0 10px",
                              fontSize: "14px",
                              fontWeight: "600",
                              border: "1px solid #011A3C",
                              borderRadius: "10px",
                              background: "#fff",
                              color: "#011A3C",
                              cursor: "pointer",
                            }}
                          >
                            + Add a field
                          </button>
                          {v.ci.hasErr ? (
                            <>
                              <span role="alert" style={{ fontSize: "16px", fontWeight: "600", color: "#011A3C" }}>
                                {v.ci.err}
                              </span>
                            </>
                          ) : null}
                          {v.ci.ed.canCheck ? (
                            <>
                              <button
                                onClick={v.ci.ed.saveCheck}
                                style={{
                                  minHeight: "60px",
                                  fontSize: "19px",
                                  fontWeight: "600",
                                  border: "none",
                                  borderRadius: "14px",
                                  background: "#017A8F",
                                  color: "#fff",
                                  cursor: "pointer",
                                  boxShadow: "0 10px 22px -10px rgba(1,122,143,0.75)",
                                }}
                              >
                                {v.ci.ed.checkLabel}
                              </button>
                            </>
                          ) : null}
                          {v.ci.ed.done ? (
                            <>
                              <span style={{ fontSize: "17px", fontWeight: "700", color: "#015F70" }}>
                                ✓ Checked in today
                              </span>
                            </>
                          ) : null}
                          <button
                            onClick={v.ci.ed.save}
                            style={{
                              minHeight: "56px",
                              fontSize: "18px",
                              fontWeight: "600",
                              border: "1px solid #E8EDF1",
                              borderRadius: "16px",
                              background: "#fff",
                              color: "#011A3C",
                              cursor: "pointer",
                              boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                            }}
                          >
                            Save changes
                          </button>
                          <button
                            onClick={v.ci.closeEdit}
                            style={{
                              minHeight: "44px",
                              fontSize: "16px",
                              border: "none",
                              background: "none",
                              color: "#3B4A5E",
                              textDecoration: "underline",
                              cursor: "pointer",
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </>
                    ) : null}
                    <p style={{ margin: "auto 0 0", fontSize: "15px", lineHeight: "1.4", color: "#46566B" }}>
                      {"Only "}
                      {v.fp.name}
                      {" sees this list. It is never shared with clinics or health plans."}
                    </p>
                  </>
                ) : null}
                {v.fp.isList ? (
                  <>
                    <button
                      onClick={v.fp.home}
                      style={{
                        alignSelf: "flex-start",
                        minHeight: "44px",
                        border: "none",
                        background: "none",
                        fontSize: "16px",
                        cursor: "pointer",
                        padding: "0",
                        color: "#3B4A5E",
                      }}
                    >
                      ‹ Home
                    </button>
                    <h2 style={{ margin: "0", fontSize: "26px" }}>Referrals</h2>
                    {v.fp.open.map((o, index) => (
                      <button
                        key={index}
                        className="hv-13"
                        onClick={o.open}
                        style={{
                          minHeight: "76px",
                          border: "1px solid #E8EDF1",
                          borderRadius: "16px",
                          background: "#fff",
                          padding: "12px 16px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "10px",
                          cursor: "pointer",
                          textAlign: "left",
                          color: "#011A3C",
                          boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                        }}
                      >
                        <span style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                          <span
                            style={{ fontFamily: "ui-monospace,Menlo,monospace", fontSize: "24px", fontWeight: "700" }}
                          >
                            {o.code}
                          </span>
                          <span style={{ fontSize: "16px", color: "#3B4A5E" }}>{o.when}</span>
                        </span>
                        <span style={{ fontSize: "24px" }}>›</span>
                      </button>
                    ))}
                    {v.fp.noneOpen ? (
                      <>
                        <p style={{ margin: "0", fontSize: "18px", color: "#46566B" }}>No open referrals right now.</p>
                      </>
                    ) : null}
                    {v.fp.hasDone ? (
                      <>
                        <h2 style={{ margin: "8px 0 0", fontSize: "15px", color: "#56657A" }}>Done</h2>
                        {v.fp.done.map((o, index) => (
                          <div
                            key={index}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "10px 4px",
                              borderBottom: "1px solid #EDF1F4",
                              fontSize: "17px",
                            }}
                          >
                            <span style={{ fontFamily: "ui-monospace,Menlo,monospace" }}>{o.code}</span>
                            <span style={{ fontSize: "15px" }}>{o.badge}</span>
                          </div>
                        ))}
                      </>
                    ) : null}
                  </>
                ) : null}
                {v.fp.isDetail ? (
                  <>
                    <button
                      onClick={v.fp.back}
                      style={{
                        alignSelf: "flex-start",
                        minHeight: "44px",
                        border: "none",
                        background: "none",
                        fontSize: "16px",
                        cursor: "pointer",
                        padding: "0",
                        color: "#3B4A5E",
                      }}
                    >
                      ‹ All referrals
                    </button>
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontFamily: "ui-monospace,Menlo,monospace", fontSize: "34px", fontWeight: "700" }}>
                        {v.fp.cur.code}
                      </span>
                      <span style={{ fontSize: "18px", color: "#3B4A5E" }}>{v.fp.cur.when}</span>
                    </div>
                    {v.fp.cur.shared ? (
                      <>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            <strong style={{ fontSize: "18px", display: "flex", alignItems: "center", gap: "6px" }}>
                              <span
                                style={{
                                  width: "20px",
                                  height: "20px",
                                  borderRadius: "50%",
                                  background: "#017A8F",
                                  color: "#fff",
                                  fontSize: "12px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                ✓
                              </span>
                              Choose
                            </strong>
                            {v.fp.cur.choose.map((c, index) => (
                              <span key={index} style={{ fontSize: "17px" }}>
                                {c.t}
                              </span>
                            ))}
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                            <strong style={{ fontSize: "18px", display: "flex", alignItems: "center", gap: "6px" }}>
                              <span
                                style={{
                                  width: "20px",
                                  height: "20px",
                                  borderRadius: "50%",
                                  border: "1px solid #DDE3E8",
                                  fontSize: "11px",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                ✕
                              </span>
                              Skip
                            </strong>
                            {v.fp.cur.skip.map((c, index) => (
                              <span key={index} style={{ fontSize: "17px", color: "#3B4A5E" }}>
                                {c.t}
                              </span>
                            ))}
                          </div>
                        </div>
                        <p style={{ margin: "0", fontSize: "14px", color: "#56657A" }}>
                          General examples. Each patient's limits are set by their care team.
                        </p>
                      </>
                    ) : null}
                    {v.fp.cur.notShared ? (
                      <>
                        <p
                          style={{
                            margin: "0",
                            fontSize: "18px",
                            lineHeight: "1.45",
                            background: "#F4F7F9",
                            borderRadius: "12px",
                            padding: "16px",
                          }}
                        >
                          The patient has their own food list and will pick their own food.
                        </p>
                      </>
                    ) : null}
                    <div style={{ marginTop: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
                      <button
                        onClick={v.fp.startScan}
                        style={{
                          minHeight: "68px",
                          fontSize: "21px",
                          fontWeight: "600",
                          border: "none",
                          borderRadius: "14px",
                          background: "#017A8F",
                          color: "#fff",
                          cursor: "pointer",
                          boxShadow: "0 10px 22px -10px rgba(1,122,143,0.75)",
                        }}
                      >
                        Scan patient's QR
                      </button>
                      <button
                        onClick={v.fp.confirm}
                        style={{
                          minHeight: "64px",
                          fontSize: "21px",
                          fontWeight: "600",
                          border: "1px solid #E8EDF1",
                          borderRadius: "16px",
                          background: "#fff",
                          color: "#011A3C",
                          cursor: "pointer",
                          boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                        }}
                      >
                        {v.fp.cur.confirmLabel}
                      </button>
                      <button
                        onClick={v.fp.cantFill}
                        style={{
                          minHeight: "44px",
                          fontSize: "16px",
                          border: "none",
                          background: "none",
                          color: "#3B4A5E",
                          textDecoration: "underline",
                          cursor: "pointer",
                        }}
                      >
                        Couldn't fill
                      </button>
                    </div>
                  </>
                ) : null}
                {v.fp.isScan ? (
                  <>
                    <div
                      style={{
                        flex: "1",
                        background: "#011A3C",
                        borderRadius: "16px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "20px",
                        padding: "24px",
                        minHeight: "440px",
                      }}
                    >
                      <div
                        style={{
                          width: "200px",
                          height: "200px",
                          border: "3px dashed #9FB0BF",
                          borderRadius: "14px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#C9D3DB",
                          fontSize: "14px",
                          fontFamily: "ui-monospace,Menlo,monospace",
                        }}
                      >
                        camera view
                      </div>
                      <span style={{ color: "#fff", fontSize: "18px", textAlign: "center" }}>
                        Point at the code on the patient's card.
                      </span>
                    </div>
                    <button
                      onClick={v.fp.doScan}
                      style={{
                        minHeight: "68px",
                        fontSize: "22px",
                        fontWeight: "600",
                        border: "none",
                        borderRadius: "14px",
                        background: "#017A8F",
                        color: "#fff",
                        cursor: "pointer",
                        boxShadow: "0 10px 22px -10px rgba(1,122,143,0.75)",
                      }}
                    >
                      Scan
                    </button>
                    <button
                      onClick={v.fp.cancelScan}
                      style={{
                        minHeight: "44px",
                        fontSize: "16px",
                        border: "none",
                        background: "none",
                        color: "#3B4A5E",
                        textDecoration: "underline",
                        cursor: "pointer",
                      }}
                    >
                      Cancel
                    </button>
                  </>
                ) : null}
                {v.fp.isDone ? (
                  <>
                    <div
                      style={{
                        flex: "1",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "16px",
                        textAlign: "center",
                      }}
                    >
                      <span
                        style={{
                          width: "120px",
                          height: "120px",
                          borderRadius: "50%",
                          background: v.fp.doneBg,
                          color: "#fff",
                          fontSize: "64px",
                          fontWeight: "700",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {v.fp.doneIcon}
                      </span>
                      <strong style={{ fontSize: "30px" }}>{v.fp.doneWord}</strong>
                      <span style={{ fontFamily: "ui-monospace,Menlo,monospace", fontSize: "20px", color: "#46566B" }}>
                        {v.fp.doneCode}
                      </span>
                    </div>
                    <button
                      onClick={v.fp.back}
                      style={{
                        minHeight: "64px",
                        fontSize: "20px",
                        fontWeight: "600",
                        border: "1px solid #E8EDF1",
                        borderRadius: "16px",
                        background: "#fff",
                        cursor: "pointer",
                        boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                      }}
                    >
                      Back to list
                    </button>
                  </>
                ) : null}
                {v.fp.isWeek ? (
                  <>
                    <button
                      onClick={v.fp.home}
                      style={{
                        alignSelf: "flex-start",
                        minHeight: "44px",
                        border: "none",
                        background: "none",
                        fontSize: "16px",
                        cursor: "pointer",
                        padding: "0",
                        color: "#3B4A5E",
                      }}
                    >
                      ‹ Home
                    </button>
                    <h2 style={{ margin: "0", fontSize: "26px" }}>This week</h2>
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      <strong style={{ fontSize: "19px" }}>How busy are you this week?</strong>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,minmax(0,1fr))", gap: "8px" }}>
                        {v.wk.opts.map((o, index) => (
                          <button
                            key={index}
                            onClick={o.pick}
                            aria-pressed={o.on}
                            style={{
                              minHeight: "60px",
                              fontSize: "19px",
                              fontWeight: "600",
                              border: "1px solid #E8EDF1",
                              borderRadius: "16px",
                              background: o.bg,
                              color: o.color,
                              cursor: "pointer",
                              boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                            }}
                          >
                            {o.label}
                          </button>
                        ))}
                      </div>
                      <span style={{ fontSize: "16px", lineHeight: "1.4", color: "#3B4A5E" }}>{v.wk.note}</span>
                    </div>
                    {v.wk.showList ? (
                      <>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "8px",
                            borderTop: "1px solid #EDF1F4",
                            paddingTop: "16px",
                          }}
                        >
                          <strong style={{ fontSize: "19px" }}>What do you have this week?</strong>
                          <span style={{ fontSize: "16px", color: "#3B4A5E" }}>Tap all that apply.</span>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "6px" }}>
                            {v.wk.items.map((i, index) => (
                              <label
                                key={index}
                                style={{
                                  minHeight: "44px",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "8px",
                                  fontSize: "15px",
                                  lineHeight: "1.2",
                                  border: "1px solid #DDE3E8",
                                  borderRadius: "10px",
                                  padding: "6px 8px",
                                  cursor: "pointer",
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={i.on}
                                  onChange={i.toggle}
                                  style={{
                                    width: "20px",
                                    height: "20px",
                                    margin: "0",
                                    accentColor: "#017A8F",
                                    flex: "none",
                                  }}
                                />
                                <span style={{ display: "flex", flexDirection: "column", gap: "2px", minWidth: "0" }}>
                                  <span>{i.t}</span>
                                  {i.hasHint ? (
                                    <>
                                      <span style={{ fontSize: "13px", color: "#46566B" }}>{i.hint}</span>
                                    </>
                                  ) : null}
                                </span>
                              </label>
                            ))}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "4px",
                              borderTop: "1px solid #EDF1F4",
                              marginTop: "12px",
                              paddingTop: "16px",
                            }}
                          >
                            <strong style={{ fontSize: "19px" }}>Pounds for the food bank</strong>
                            <span style={{ fontSize: "16px", lineHeight: "1.4", color: "#3B4A5E" }}>
                              Enter what you weighed this week. It goes into your monthly report.
                            </span>
                          </div>
                          {v.wk.lbs.map((l, index) => (
                            <label
                              key={index}
                              style={{
                                minHeight: "60px",
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                                borderBottom: "1px solid #EDF1F4",
                                cursor: "pointer",
                              }}
                            >
                              <span
                                style={{
                                  flex: "1",
                                  minWidth: "0",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "1px",
                                }}
                              >
                                <span style={{ fontSize: "18px" }}>{l.t}</span>
                                {l.hasHint ? (
                                  <>
                                    <span style={{ fontSize: "14px", color: "#46566B" }}>{l.hint}</span>
                                  </>
                                ) : null}
                              </span>
                              <input
                                type="number"
                                min="0"
                                inputMode="decimal"
                                value={l.val}
                                onChange={l.onChange}
                                placeholder="0"
                                style={{
                                  flex: "none",
                                  width: "96px",
                                  minHeight: "48px",
                                  fontSize: "18px",
                                  padding: "0 10px",
                                  border: "1px solid #E3E9EE",
                                  borderRadius: "14px",
                                  textAlign: "right",
                                  fontVariantNumeric: "tabular-nums",
                                  background: "#fff",
                                  boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                                }}
                              />
                              <span style={{ flex: "none", fontSize: "16px", color: "#3B4A5E", width: "24px" }}>
                                lbs
                              </span>
                            </label>
                          ))}
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "baseline",
                              paddingTop: "4px",
                            }}
                          >
                            <strong style={{ fontSize: "18px" }}>Total this week</strong>
                            <strong style={{ fontSize: "22px", fontVariantNumeric: "tabular-nums" }}>
                              {v.wk.lbsTotal}
                              {" lbs"}
                            </strong>
                          </div>
                          <button
                            onClick={v.wk.send}
                            style={{
                              marginTop: "8px",
                              minHeight: "60px",
                              fontSize: "19px",
                              fontWeight: "600",
                              border: "none",
                              borderRadius: "14px",
                              background: "#017A8F",
                              color: "#fff",
                              cursor: "pointer",
                              boxShadow: "0 10px 22px -10px rgba(1,122,143,0.75)",
                            }}
                          >
                            Send
                          </button>
                          <span style={{ fontSize: "16px", fontWeight: "600", color: "#3B4A5E" }}>{v.wk.sentText}</span>
                        </div>
                      </>
                    ) : null}
                  </>
                ) : null}
                {v.fp.isReport ? (
                  <>
                    <button
                      onClick={v.fp.home}
                      style={{
                        alignSelf: "flex-start",
                        minHeight: "44px",
                        border: "none",
                        background: "none",
                        fontSize: "16px",
                        cursor: "pointer",
                        padding: "0",
                        color: "#3B4A5E",
                      }}
                    >
                      ‹ Home
                    </button>
                    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <h2 style={{ margin: "0", fontSize: "26px" }}>Monthly report</h2>
                      <span style={{ fontSize: "16px", color: "#3B4A5E" }}>October 2026 · so far</span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2,minmax(0,1fr))", gap: "8px" }}>
                      {v.rp.tiles.map((t, index) => (
                        <div
                          key={index}
                          style={{
                            background: "#EEF3F6",
                            borderRadius: "16px",
                            padding: "12px 10px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "2px",
                            boxShadow: "inset 0 1px 3px rgba(1,26,60,0.06)",
                          }}
                        >
                          <strong style={{ fontSize: "30px", fontVariantNumeric: "tabular-nums" }}>{t.v}</strong>
                          <span style={{ fontSize: "15px", color: "#3B4A5E" }}>{t.l}</span>
                        </div>
                      ))}
                    </div>
                    <p style={{ margin: "0", fontSize: "16px", lineHeight: "1.4", color: "#3B4A5E" }}>
                      {"Counts only. Names and phone numbers stay with "}
                      {v.fp.name}. Pounds come from your weekly weigh-in on This week.
                    </p>
                    <button
                      onClick={v.rp.open}
                      style={{
                        minHeight: "64px",
                        fontSize: "20px",
                        fontWeight: "600",
                        border: "none",
                        borderRadius: "14px",
                        background: "#017A8F",
                        color: "#fff",
                        cursor: "pointer",
                        boxShadow: "0 10px 22px -10px rgba(1,122,143,0.75)",
                      }}
                    >
                      Download report
                    </button>
                  </>
                ) : null}
                {v.rp.isOpen ? (
                  <>
                    <div
                      style={{
                        position: "fixed",
                        inset: "0",
                        zIndex: "50",
                        background: "rgba(0,0,0,0.6)",
                        overflowY: "auto",
                        padding: "28px 16px",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "flex-start",
                      }}
                    >
                      <div
                        role="dialog"
                        aria-label="Report preview"
                        style={{
                          width: "640px",
                          maxWidth: "100%",
                          display: "flex",
                          flexDirection: "column",
                          gap: "12px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "12px",
                            flexWrap: "wrap",
                            color: "#fff",
                          }}
                        >
                          <span style={{ fontSize: "16px", fontWeight: "600" }}>Report preview · what downloads</span>
                          <button
                            onClick={v.rp.close}
                            style={{
                              minHeight: "48px",
                              padding: "0 22px",
                              fontSize: "16px",
                              fontWeight: "600",
                              border: "2px solid #fff",
                              borderRadius: "10px",
                              background: "#fff",
                              color: "#011A3C",
                              cursor: "pointer",
                            }}
                          >
                            Close
                          </button>
                        </div>
                        <div
                          style={{
                            background: "#fff",
                            color: "#011A3C",
                            borderRadius: "6px",
                            padding: "24px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "14px",
                          }}
                        >
                          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            <strong style={{ fontSize: "20px" }}>{v.fp.name}</strong>
                            <span style={{ fontSize: "15px", color: "#3B4A5E" }}>
                              Visits report · October 1–12, 2026
                            </span>
                          </div>
                          <div style={{ overflowX: "auto" }}>
                            <table
                              style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                fontSize: "16px",
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              <thead>
                                <tr>
                                  <th style={{ textAlign: "left", padding: "8px", borderBottom: "1px solid #DDE3E8" }}>
                                    Week
                                  </th>
                                  <th style={{ textAlign: "right", padding: "8px", borderBottom: "1px solid #DDE3E8" }}>
                                    Households
                                  </th>
                                  <th style={{ textAlign: "right", padding: "8px", borderBottom: "1px solid #DDE3E8" }}>
                                    Individuals
                                  </th>
                                  <th style={{ textAlign: "right", padding: "8px", borderBottom: "1px solid #DDE3E8" }}>
                                    Visits
                                  </th>
                                  <th style={{ textAlign: "right", padding: "8px", borderBottom: "1px solid #DDE3E8" }}>
                                    Pounds
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {v.rp.rows.map((r, index) => (
                                  <tr key={index}>
                                    <td style={{ padding: "8px", borderBottom: "1px solid #E3E9EE", fontWeight: r.w }}>
                                      {r.label}
                                    </td>
                                    <td
                                      style={{
                                        textAlign: "right",
                                        padding: "8px",
                                        borderBottom: "1px solid #E3E9EE",
                                        fontWeight: r.w,
                                      }}
                                    >
                                      {r.hh}
                                    </td>
                                    <td
                                      style={{
                                        textAlign: "right",
                                        padding: "8px",
                                        borderBottom: "1px solid #E3E9EE",
                                        fontWeight: r.w,
                                      }}
                                    >
                                      {r.people}
                                    </td>
                                    <td
                                      style={{
                                        textAlign: "right",
                                        padding: "8px",
                                        borderBottom: "1px solid #E3E9EE",
                                        fontWeight: r.w,
                                      }}
                                    >
                                      {r.visits}
                                    </td>
                                    <td
                                      style={{
                                        textAlign: "right",
                                        padding: "8px",
                                        borderBottom: "1px solid #E3E9EE",
                                        fontWeight: r.w,
                                      }}
                                    >
                                      {r.lbs}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <div style={{ overflowX: "auto" }}>
                            <table
                              style={{
                                width: "100%",
                                borderCollapse: "collapse",
                                fontSize: "16px",
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              <caption
                                style={{ textAlign: "left", fontSize: "17px", fontWeight: "700", padding: "6px 0 8px" }}
                              >
                                Pounds by type, October
                              </caption>
                              <thead>
                                <tr>
                                  <th style={{ textAlign: "left", padding: "8px", borderBottom: "1px solid #DDE3E8" }}>
                                    Type
                                  </th>
                                  <th style={{ textAlign: "right", padding: "8px", borderBottom: "1px solid #DDE3E8" }}>
                                    Pounds
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {v.rp.cats.map((c, index) => (
                                  <tr key={index}>
                                    <td style={{ padding: "8px", borderBottom: "1px solid #E3E9EE", fontWeight: c.w }}>
                                      {c.t}
                                    </td>
                                    <td
                                      style={{
                                        textAlign: "right",
                                        padding: "8px",
                                        borderBottom: "1px solid #E3E9EE",
                                        fontWeight: c.w,
                                      }}
                                    >
                                      {c.lbs}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          <span style={{ fontSize: "14px", color: "#46566B", lineHeight: "1.4" }}>
                            A household counts once per row, however many times it visited. In the real app this saves
                            as a spreadsheet file to send to your food bank or funder.
                          </span>
                        </div>
                      </div>
                    </div>
                  </>
                ) : null}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
