import { useState } from "react";
import Modal from "./Modal.jsx";
import { useData } from "../data.jsx";

export default function BudgetForm({ onClose }) {
  const { budget, setBudget } = useData();
  const [v, setV] = useState(budget || "");

  const submit = (e) => {
    e.preventDefault();
    setBudget(Math.max(0, +v || 0));
    onClose();
  };

  return (
    <Modal title="Monthly budget" onClose={onClose}>
      <form onSubmit={submit}>
        <label htmlFor="bud">How much can you spend on bills each month? (₹)</label>
        <input id="bud" type="number" min="0" step="1" inputMode="numeric" required value={v} onChange={(e) => setV(e.target.value)} autoFocus />
        <div className="actions">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn">Save</button>
        </div>
      </form>
    </Modal>
  );
}
