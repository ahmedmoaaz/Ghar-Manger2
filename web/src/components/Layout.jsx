import { useEffect, useState } from "react";
import { notifyDue } from "../reminders.js";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { useData } from "../data.jsx";
import Hero from "./Hero.jsx";
import BillForm from "./BillForm.jsx";
import BudgetForm from "./BudgetForm.jsx";
import DeleteAccount from "./DeleteAccount.jsx";

export default function Layout() {
  const { user, logout } = useAuth();
  const { bills, error, loading } = useData();
  const [addOpen, setAddOpen] = useState(false);
  const [budOpen, setBudOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);

  // Check on load, then hourly, so a tab left open still reminds the next day.
  useEffect(() => {
    if (loading) return;
    notifyDue(bills, user.id);
    const t = setInterval(() => notifyDue(bills, user.id), 60 * 60 * 1000);
    return () => clearInterval(t);
  }, [bills, loading, user.id]);

  return (
    <main>
      <header className="brand">
        <span className="logo">🏠</span>
        <div>
          <h1>Ghar Manager</h1>
          <p className="sub">Every bill, on time. Every rupee, counted.</p>
        </div>
      </header>

      <Hero onBudget={() => setBudOpen(true)} />

      <nav>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/bills">Bills</NavLink>
        <NavLink to="/history">History</NavLink>
        <NavLink to="/assistant">✨ AI</NavLink>
      </nav>

      {error && <p className="msg" role="alert">{error}</p>}
      {loading ? <p className="muted center">Loading…</p> : <Outlet context={{ openAdd: () => setAddOpen(true) }} />}

      <div className="foot">
        <span className="meta">{user.email}</span>
        <button className="btn ghost" onClick={logout}>Log out</button>
        <button className="btn ghost" onClick={() => setDelOpen(true)}>Delete account</button>
      </div>
      {delOpen && <DeleteAccount onClose={() => setDelOpen(false)} />}

      <button className="btn fab" onClick={() => setAddOpen(true)}>+ Add bill</button>
      {addOpen && <BillForm onClose={() => setAddOpen(false)} />}
      {budOpen && <BudgetForm onClose={() => setBudOpen(false)} />}
    </main>
  );
}
