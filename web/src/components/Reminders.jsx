import { useState } from "react";
import { useData } from "../data.jsx";
import { inr } from "../lib.js";
import { canNotify, dueSoon, getLead, notifyDue, notifyOn, setLead, setNotify, when } from "../reminders.js";
import { useAuth } from "../auth.jsx";

export default function Reminders() {
  const { bills } = useData();
  const { user } = useAuth();
  const [lead, setLeadState] = useState(getLead);
  const [on, setOn] = useState(notifyOn);
  const [msg, setMsg] = useState("");
  const list = dueSoon(bills, lead);

  const changeLead = (e) => {
    const n = Number(e.target.value);
    setLead(n);
    setLeadState(n);
  };

  const toggle = async () => {
    setMsg("");
    if (on) { setNotify(false); setOn(false); return; }
    if ((await Notification.requestPermission()) !== "granted") {
      setMsg("Notifications are blocked. Allow them for this site in your browser settings.");
      return;
    }
    setNotify(true);
    setOn(true);
    notifyDue(bills, user.id);
  };

  return (
    <section className="card remind">
      <h3>🔔 Reminders</h3>
      {list.length ? (
        <ul>
          {list.map((b) => <li key={b.id}><b>{b.name}</b> {inr(b.amount)}, {when(b)}</li>)}
        </ul>
      ) : <p className="muted">Nothing due in this window.</p>}

      <label htmlFor="lead">Remind me</label>
      <select id="lead" value={lead} onChange={changeLead}>
        <option value={0}>On the due date</option>
        <option value={1}>1 day before</option>
        <option value={3}>3 days before</option>
        <option value={7}>7 days before</option>
      </select>

      {canNotify() && (
        <div className="actions">
          <button type="button" className={on ? "btn ghost" : "btn"} onClick={toggle}>
            {on ? "Turn off notifications" : "Turn on notifications"}
          </button>
        </div>
      )}
      <p className="muted small">Notifications appear while the app is open. For reminders when it is closed, tap “Add to calendar” on a bill.</p>
      {msg && <p className="msg" role="alert">{msg}</p>}
    </section>
  );
}
