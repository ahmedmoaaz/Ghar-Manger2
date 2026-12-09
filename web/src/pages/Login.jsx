import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import Captcha, { CAPTCHA_KEY } from "../components/Captcha.jsx";

export default function Login() {
  const { user, ready, login, signup, sendReset } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [token, setToken] = useState("");
  const [attempt, setAttempt] = useState(0); // a CAPTCHA token works once, so redraw after each try

  if (ready && user) return <Navigate to="/" replace />;

  const run = async (fn) => {
    if (CAPTCHA_KEY && !token) { setMsg("Please complete the CAPTCHA first."); return; }
    setMsg(""); setBusy(true);
    await fn();
    setBusy(false); setToken(""); setAttempt((n) => n + 1);
  };

  const go = (kind) => (e) => {
    e.preventDefault();
    if (!e.currentTarget.closest("form").reportValidity()) return;
    run(async () => {
      const r = await (kind === "signup" ? signup : login)(email.trim(), password, token || undefined);
      if (r.error) setMsg(r.error.message);
      else if (kind === "signup" && !r.data.session) setMsg("Account created. Check your email to confirm, then log in.");
    });
  };

  const forgot = () => {
    if (!email.trim()) { setMsg("Type your email above, then tap Forgot password."); return; }
    run(async () => {
      const r = await sendReset(email.trim(), token || undefined);
      setMsg(r.error ? r.error.message : "If that email has an account, a reset link is on its way.");
    });
  };

  return (
    <main className="narrow">
      <header className="brand">
        <span className="logo">🏠</span>
        <div>
          <h1>Ghar Manager</h1>
          <p className="sub">Every bill, on time. Every rupee, counted.</p>
        </div>
      </header>
      <form className="card" onSubmit={go("login")}>
        <h2>Welcome</h2>
        <label htmlFor="em">Email</label>
        <input id="em" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="pw">Password (at least 6 characters)</label>
        <input id="pw" type="password" autoComplete="current-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        <Captcha key={attempt} onToken={setToken} />
        <div className="actions">
          <button type="button" className="btn ghost" disabled={busy} onClick={go("signup")}>Create account</button>
          <button className="btn" disabled={busy}>Log in</button>
        </div>
        <button type="button" className="btn ghost" disabled={busy} onClick={forgot}>Forgot password?</button>
        <p className="msg" role="alert">{msg}</p>
      </form>
    </main>
  );
}
