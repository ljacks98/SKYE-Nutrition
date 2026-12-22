// The care team sign-in page.
// `v` holds the values and click handlers from renderVals() in TrueMatchDemo.jsx.
export default function SignIn({ v }) {
  return (
    <>
      <div
        style={{
          flex: "1 1 100%",
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "22px",
          padding: "48px 20px",
          background:
            "radial-gradient(700px 360px at 85% -10%,rgba(1,152,176,0.45),transparent 70%),radial-gradient(600px 320px at 0% 110%,rgba(43,196,220,0.18),transparent 70%),#011A3C",
        }}
      >
        <div
          style={{
            width: "440px",
            maxWidth: "100%",
            background: "#fff",
            borderRadius: "20px",
            boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
            overflow: "hidden",
            color: "#011A3C",
          }}
        >
          <div
            style={{
              padding: "34px 36px 22px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "10px",
              borderBottom: "3px solid #0198B0",
            }}
          >
            <img
              src="/truematch-logo-light.png"
              alt="TrueMatch Resource Navigator"
              style={{ height: "58px", width: "auto", display: "block" }}
            />
            <span style={{ fontSize: "16px", color: "#3B4A5E" }}>Sign in to TrueMatch</span>
          </div>
          <div style={{ padding: "26px 36px 30px", display: "flex", flexDirection: "column", gap: "16px" }}>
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
              Work email
              <input
                type="email"
                defaultValue="name@yourclinic.org"
                style={{
                  minHeight: "48px",
                  fontSize: "16px",
                  padding: "0 12px",
                  border: "1px solid #CFD8E0",
                  borderRadius: "10px",
                  background: "#F7FAFB",
                  color: "#011A3C",
                }}
              />
            </label>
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
              Password
              <input
                type="password"
                defaultValue="demo-password"
                style={{
                  minHeight: "48px",
                  fontSize: "16px",
                  padding: "0 12px",
                  border: "1px solid #CFD8E0",
                  borderRadius: "10px",
                  background: "#F7FAFB",
                  color: "#011A3C",
                }}
              />
            </label>
            <button
              className="hv-1"
              onClick={v.signIn}
              style={{
                minHeight: "50px",
                fontSize: "16px",
                fontWeight: "600",
                border: "none",
                borderRadius: "10px",
                background: "#011A3C",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              Sign in
            </button>
            <div
              aria-hidden="true"
              style={{ display: "flex", alignItems: "center", gap: "10px", color: "#5F6E82", fontSize: "13px" }}
            >
              <span style={{ flex: "1", height: "1px", background: "#E3E9EE" }}></span>or
              <span style={{ flex: "1", height: "1px", background: "#E3E9EE" }}></span>
            </div>
            <button
              className="hv-2"
              onClick={v.signIn}
              style={{
                minHeight: "50px",
                fontSize: "16px",
                fontWeight: "600",
                border: "1.5px solid #017A8F",
                borderRadius: "10px",
                background: "#fff",
                color: "#017A8F",
                cursor: "pointer",
              }}
            >
              Sign in with your clinic account
            </button>
            <button
              onClick={v.forgot}
              style={{
                alignSelf: "center",
                minHeight: "40px",
                border: "none",
                background: "none",
                fontSize: "14px",
                fontWeight: "600",
                color: "#011A3C",
                cursor: "pointer",
              }}
            >
              Forgot your password?
            </button>
            {v.forgotMsg ? (
              <>
                <p
                  role="status"
                  style={{ margin: "-6px 0 0", textAlign: "center", fontSize: "14px", color: "#015F70" }}
                >
                  Demo: a reset link would be emailed to you.
                </p>
              </>
            ) : null}
          </div>
        </div>
        <p
          style={{
            margin: "0",
            maxWidth: "440px",
            textAlign: "center",
            fontSize: "14px",
            lineHeight: "1.5",
            color: "#C9D6E3",
          }}
        >
          Demo system. Use made-up patients only, never real health information. Patients and food partners use the
          TrueMatch app instead and never see this page.
        </p>
      </div>
    </>
  );
}
