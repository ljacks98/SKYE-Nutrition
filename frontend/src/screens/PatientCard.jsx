// The patient phone app.
// `v` holds the values and click handlers from renderVals() in TrueMatchDemo.jsx.
export default function PatientCard({ v }) {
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
              <span className="eyebrow">Patient app</span>
              <h1
                style={{ margin: "0", fontSize: "46px", lineHeight: "1.05", letterSpacing: "-0.03em", color: "#fff" }}
              >
                Patient card
              </h1>
            </div>
            <p style={{ margin: "0", fontSize: "17px", lineHeight: "1.6", color: "#C9D6E3" }}>
              Patients sign in once with their phone number, or straight from their pickup text. The patient shows this
              card at pickup. Only the food partner confirms pickup. "Tell us" is optional and doesn't change status.
              "What to pick" shows the same Choose and Skip lists the partner sees, in case the patient picks out their
              own food. "Recipes" shows easy kidney-friendly recipes, filtered to fit the patient's diet limits.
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
                value={v.card.id}
                onChange={v.onCard}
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
                {v.cardOptions.map((o, index) => (
                  <option key={index} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              onClick={v.pa.reset}
              style={{
                alignSelf: "flex-start",
                minHeight: "40px",
                border: "none",
                background: "none",
                padding: "0",
                fontSize: "15px",
                fontWeight: "600",
                color: "#9FEAF5",
                cursor: "pointer",
                textDecoration: "underline",
              }}
            >
              Show first-time sign-in again
            </button>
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
              padding: "36px 26px 30px",
              display: "flex",
              flexDirection: "column",
              gap: "22px",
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
                Patient
              </span>
            </div>
            {v.pa.needSignIn ? (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px", paddingTop: "10px" }}>
                  {v.pa.stepPhone ? (
                    <>
                      <h2 style={{ margin: "0", fontSize: "28px", lineHeight: "1.2" }}>Welcome to TrueMatch</h2>
                      <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.45", color: "#3B4A5E" }}>
                        {v.pa.intro}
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
                        {v.pa.fieldLabel}
                        <input
                          type={v.pa.inputType}
                          autoComplete={v.pa.autoc}
                          placeholder={v.pa.holder}
                          value={v.pa.val}
                          onChange={v.pa.onPhone}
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
                          }}
                        />
                      </label>
                      <button
                        onClick={v.pa.sendCode}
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
                        {v.pa.sendLabel}
                      </button>
                      <button
                        onClick={v.pa.switchVia}
                        style={{
                          minHeight: "44px",
                          border: "none",
                          background: "none",
                          fontSize: "16px",
                          color: "#017A8F",
                          fontWeight: "600",
                          cursor: "pointer",
                          padding: "0",
                          alignSelf: "center",
                          textDecoration: "underline",
                          textUnderlineOffset: "3px",
                        }}
                      >
                        {v.pa.switchLabel}
                      </button>
                      <div
                        style={{
                          marginTop: "8px",
                          padding: "14px 16px",
                          borderRadius: "16px",
                          background: "#EEF3F6",
                          boxShadow: "inset 0 1px 3px rgba(1,26,60,0.06)",
                          display: "flex",
                          flexDirection: "column",
                          gap: "6px",
                        }}
                      >
                        <span style={{ fontSize: "16px", lineHeight: "1.4", color: "#3B4A5E" }}>
                          Opened TrueMatch from your pickup text or email? You're signed in automatically.
                        </span>
                        <button
                          onClick={v.pa.fromLink}
                          style={{
                            minHeight: "44px",
                            border: "none",
                            background: "none",
                            fontSize: "16px",
                            color: "#017A8F",
                            fontWeight: "600",
                            cursor: "pointer",
                            padding: "0",
                            alignSelf: "flex-start",
                          }}
                        >
                          Open from my text link (demo)
                        </button>
                      </div>
                    </>
                  ) : null}
                  {v.pa.stepSent ? (
                    <>
                      <button
                        onClick={v.pa.back}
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
                        ‹ Back
                      </button>
                      <h2 style={{ margin: "0", fontSize: "28px", lineHeight: "1.2" }}>{v.pa.sentTitle}</h2>
                      <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.45", color: "#3B4A5E" }}>
                        {"Tap the link we sent to "}
                        <span style={{ whiteSpace: "nowrap" }}>{v.pa.phone}</span>.
                      </p>
                      {v.pa.isText ? (
                        <>
                          <div
                            aria-label="Example text message"
                            style={{
                              alignSelf: "flex-start",
                              maxWidth: "92%",
                              padding: "12px 14px",
                              borderRadius: "18px 18px 18px 6px",
                              background: "#E9EEF2",
                              fontSize: "17px",
                              lineHeight: "1.45",
                              color: "#011A3C",
                            }}
                          >
                            TrueMatch: tap to sign in:
                            <br />
                            <button
                              onClick={v.pa.verify}
                              style={{
                                border: "none",
                                background: "none",
                                padding: "0",
                                fontSize: "17px",
                                color: "#0B63CE",
                                textDecoration: "underline",
                                cursor: "pointer",
                                textAlign: "left",
                              }}
                            >
                              truematch.app/s/7KQ2
                            </button>
                            <br />
                            {"Or enter this code: "}
                            <strong>482913</strong>
                          </div>
                        </>
                      ) : null}
                      {v.pa.isEmail ? (
                        <>
                          <div
                            aria-label="Example email"
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              gap: "8px",
                              padding: "14px 16px",
                              border: "1px solid #DDE3E8",
                              borderRadius: "14px",
                              background: "#fff",
                              fontSize: "16px",
                              lineHeight: "1.45",
                              color: "#011A3C",
                              boxShadow: "0 1px 2px rgba(1,26,60,0.05)",
                            }}
                          >
                            <span style={{ fontSize: "13px", color: "#56657A" }}>
                              From: TrueMatch · Subject: Your sign-in link
                            </span>
                            <span>Tap the button to sign in to TrueMatch.</span>
                            <button
                              onClick={v.pa.verify}
                              style={{
                                alignSelf: "flex-start",
                                minHeight: "48px",
                                padding: "0 18px",
                                fontSize: "17px",
                                fontWeight: "600",
                                border: "none",
                                borderRadius: "12px",
                                background: "#017A8F",
                                color: "#fff",
                                cursor: "pointer",
                              }}
                            >
                              Sign in to TrueMatch
                            </button>
                            <span>
                              {"Or enter this code: "}
                              <strong>482913</strong>
                            </span>
                          </div>
                        </>
                      ) : null}
                      <p style={{ margin: "0", fontSize: "14px", color: "#5F6E82" }}>
                        {"Demo: tap the link in the "}
                        {v.pa.fromWhat}
                        {" above."}
                      </p>
                      <button
                        onClick={v.pa.toCode}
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
                        Enter a code instead
                      </button>
                      <button
                        onClick={v.pa.sendCode}
                        style={{
                          minHeight: "44px",
                          border: "none",
                          background: "none",
                          fontSize: "16px",
                          color: "#017A8F",
                          fontWeight: "600",
                          cursor: "pointer",
                          padding: "0",
                          alignSelf: "flex-start",
                        }}
                      >
                        {v.pa.resendLabel}
                      </button>
                    </>
                  ) : null}
                  {v.pa.stepCode ? (
                    <>
                      <button
                        onClick={v.pa.back}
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
                        ‹ Back
                      </button>
                      <h2 style={{ margin: "0", fontSize: "28px", lineHeight: "1.2" }}>Enter your code</h2>
                      <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.45", color: "#3B4A5E" }}>
                        {"Type the 6-digit code from the "}
                        {v.pa.fromWhat}
                        {" we sent to "}
                        <span style={{ whiteSpace: "nowrap" }}>{v.pa.phone}</span>.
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
                        Code
                        <input
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          value={v.pa.code}
                          onChange={v.pa.onCode}
                          style={{
                            minHeight: "56px",
                            padding: "0 14px",
                            border: "1px solid #DDE3E8",
                            borderRadius: "14px",
                            background: "#fff",
                            color: "#011A3C",
                            width: "100%",
                            boxShadow: "inset 0 1px 2px rgba(1,26,60,0.06)",
                            fontFamily: "ui-monospace,Menlo,monospace",
                            letterSpacing: "0.3em",
                            fontSize: "22px",
                          }}
                        />
                      </label>
                      <button
                        onClick={v.pa.verify}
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
                        Continue
                      </button>
                      <button
                        onClick={v.pa.sendCode}
                        style={{
                          minHeight: "44px",
                          border: "none",
                          background: "none",
                          fontSize: "16px",
                          color: "#017A8F",
                          fontWeight: "600",
                          cursor: "pointer",
                          padding: "0",
                          alignSelf: "flex-start",
                        }}
                      >
                        {v.pa.againLabel}
                      </button>
                      <p style={{ margin: "0", fontSize: "15px", color: "#5F6E82" }}>
                        You only do this once on this phone.
                      </p>
                    </>
                  ) : null}
                </div>
              </>
            ) : null}
            {v.pa.signedIn ? (
              <>
                <strong style={{ fontSize: "28px" }}>{v.card.heading}</strong>
                <div
                  role="tablist"
                  style={{
                    position: "sticky",
                    top: "-36px",
                    zIndex: "2",
                    margin: "-8px -6px 0",
                    padding: "8px 6px",
                    background: "#EEF4F7",
                    display: "grid",
                    gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                    gap: "8px",
                  }}
                >
                  <button
                    onClick={v.card.toCard}
                    style={{
                      minHeight: "52px",
                      fontSize: "17px",
                      fontWeight: "600",
                      border: "none",
                      borderRadius: "14px",
                      boxShadow: "0 1px 2px rgba(1,26,60,0.06),0 6px 14px -8px rgba(1,26,60,0.25)",
                      background: v.card.cardBg,
                      color: v.card.cardColor,
                      cursor: "pointer",
                    }}
                  >
                    My card
                  </button>
                  <button
                    onClick={v.card.toFood}
                    style={{
                      minHeight: "52px",
                      fontSize: "17px",
                      fontWeight: "600",
                      border: "none",
                      borderRadius: "14px",
                      boxShadow: "0 1px 2px rgba(1,26,60,0.06),0 6px 14px -8px rgba(1,26,60,0.25)",
                      background: v.card.foodBg,
                      color: v.card.foodColor,
                      cursor: "pointer",
                    }}
                  >
                    What to pick
                  </button>
                  <button
                    onClick={v.card.toRecipes}
                    style={{
                      minHeight: "52px",
                      fontSize: "17px",
                      fontWeight: "600",
                      border: "none",
                      borderRadius: "14px",
                      boxShadow: "0 1px 2px rgba(1,26,60,0.06),0 6px 14px -8px rgba(1,26,60,0.25)",
                      background: v.card.recBg,
                      color: v.card.recColor,
                      cursor: "pointer",
                    }}
                  >
                    Recipes
                  </button>
                  <button
                    onClick={v.card.toFb}
                    style={{
                      minHeight: "52px",
                      fontSize: "17px",
                      fontWeight: "600",
                      border: "none",
                      borderRadius: "14px",
                      boxShadow: "0 1px 2px rgba(1,26,60,0.06),0 6px 14px -8px rgba(1,26,60,0.25)",
                      background: v.card.tabFbBg,
                      color: v.card.tabFbColor,
                      cursor: "pointer",
                    }}
                  >
                    Tell us
                  </button>
                </div>
                {v.card.showRecipes ? (
                  <>
                    {v.card.recipeList ? (
                      <>
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                          <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.4" }}>
                            Easy kidney-friendly recipes.
                          </p>
                          <span style={{ fontSize: "16px", color: "#46566B", lineHeight: "1.4" }}>
                            {"Picked to fit your list: "}
                            {v.card.fitsText}
                          </span>
                          <input
                            type="search"
                            aria-label="Search recipes by food"
                            placeholder="Search a food, like cabbage"
                            value={v.card.recipeQuery}
                            onChange={v.card.onRecipeQuery}
                            style={{
                              marginTop: "6px",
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
                        </div>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "10px",
                            maxHeight: "340px",
                            overflowY: "auto",
                            paddingRight: "4px",
                          }}
                        >
                          {v.card.noRecipes ? (
                            <>
                              <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.4", color: "#3B4A5E" }}>
                                No recipes with “{v.card.recipeQuery}”. Try another food.
                              </p>
                            </>
                          ) : null}
                          {v.card.recipes.map((r, index) => (
                            <button
                              key={index}
                              className="hv-13"
                              onClick={r.open}
                              style={{
                                minHeight: "72px",
                                border: "1px solid #E8EDF1",
                                borderRadius: "16px",
                                background: "#fff",
                                padding: "10px 16px",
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
                                <strong style={{ fontSize: "19px", lineHeight: "1.25" }}>{r.name}</strong>
                                <span style={{ fontSize: "16px", color: "#3B4A5E" }}>{r.meta}</span>
                              </span>
                              <span style={{ fontSize: "24px", flex: "none" }} aria-hidden="true">
                                ›
                              </span>
                            </button>
                          ))}
                        </div>
                        <p style={{ margin: "0", fontSize: "16px", color: "#46566B", lineHeight: "1.4" }}>
                          General ideas. Ask your care team how much is right for you.
                        </p>
                      </>
                    ) : null}
                    {v.card.recipeOpen ? (
                      <>
                        <button
                          onClick={v.card.closeRecipe}
                          style={{
                            alignSelf: "flex-start",
                            minHeight: "44px",
                            border: "none",
                            background: "none",
                            fontSize: "17px",
                            cursor: "pointer",
                            padding: "0",
                            color: "#3B4A5E",
                          }}
                        >
                          ‹ All recipes
                        </button>
                        <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                          <h2 style={{ margin: "0", fontSize: "26px", lineHeight: "1.2" }}>{v.card.rc.name}</h2>
                          <span style={{ fontSize: "17px", color: "#3B4A5E" }}>{v.card.rc.meta}</span>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                          <strong style={{ fontSize: "21px" }}>You need</strong>
                          {v.card.rc.ing.map((i, index) => (
                            <span
                              key={index}
                              style={{ fontSize: "19px", padding: "6px 0", borderBottom: "1px solid #EDF1F4" }}
                            >
                              {i.t}
                            </span>
                          ))}
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                          <strong style={{ fontSize: "21px" }}>Steps</strong>
                          {v.card.rc.steps.map((s, index) => (
                            <div key={index} style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
                              <span
                                style={{
                                  flex: "none",
                                  width: "30px",
                                  height: "30px",
                                  borderRadius: "50%",
                                  background: "#011A3C",
                                  color: "#fff",
                                  fontSize: "15px",
                                  fontWeight: "700",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                {s.n}
                              </span>
                              <span style={{ fontSize: "19px", lineHeight: "1.4" }}>{s.t}</span>
                            </div>
                          ))}
                        </div>
                        <p
                          style={{
                            margin: "0",
                            fontSize: "18px",
                            lineHeight: "1.4",
                            background: "#F4F7F9",
                            borderRadius: "12px",
                            padding: "14px 16px",
                          }}
                        >
                          <strong>Tip:</strong> {v.card.rc.tip}
                        </p>
                      </>
                    ) : null}
                  </>
                ) : null}
                {v.card.showFb ? (
                  <>
                    {v.card.surveyAsk ? (
                      <>
                        <button
                          onClick={v.card.closeSurvey}
                          style={{
                            alignSelf: "flex-start",
                            minHeight: "44px",
                            border: "none",
                            background: "none",
                            fontSize: "17px",
                            cursor: "pointer",
                            padding: "0",
                            color: "#3B4A5E",
                          }}
                        >
                          ‹ Back
                        </button>
                        <h2 style={{ margin: "0", fontSize: "26px", lineHeight: "1.25" }}>How did it go?</h2>
                        <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.45", color: "#3B4A5E" }}>
                          Tap one answer for each. Skip any you like.
                        </p>
                        {v.card.surveyQs.map((q, index) => (
                          <div
                            key={index}
                            role="group"
                            aria-label={q.q}
                            style={{ display: "flex", flexDirection: "column", gap: "8px" }}
                          >
                            <strong style={{ fontSize: "19px", lineHeight: "1.35" }}>{q.q}</strong>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                              {q.opts.map((o, index) => (
                                <button
                                  key={index}
                                  onClick={o.pick}
                                  aria-pressed={o.pressed}
                                  style={{
                                    minHeight: "48px",
                                    padding: "0 14px",
                                    fontSize: "16px",
                                    fontWeight: "600",
                                    border: o.border,
                                    borderRadius: "999px",
                                    background: o.bg,
                                    color: o.color,
                                    cursor: "pointer",
                                    textAlign: "left",
                                  }}
                                >
                                  {o.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                        <button
                          onClick={v.card.surveySend}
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
                          Send
                        </button>
                      </>
                    ) : null}
                    {v.card.notSurvey ? (
                      <>
                        {v.card.fbAsk ? (
                          <>
                            <h2 style={{ margin: "0", fontSize: "26px", lineHeight: "1.25" }}>
                              Did something go wrong?
                            </h2>
                            <p style={{ margin: "0", fontSize: "18px", lineHeight: "1.45", color: "#3B4A5E" }}>
                              Tap one. Your care team will see it and help.
                            </p>
                            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                              {v.card.fbOptions.map((o, index) => (
                                <button
                                  key={index}
                                  className="hv-9"
                                  onClick={o.pick}
                                  style={{
                                    minHeight: "60px",
                                    textAlign: "left",
                                    padding: "0 18px",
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
                                  {o.label}
                                </button>
                              ))}
                              <button
                                className="hv-2"
                                onClick={v.card.openSurvey}
                                style={{
                                  alignSelf: "flex-start",
                                  minHeight: "44px",
                                  marginTop: "-2px",
                                  padding: "0 14px",
                                  border: "1px dashed #9FB0BF",
                                  borderRadius: "999px",
                                  background: "#F7FAFB",
                                  color: "#017A8F",
                                  fontSize: "15px",
                                  fontWeight: "600",
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: "6px",
                                }}
                              >
                                <span aria-hidden="true" style={{ fontSize: "17px" }}>
                                  ＋
                                </span>
                                {v.card.surveyBtn}
                              </button>
                            </div>
                          </>
                        ) : null}
                        {v.card.fbSent ? (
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
                                  width: "96px",
                                  height: "96px",
                                  borderRadius: "50%",
                                  background: "#017A8F",
                                  color: "#fff",
                                  fontSize: "52px",
                                  fontWeight: "700",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                ✓
                              </span>
                              <strong style={{ fontSize: "26px" }}>Thank you</strong>
                              <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.45" }}>
                                You told us: “{v.card.fbText}
                                {".” "}
                                {v.card.fbNext}
                              </p>
                              {v.card.fbRematched ? (
                                <>
                                  <button
                                    onClick={v.card.toCard}
                                    style={{
                                      minHeight: "56px",
                                      padding: "0 22px",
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
                                    See my new card
                                  </button>
                                </>
                              ) : null}
                              <button
                                onClick={v.card.openSurvey}
                                style={{
                                  minHeight: "44px",
                                  padding: "0 14px",
                                  border: "1px dashed #9FB0BF",
                                  borderRadius: "999px",
                                  background: "#F7FAFB",
                                  color: "#017A8F",
                                  fontSize: "15px",
                                  fontWeight: "600",
                                  cursor: "pointer",
                                }}
                              >
                                {"＋ "}
                                {v.card.surveyBtn}
                              </button>
                              {v.card.fbCanChange ? (
                                <>
                                  <button
                                    onClick={v.card.fbChange}
                                    style={{
                                      minHeight: "48px",
                                      border: "none",
                                      background: "none",
                                      fontSize: "17px",
                                      color: "#3B4A5E",
                                      textDecoration: "underline",
                                      cursor: "pointer",
                                    }}
                                  >
                                    Change answer
                                  </button>
                                </>
                              ) : null}
                            </div>
                          </>
                        ) : null}
                        {v.card.fbNone ? (
                          <>
                            <p style={{ margin: "0", fontSize: "22px", lineHeight: "1.4" }}>
                              Nothing to tell us yet. Your care team will set up your food first.
                            </p>
                          </>
                        ) : null}
                      </>
                    ) : null}
                  </>
                ) : null}
                {v.card.showFood ? (
                  <>
                    <p style={{ margin: "0", fontSize: "19px", lineHeight: "1.4" }}>
                      Use this list if you pick out your own food.
                    </p>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        background: "#EEF3F6",
                        borderRadius: "16px",
                        padding: "14px 16px",
                        boxShadow: "inset 0 1px 3px rgba(1,26,60,0.06)",
                      }}
                    >
                      <span style={{ fontSize: "18px", lineHeight: "1.4" }}>{v.card.shareText}</span>
                      <button
                        onClick={v.card.toggleShare}
                        style={{
                          alignSelf: "flex-start",
                          minHeight: "48px",
                          padding: "0 16px",
                          fontSize: "17px",
                          fontWeight: "600",
                          border: "1px solid #E8EDF1",
                          borderRadius: "16px",
                          background: "#fff",
                          color: "#011A3C",
                          cursor: "pointer",
                          boxShadow: "0 1px 2px rgba(1,26,60,0.05),0 8px 18px -10px rgba(1,26,60,0.22)",
                        }}
                      >
                        {v.card.shareBtn}
                      </button>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <strong style={{ fontSize: "22px", display: "flex", alignItems: "center", gap: "10px" }}>
                        <span
                          style={{
                            width: "26px",
                            height: "26px",
                            borderRadius: "50%",
                            background: "#017A8F",
                            color: "#fff",
                            fontSize: "15px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          ✓
                        </span>
                        Choose
                      </strong>
                      {v.card.choose.map((c, index) => (
                        <span
                          key={index}
                          style={{ fontSize: "20px", padding: "6px 0 6px 36px", borderBottom: "1px solid #EDF1F4" }}
                        >
                          {c.t}
                        </span>
                      ))}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <strong style={{ fontSize: "22px", display: "flex", alignItems: "center", gap: "10px" }}>
                        <span
                          style={{
                            width: "26px",
                            height: "26px",
                            borderRadius: "50%",
                            border: "1px solid #DDE3E8",
                            fontSize: "13px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          ✕
                        </span>
                        Skip
                      </strong>
                      {v.card.skip.map((c, index) => (
                        <span
                          key={index}
                          style={{
                            fontSize: "20px",
                            padding: "6px 0 6px 36px",
                            borderBottom: "1px solid #EDF1F4",
                            color: "#3B4A5E",
                          }}
                        >
                          {c.t}
                        </span>
                      ))}
                    </div>
                    <p style={{ margin: "0", fontSize: "18px", color: "#46566B", lineHeight: "1.4" }}>
                      These are general examples. Your care team sets your limits. Ask them if you are not sure.
                    </p>
                  </>
                ) : null}
                {v.card.showHas ? (
                  <>
                    <div
                      style={{
                        alignSelf: "center",
                        width: "200px",
                        maxWidth: "100%",
                        border: "1px solid #E3E9EE",
                        borderRadius: "16px",
                        padding: "8px",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      {v.card.qr}
                      <span style={{ fontFamily: "ui-monospace,Menlo,monospace", fontSize: "16px", color: "#46566B" }}>
                        {v.card.code}
                      </span>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <span style={{ fontSize: "16px", color: "#56657A" }}>Where</span>
                        <span style={{ fontSize: "22px", fontWeight: "700" }}>{v.card.where}</span>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <span style={{ fontSize: "16px", color: "#56657A" }}>Day</span>
                        <span style={{ fontSize: "22px", fontWeight: "700" }}>{v.card.day}</span>
                      </div>
                    </div>
                    <p
                      style={{
                        margin: "auto 0 0",
                        fontSize: "20px",
                        lineHeight: "1.35",
                        background: "#F4F7F9",
                        borderRadius: "12px",
                        padding: "14px 16px",
                      }}
                    >
                      {v.card.line}
                    </p>
                  </>
                ) : null}
                {v.card.showNone ? (
                  <>
                    <p style={{ margin: "0", fontSize: "22px", lineHeight: "1.4" }}>{v.card.emptyText}</p>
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
