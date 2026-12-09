import { useState } from "react";
import { useData } from "../data.jsx";
import { days, fmt, icon, inr, today } from "../lib.js";
import Modal from "./Modal.jsx";
import { downloadIcs } from "../reminders.js";

export default function BillRow({ b }) {
  const { pay, remove, expenses } = useData();
  const [armed, setArmed] = useState(false);
  const [asking, setAsking] = useState(false);
  const [saving, setSaving] = useState(false);
  const k = days(b.due);
  const tag =
    k < 0 ? <span className="tag t-over">{-k}d overdue</span>
    : k === 0 ? <span className="tag t-soon">Due today</span>
    : k <= 7 ? <span className="tag t-soon">In {k}d</span>
    : <span className="tag t-ok">In {k}d</span>;

  // A monthly bill stays in the list after payment, so warn before counting it twice.
  const paidAlready = expenses.find((e) => e.billId === b.id && e.date.slice(0, 7) === today().slice(0, 7));

  const confirmPaid = async () => {
    setSaving(true); // blocks a second click while the first is still saving
    await pay(b);
    setSaving(false);
    setAsking(false);
  };

  return (
    <>
      <div className="item" style={k < 0 ? { borderLeft: "5px solid var(--red)" } : undefined}>
        <div className="ic" aria-hidden="true">{icon(b.cat)}</div>
        <div className="main">
          <div className="name">{b.name}</div>
          {b.desc && <div className="desc">{b.desc}</div>}
          <div className="meta">{tag}{fmt(b.due)} · {b.cat}{b.repeat ? " · monthly" : ""}</div>
          <button type="button" className="link" onClick={() => downloadIcs(b)}>🔔 Add to calendar</button>
        </div>
        <div className="amt">{inr(b.amount)}</div>
        <div>
          <button className="btn" onClick={() => setAsking(true)}>Paid</button>
          <button className="btn ghost" aria-label={`Delete ${b.name}`}
            onClick={() => (armed ? remove(b.id) : setArmed(true))}
            onBlur={() => setArmed(false)}>{armed ? "Sure?" : "✕"}</button>
        </div>
      </div>

      {asking && (
        <Modal title="Are you sure?" onClose={() => !saving && setAsking(false)}>
          <p>Mark <b>{b.name}</b> ({inr(b.amount)}, due {fmt(b.due)}) as paid?</p>
          {paidAlready && (
            <p className="msg">You already paid this bill on {fmt(paidAlready.date)}. This will add another {inr(b.amount)} to this month.</p>
          )}
          <div className="actions">
            <button type="button" className="btn ghost" disabled={saving} onClick={() => setAsking(false)}>Cancel</button>
            <button type="button" className="btn" disabled={saving} onClick={confirmPaid}>{saving ? "Saving…" : "Yes, paid"}</button>
          </div>
        </Modal>
      )}
    </>
  );
}
