import { useState } from "react";
import Modal from "./Modal.jsx";
import { useData } from "../data.jsx";
import { CATS, today } from "../lib.js";

export default function BillForm({ onClose }) {
  const { addBill } = useData();
  const [f, setF] = useState({ name: "", desc: "", amount: "", due: today(), cat: CATS[0], repeat: true });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = (e) => {
    e.preventDefault();
    addBill({ ...f, name: f.name.trim(), desc: f.desc.trim(), amount: +f.amount });
    onClose();
  };

  return (
    <Modal title="Add a bill" onClose={onClose}>
      <form onSubmit={submit}>
        <label htmlFor="n">Bill name</label>
        <input id="n" required maxLength={40} value={f.name} onChange={set("name")} placeholder="Electricity, WiFi, school fees" autoFocus />
        <label htmlFor="ds">Description (optional)</label>
        <input id="ds" maxLength={120} value={f.desc} onChange={set("desc")} placeholder="What is it for? e.g. March bill, flat 2B" />
        <label htmlFor="a">Amount (₹)</label>
        <input id="a" type="number" min="1" step="1" inputMode="numeric" required value={f.amount} onChange={set("amount")} />
        <label htmlFor="d">Due date</label>
        <input id="d" type="date" required value={f.due} onChange={set("due")} />
        <label htmlFor="c">Category</label>
        <select id="c" value={f.cat} onChange={set("cat")}>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        <div className="chk"><input id="r" type="checkbox" checked={f.repeat} onChange={set("repeat")} /><label htmlFor="r" style={{ margin: 0 }}>Repeats every month</label></div>
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn">Save bill</button>
        </div>
      </form>
    </Modal>
  );
}
