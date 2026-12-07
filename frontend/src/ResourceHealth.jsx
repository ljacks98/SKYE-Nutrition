// Resource health: how reliable each food partner is, so unreliable ones stop getting referrals.
// Admins only; care managers never see these scores.
import { useEffect, useState } from "react";
import { api } from "./api.js";
import { guideStep, shortDate } from "./ui.jsx";

const LABEL = { recheck: "Needs recheck", watch: "Watch", active: "Active", new: "New" };
const ICON = { recheck: "⏸", watch: "↘", active: "✓", new: "＋" };
const Badge = ({ status }) => <span className={`badge badge-${status}`}><span aria-hidden="true">{ICON[status]}</span> {LABEL[status]}</span>;

export default function ResourceHealth({ onAlerts }) {
  const [d, setD] = useState(null);
  const [error, setError] = useState("");
  const [days, setDays] = useState("");
  const [saved, setSaved] = useState("");
  const take = (r) => { setD(r); setDays(String(r.responseDays)); onAlerts?.(r.alerts.length); };
  useEffect(() => { api("/resource-health").then(take).catch((e) => setError(e.message)); }, []);
  async function verify(id) {
    try { take(await api(`/resource-health/${id}/verify`, {})); guideStep(6); } catch (e) { setError(e.message); }
  }
  async function saveDays(e) {
    e.preventDefault(); setSaved(""); setError("");
    try { const r = await api("/settings", { responseDays: Number(days) }); setSaved(`Saved. Care managers are alerted after ${r.responseDays} days.`); } catch (err) { setError(err.message); }
  }
  if (error && !d) return <main className="page wide"><p className="error">{error}</p></main>;
  if (!d) return <main className="page wide"><p className="muted">Loading…</p></main>;
  return (
    <main className="page wide health">
      <div className="page-head">
        <h1>Resource health</h1>
        <p className="page-meta">Admin only · Care managers never see these scores</p>
      </div>
      <p className="legend">{Object.keys(LABEL).map((s) => <Badge key={s} status={s} />)}</p>
      {d.alerts.length > 0 && (
        <ul className="health-alerts">
          {d.alerts.map((a) => <li key={a.id} className={`alert-${a.status}`}><span className="alert-icon" aria-hidden="true">{ICON[a.status]}</span><span><strong>{a.name}</strong> {a.text}</span></li>)}
        </ul>
      )}
      {error && <p className="error">{error}</p>}
      <div className="table-wrap card">
        <table className="health-table">
          <thead><tr><th>Food resource</th><th>Score</th><th>Referrals, 60 d</th><th>Pickups, 60 d</th><th>Last confirmed pickup</th><th>Status</th><th><span className="sr-only">Action</span></th></tr></thead>
          <tbody>
            {d.rows.map((r) => (
              <tr key={r.id} className={r.status === "recheck" || r.status === "watch" ? "shaded" : ""}>
                <th scope="row"><strong>{r.name}</strong><span className="muted small">{r.type}</span></th>
                <td><span className="score">{Math.round(r.score * 100)}%</span><span className="score-bar" aria-hidden="true"><span style={{ width: `${Math.round(r.score * 100)}%` }} /></span></td>
                <td>{r.referrals}</td>
                <td>{r.pickups}</td>
                <td>{r.lastPickup ? `${shortDate(r.lastPickup)} · ${r.lastPickupDays === 0 ? "today" : `${r.lastPickupDays} days ago`}` : "—"}</td>
                <td><Badge status={r.status} />{r.note && <span className="status-note">{r.note}</span>}</td>
                <td>{r.verifiedAt ? <span className="verified">✓ Verified {shortDate(r.verifiedAt)}</span> : <button className="quiet small-btn" onClick={() => verify(r.id)}>Verified today</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="rules card">
        <h2>How scores work</h2>
        <ul>
          <li>Score = (pickups + 1) ÷ (referrals + 2) over the last 60 days, updated whenever an outcome changes.</li>
          <li>A referral counts as not picked up if the partner taps Couldn't fill or doesn't confirm within 7 days.</li>
          <li><strong>Paused (Needs recheck):</strong> score below 30% over 30 days with at least 5 referrals. Hidden from matches until an admin verifies it.</li>
          <li><strong>Watch:</strong> score below 50% over the last 20 days with at least 4 referrals. Stays in matches.</li>
        </ul>
        <form className="setting" onSubmit={saveDays}>
          <label>Days without a partner response before the care manager is alerted
            <input type="number" min="1" max="14" value={days} onChange={(e) => setDays(e.target.value)} />
          </label>
          <button className="quiet">Save</button>
          {saved && <span className="muted small" role="status">{saved}</span>}
        </form>
      </section>
    </main>
  );
}
