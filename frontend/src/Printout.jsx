// Paper copy for patients without a phone. Opens as an on-screen preview and prints on US Letter.
// The page shown at pickup never has the patient's name. The food list goes on the same page only if the patient
// shares it with the food partner; otherwise it's a second page to keep.
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function Printout({ p, onClose }) {
  const r = p.referral;
  const [qr, setQr] = useState("");
  useEffect(() => { QRCode.toDataURL(`truematch:${r.code}`, { margin: 1, width: 400, color: { dark: "#011A3C", light: "#ffffff" } }).then(setQr); }, [r.code]);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.classList.add("printing");
    return () => { window.removeEventListener("keydown", onKey); document.body.classList.remove("printing"); };
  }, []);
  const delivery = r.mode === "delivery";
  const where = delivery ? `${r.partnerName} brings it to your home` : `${r.partnerName}, ${r.address}`;
  const lists = (
    <section className="print-lists">
      <h2>What to pick</h2>
      <div className="print-cols">
        <div><h3>✓ Choose</h3><ul>{p.lists.choose.map((x) => <li key={x}>{x}</li>)}</ul></div>
        <div><h3>✕ Skip</h3><ul>{p.lists.skip.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </div>
      <p className="print-note">General examples. Your care team sets your limits. Questions? Ask your care team.</p>
    </section>
  );
  return (
    <div className="print-overlay" role="dialog" aria-modal="true" aria-label="Printout preview">
      <div className="print-bar">
        <strong>Printout preview</strong>
        <span className="muted small">{p.shareList ? "One page" : "Two pages"} · US Letter</span>
        <button onClick={() => window.print()}>Print</button>
        <button className="quiet" onClick={onClose} autoFocus>Close</button>
      </div>
      <div className="print-pages">
        <p className="page-label">{p.shareList ? "One page · Show at pickup" : "Page 1 · Show at pickup"}</p>
        <article className="print-page">
          <p className="print-brand"><img src="/truematch-logo.png" alt="TrueMatch Resource Navigator" width="180" height="40" /></p>
          <p className="print-code">{r.code}</p>
          <dl className="print-facts">
            <div><dt>Where</dt><dd>{where}</dd></div>
            <div><dt>Day and hours</dt><dd>{r.day}, {r.hours}</dd></div>
          </dl>
          {qr && <img className="print-qr" src={qr} alt={`QR code for ${r.code}`} />}
          <p className="print-show">Show this code at {delivery ? "delivery" : "pickup"}.</p>
          {p.shareList && lists}
        </article>
        {!p.shareList && (
          <>
            <p className="page-label">Page 2 · Keep for yourself</p>
            <article className="print-page">{lists}</article>
          </>
        )}
      </div>
    </div>
  );
}
