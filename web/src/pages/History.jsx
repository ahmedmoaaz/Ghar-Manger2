import { useState } from "react";
import { useData } from "../data.jsx";
import { fmt, icon, inr, today } from "../lib.js";

export default function History() {
  const { bills, expenses, budget, undo } = useData();
  const [month, setMonth] = useState(today().slice(0, 7));

  const list = expenses.filter((e) => e.date.slice(0, 7) === month);
  const cat = {};
  let tot = 0;
  list.forEach((e) => { tot += e.amount; cat[e.cat] = (cat[e.cat] || 0) + e.amount; });
  let pend = 0, pn = 0;
  bills.forEach((b) => {
    if (b.due.slice(0, 7) === month || (month === today().slice(0, 7) && b.due < today())) { pend += b.amount; pn++; }
  });

  return (
    <>
      <label htmlFor="mo" style={{ marginTop: 0 }}>Month</label>
      <input id="mo" type="month" value={month} onChange={(e) => setMonth(e.target.value || month)} style={{ marginBottom: 14 }} />

      <div className="item block">
        <div className="row2"><span>Paid</span><span>{inr(tot)}</span></div>
        <div className="row2 gap"><span>Still to pay ({pn} bills)</span><span>{inr(pend)}</span></div>
        <div className="row2 gap top"><span>Month total</span><span>{inr(tot + pend)}</span></div>
        {budget > 0 && <div className="row2 gap"><span>Budget left</span><span>{inr(budget - tot - pend)}</span></div>}
      </div>

      {!list.length ? (
        <div className="empty">Nothing paid yet this month.<br />Tap <b>Paid</b> on a bill and it shows up here.</div>
      ) : (
        <>
          {Object.keys(cat).sort((a, b) => cat[b] - cat[a]).map((c) => (
            <div key={c}>
              <div className="row2"><span>{icon(c)} {c}</span><span>{inr(cat[c])}</span></div>
              <div className="bar"><i style={{ width: Math.round((cat[c] / tot) * 100) + "%" }} /></div>
            </div>
          ))}
          <h3 className="h">Payments</h3>
          {list.map((e) => (
            <div className="item" key={e.id}>
              <div className="ic" aria-hidden="true">{icon(e.cat)}</div>
              <div className="main">
                <div className="name">{e.name}</div>
                {e.desc && <div className="desc">{e.desc}</div>}
                <div className="meta">{fmt(e.date)} · {e.cat}</div>
              </div>
              <div className="amt">{inr(e.amount)}</div>
              <button className="btn ghost" aria-label={`Undo payment of ${e.name}`} onClick={() => undo(e)}>Undo</button>
            </div>
          ))}
        </>
      )}
    </>
  );
}
