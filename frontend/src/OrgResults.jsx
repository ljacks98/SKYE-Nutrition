// Organization results: for a plan or clinic director. Totals only, never names. Hospital and emergency figures
// are illustrative until the data source is agreed.
import { useEffect, useState } from "react";
import { api } from "./api.js";
import { Collapsible, guideStep, PICKUP_EASE_LABEL, COOKING_LABEL, HELPFUL_LABEL } from "./ui.jsx";

const money = (n) => `$${Math.round(n).toLocaleString("en-US")}`;
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : "—");

export default function OrgResults() {
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  const [cost, setCost] = useState("15000");
  useEffect(() => { api("/results").then((r) => { setD(r); setCost(String(r.costPerStay)); }).catch((e) => setError(e.message)); }, []);
  if (error) return <main className="page wide"><p className="error">{error}</p></main>;
  if (!d) return <main className="page wide"><p className="muted">Loading results…</p></main>;
  const avoided = (d.hospital.prior - d.hospital.enrolled) - (d.hospital.prior - d.hospital.notEnrolled);
  const costNum = Number(String(cost).replace(/[^\d.]/g, "")) || 0;
  const fb = d.feedback;
  const share = (list, ...keys) => { const answered = list.reduce((n, x) => n + x.count, 0); return pct(keys.reduce((n, k) => n + (list.find((x) => x.key === k)?.count ?? 0), 0), answered); };
  const tiles = [
    [d.enrolled, "Patients enrolled", "Getting help with groceries"],
    [pct(d.confirmed, d.referrals), "Pickups confirmed by food partners", `${d.confirmed} of ${d.referrals} referrals · median ${d.medianDays} days from request to pickup`],
    [`${d.labsInRange} of ${d.labsChecked}`, "Patients with labs back in range", "All three labs in range at 4 weeks"],
    [d.hospital.enrolled, "Hospital stays, last 12 weeks", `Compared with ${d.hospital.prior} for the same patients before (12-week average)`],
    [d.er.enrolled, "Emergency visits, last 12 weeks", `Compared with ${d.er.prior} for the same patients before (12-week average)`],
  ];
  return (
    <main className="page wide results">
      <div className="page-head">
        <h1>Organization results</h1>
        <p className="page-meta">For a plan or clinic director · All numbers are illustrative</p>
      </div>
      <div className="tiles">
        {tiles.map(([n, label, line]) => (
          <div key={label} className="tile card">
            <strong className="tile-number">{n}</strong>
            <span className="tile-label">{label}</span>
            <span className="tile-line">{line}</span>
            <span className="illustrative">Illustrative</span>
          </div>
        ))}
      </div>

      <section className="savings">
        <div>
          <h2>Estimated savings <span className="illustrative boxed">Illustrative</span></h2>
          <label className="cost-field">Cost per hospital stay
            <span className="dollar-input"><span aria-hidden="true">$</span><input inputMode="numeric" value={cost} onChange={(e) => { setCost(e.target.value); guideStep(5); }} aria-label="Cost per hospital stay in dollars" /></span>
          </label>
          <p className="muted">Example, enter your own</p>
        </div>
        <div>
          <p className="formula-label">Stays avoided × cost per stay = dollars saved</p>
          <p className="formula">{avoided} × {money(costNum)} = {money(avoided * costNum)}</p>
          <p className="saved">{money(avoided * costNum)} saved</p>
          <p className="muted">All illustrative. Fewer stays are associated with the program, compared with similar patients. This does not prove the program caused it.</p>
        </div>
      </section>

      <Collapsible title="More" className="card-like">
        <p className="muted small">Enrolled patients compared with similar patients not yet enrolled. Prior period = the 12 weeks before enrolling, shown as a 12-week average. Illustrative.</p>
        <div className="table-wrap">
          <table>
            <thead><tr><th></th><th>Prior (12-wk avg)</th><th>Enrolled, last 12 wk</th><th>Not enrolled, last 12 wk</th></tr></thead>
            <tbody>
              {[["Hospital stays", d.hospital], ["Emergency visits", d.er], ["Missed treatments", d.missed]].map(([label, row]) => (
                <tr key={label}><th scope="row">{label}</th><td>{row.prior}</td><td>{row.enrolled}</td><td>{row.notEnrolled}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="formula small">How stays avoided is counted: (enrolled prior − enrolled now) − (not enrolled prior − not enrolled now) = ({d.hospital.prior} − {d.hospital.enrolled}) − ({d.hospital.prior} − {d.hospital.notEnrolled}) = {avoided}</p>
      </Collapsible>

      <section className="said card">
        <h2>What patients said</h2>
        {fb.responses ? (
          <>
            <p className="muted">{fb.responses} {fb.responses === 1 ? "patient" : "patients"} answered the short survey after pickup. Counts only.</p>
            <ul className="findings">
              <li><strong>{share(fb.pickupEase, "easy", "manageable")}</strong> said getting their food was easy or manageable.</li>
              <li><strong>{share(fb.cooking, "easy", "none")}</strong> said the food was easy to make or didn't need cooking; <strong>{share(fb.cooking, "some", "hard")}</strong> found some or all of it hard.</li>
              <li><strong>{share(fb.helpful, "alot", "some")}</strong> said the food helped them eat for their health.</li>
              <li><strong>{share(fb.needsRideNext, "yes")}</strong> said they'll need a ride next time.</li>
            </ul>
            <div className="survey-tables">
              {[["Getting the food", fb.pickupEase, PICKUP_EASE_LABEL], ["Cooking it", fb.cooking, COOKING_LABEL], ["Helped their diet", fb.helpful, HELPFUL_LABEL]].map(([title, list, labels]) => (
                <table key={title}>
                  <thead><tr><th>{title}</th><th>Patients</th></tr></thead>
                  <tbody>{list.map((x) => <tr key={x.key}><td>{labels[x.key]}</td><td>{x.count}</td></tr>)}</tbody>
                </table>
              ))}
            </div>
          </>
        ) : <p className="muted">No survey answers yet. Patients answer a few quick questions after pickup on the Tell us tab.</p>}
      </section>
    </main>
  );
}
