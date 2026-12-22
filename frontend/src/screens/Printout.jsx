import { Fragment } from "react";

// The paper pickup card: the sheet that prints, and its on-screen preview.
// `v` holds the values and click handlers from renderVals() in TrueMatchDemo.jsx.
export default function Printout({ v }) {
  return (
    <>
      {v.pr.has ? (
        <>
          <div className="ps" id="print-sheet" style={{ display: "none", fontSize: "11pt", background: "#fff" }}>
            <div className="ps-head">
              <div>
                <img
                  src="/truematch-logo-light.png"
                  alt="TrueMatch Resource Navigator"
                  style={{ height: "2.3em", width: "auto", display: "block" }}
                />
                <div className="ps-title">Food pickup card</div>
              </div>
              <span style={{ fontSize: ".95em" }}>
                {"Printed "}
                {v.pr.printed}
              </span>
            </div>
            <div className="ps-cut">
              <div className="ps-qr">
                {v.pr.qrPrint}
                <span className="ps-code">{v.pr.code}</span>
              </div>
              <div className="ps-info">
                <span className="ps-k">Where</span>
                <span className="ps-v">{v.pr.place}</span>
                <span className="ps-k">Address</span>
                <span>{v.pr.addr}</span>
                <span className="ps-k">Day</span>
                <span className="ps-v">{v.pr.dayText}</span>
                <span className="ps-k">Hours</span>
                <span>{v.pr.hours}</span>
                <span className="ps-show">{v.pr.line}</span>
              </div>
            </div>
            {v.pr.hasBefore ? (
              <>
                <div className="ps-before">
                  <strong>Before you go:</strong> {v.pr.beforeText}
                </div>
              </>
            ) : null}
            {v.pr.shared ? (
              <>
                <div className="ps-ltitle">Your food list</div>
                <div className="ps-cols">
                  <div className="ps-col">
                    <div className="ps-colh">✓ Choose</div>
                    {v.pr.groups.map((g, index) => (
                      <Fragment key={index}>
                        <div className="ps-gh">{g.g}</div>
                        {g.items.map((i, index) => (
                          <div key={index} className="ps-item">
                            <span className="ps-x">✓</span>
                            {i.t}
                          </div>
                        ))}
                      </Fragment>
                    ))}
                  </div>
                  <div className="ps-col">
                    <div className="ps-colh">✕ Skip</div>
                    <div style={{ height: ".7em" }}></div>
                    {v.pr.skip.map((c, index) => (
                      <div key={index} className="ps-item">
                        <span className="ps-x">✕</span>
                        {c.t}
                      </div>
                    ))}
                  </div>
                </div>
                <p className="ps-small">
                  General examples. Your care team sets your limits. Ask them if you are not sure.
                </p>
              </>
            ) : null}
            {v.pr.split ? (
              <>
                <p style={{ fontSize: "1.05em", margin: "1.1em 0 0" }}>
                  Your food list is on the next page. Keep it for yourself.
                </p>
              </>
            ) : null}
            <div className="ps-foot">
              <span>No name is printed on this card, for your privacy.</span>
            </div>
            {v.pr.split ? (
              <>
                <div style={{ breakBefore: "page", pageBreakBefore: "always" }}>
                  <div className="ps-head">
                    <div>
                      <img
                        src="/truematch-logo-light.png"
                        alt="TrueMatch Resource Navigator"
                        style={{ height: "2.3em", width: "auto", display: "block" }}
                      />
                      <div className="ps-title">Your food list</div>
                    </div>
                    <span style={{ fontSize: ".95em" }}>
                      {"Printed "}
                      {v.pr.printed}
                    </span>
                  </div>
                  <div className="ps-cols">
                    <div className="ps-col">
                      <div className="ps-colh">✓ Choose</div>
                      {v.pr.groups.map((g, index) => (
                        <Fragment key={index}>
                          <div className="ps-gh">{g.g}</div>
                          {g.items.map((i, index) => (
                            <div key={index} className="ps-item">
                              <span className="ps-x">✓</span>
                              {i.t}
                            </div>
                          ))}
                        </Fragment>
                      ))}
                    </div>
                    <div className="ps-col">
                      <div className="ps-colh">✕ Skip</div>
                      <div style={{ height: ".7em" }}></div>
                      {v.pr.skip.map((c, index) => (
                        <div key={index} className="ps-item">
                          <span className="ps-x">✕</span>
                          {c.t}
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="ps-small">
                    General examples. Your care team sets your limits. Ask them if you are not sure.
                  </p>
                  <div className="ps-foot">
                    <span>No name is printed on this card, for your privacy.</span>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        </>
      ) : null}
      {v.pr.open ? (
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
              aria-label="Printout preview"
              style={{ width: "816px", maxWidth: "100%", display: "flex", flexDirection: "column", gap: "12px" }}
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
                <span style={{ fontSize: "16px", fontWeight: "600" }}>
                  {"Printout preview · what "}
                  {v.pr.first}
                  {" gets on paper"}
                </span>
                <button
                  onClick={v.pr.close}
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
              <span style={{ fontSize: "15px", fontWeight: "600", color: "#fff" }}>{v.pr.page1Label}</span>
              <div
                className="ps"
                style={{
                  width: "100%",
                  aspectRatio: "8.5/11",
                  flex: "none",
                  background: "#fff",
                  padding: "58px",
                  borderRadius: "2px",
                  boxShadow: "0 10px 40px rgba(0,0,0,0.35)",
                  fontSize: "14.6px",
                  overflow: "hidden",
                }}
              >
                <div className="ps-head">
                  <div>
                    <img
                      src="/truematch-logo-light.png"
                      alt="TrueMatch Resource Navigator"
                      style={{ height: "2.3em", width: "auto", display: "block" }}
                    />
                    <div className="ps-title">Food pickup card</div>
                  </div>
                  <span style={{ fontSize: ".95em" }}>
                    {"Printed "}
                    {v.pr.printed}
                  </span>
                </div>
                <div className="ps-cut">
                  <div className="ps-qr">
                    {v.pr.qrPrint}
                    <span className="ps-code">{v.pr.code}</span>
                  </div>
                  <div className="ps-info">
                    <span className="ps-k">Where</span>
                    <span className="ps-v">{v.pr.place}</span>
                    <span className="ps-k">Address</span>
                    <span>{v.pr.addr}</span>
                    <span className="ps-k">Day</span>
                    <span className="ps-v">{v.pr.dayText}</span>
                    <span className="ps-k">Hours</span>
                    <span>{v.pr.hours}</span>
                    <span className="ps-show">{v.pr.line}</span>
                  </div>
                </div>
                {v.pr.hasBefore ? (
                  <>
                    <div className="ps-before">
                      <strong>Before you go:</strong> {v.pr.beforeText}
                    </div>
                  </>
                ) : null}
                {v.pr.shared ? (
                  <>
                    <div className="ps-ltitle">Your food list</div>
                    <div className="ps-cols">
                      <div className="ps-col">
                        <div className="ps-colh">✓ Choose</div>
                        {v.pr.groups.map((g, index) => (
                          <Fragment key={index}>
                            <div className="ps-gh">{g.g}</div>
                            {g.items.map((i, index) => (
                              <div key={index} className="ps-item">
                                <span className="ps-x">✓</span>
                                {i.t}
                              </div>
                            ))}
                          </Fragment>
                        ))}
                      </div>
                      <div className="ps-col">
                        <div className="ps-colh">✕ Skip</div>
                        <div style={{ height: ".7em" }}></div>
                        {v.pr.skip.map((c, index) => (
                          <div key={index} className="ps-item">
                            <span className="ps-x">✕</span>
                            {c.t}
                          </div>
                        ))}
                      </div>
                    </div>
                    <p className="ps-small">
                      General examples. Your care team sets your limits. Ask them if you are not sure.
                    </p>
                  </>
                ) : null}
                {v.pr.split ? (
                  <>
                    <p style={{ fontSize: "1.05em", margin: "1.1em 0 0" }}>
                      Your food list is on the next page. Keep it for yourself.
                    </p>
                  </>
                ) : null}
                <div className="ps-foot">
                  <span>No name is printed on this card, for your privacy.</span>
                </div>
              </div>
              {v.pr.split ? (
                <>
                  <span style={{ fontSize: "15px", fontWeight: "600", color: "#fff" }}>Page 2 · Keep for yourself</span>
                  <div
                    className="ps"
                    style={{
                      width: "100%",
                      aspectRatio: "8.5/11",
                      flex: "none",
                      background: "#fff",
                      padding: "58px",
                      borderRadius: "2px",
                      boxShadow: "0 10px 40px rgba(0,0,0,0.35)",
                      fontSize: "14.6px",
                      overflow: "hidden",
                    }}
                  >
                    <div className="ps-head">
                      <div>
                        <img
                          src="/truematch-logo-light.png"
                          alt="TrueMatch Resource Navigator"
                          style={{ height: "2.3em", width: "auto", display: "block" }}
                        />
                        <div className="ps-title">Your food list</div>
                      </div>
                      <span style={{ fontSize: ".95em" }}>
                        {"Printed "}
                        {v.pr.printed}
                      </span>
                    </div>
                    <div className="ps-cols">
                      <div className="ps-col">
                        <div className="ps-colh">✓ Choose</div>
                        {v.pr.groups.map((g, index) => (
                          <Fragment key={index}>
                            <div className="ps-gh">{g.g}</div>
                            {g.items.map((i, index) => (
                              <div key={index} className="ps-item">
                                <span className="ps-x">✓</span>
                                {i.t}
                              </div>
                            ))}
                          </Fragment>
                        ))}
                      </div>
                      <div className="ps-col">
                        <div className="ps-colh">✕ Skip</div>
                        <div style={{ height: ".7em" }}></div>
                        {v.pr.skip.map((c, index) => (
                          <div key={index} className="ps-item">
                            <span className="ps-x">✕</span>
                            {c.t}
                          </div>
                        ))}
                      </div>
                    </div>
                    <p className="ps-small">
                      General examples. Your care team sets your limits. Ask them if you are not sure.
                    </p>
                    <div className="ps-foot">
                      <span>No name is printed on this card, for your privacy.</span>
                    </div>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
