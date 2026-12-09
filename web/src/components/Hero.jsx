import { useData } from "../data.jsx";
import { inr, stats } from "../lib.js";

function Ring({ pct, over }) {
  const R = 34, C = 2 * Math.PI * R, off = C * (1 - Math.min(1, pct));
  return (
    <svg viewBox="0 0 84 84" aria-hidden="true">
      <circle cx="42" cy="42" r={R} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="9" />
      <circle cx="42" cy="42" r={R} fill="none" stroke={over ? "#ffb4ab" : "#fff"} strokeWidth="9" strokeLinecap="round"
        strokeDasharray={C.toFixed(1)} strokeDashoffset={off.toFixed(1)} transform="rotate(-90 42 42)" />
      <text className="t" x="42" y="48" textAnchor="middle">{Math.round(pct * 100)}%</text>
    </svg>
  );
}

export default function Hero({ onBudget }) {
  const { bills, expenses, budget } = useData();
  const s = stats(bills, expenses, budget);
  return (
    <section className="hero" aria-live="polite">
      <div className="hero-top">
        <div>
          <div className="lbl">To pay now: overdue + due in 7 days</div>
          <div className="big">{inr(s.due)}</div>
        </div>
        {budget > 0 && <div className="ring"><Ring pct={s.used / budget} over={s.left < 0} /></div>}
      </div>
      <div className="row">
        <div><b>{s.n}</b><br />bills coming</div>
        <div><b>{s.over} ({inr(s.oa)})</b><br />overdue</div>
        <div><b>{inr(s.paid)}</b><br />paid this month</div>
      </div>
      <div className="budget">
        <span>
          {budget > 0
            ? s.left >= 0 ? `${inr(s.left)} left of ${inr(budget)} budget` : `${inr(-s.left)} over your ${inr(budget)} budget`
            : "No monthly budget set"}
        </span>
        <button className="btn ghost light" onClick={onBudget}>{budget > 0 ? "Edit budget" : "Set budget"}</button>
      </div>
    </section>
  );
}
