import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth.jsx";

// The emailed link signs the user in, then they choose a new password here.
export default function Reset() {
  const { user, ready, setPassword } = useAuth();
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(""); setBusy(true);
    const r = await setPassword(pw);
    setBusy(false);
    if (r.error) setMsg(r.error.message);
    else setDone(true);
  };

  return (
    <main className="narrow">
      <div className="card">
        <h2>New password</h2>
        {!ready ? <p className="muted">Loading…</p>
          : done ? <p>Password changed. <Link to="/">Open the app →</Link></p>
          : !user ? <p>This reset link is invalid or has expired. <Link to="/login">Request a new one</Link></p>
          : (
            <form onSubmit={submit}>
              <label htmlFor="np">New password (at least 6 characters)</label>
              <input id="np" type="password" autoComplete="new-password" required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} />
              <div className="actions"><button className="btn" disabled={busy}>Save password</button></div>
              <p className="msg" role="alert">{msg}</p>
            </form>
          )}
      </div>
    </main>
  );
}
