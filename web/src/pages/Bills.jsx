import { useOutletContext } from "react-router-dom";
import { useData } from "../data.jsx";
import BillRow from "../components/BillRow.jsx";

export default function Bills() {
  const { bills } = useData();
  const { openAdd } = useOutletContext();
  const sorted = bills.slice().sort((a, b) => (a.due < b.due ? -1 : 1));

  return (
    <>
      <h3 className="h">All bills</h3>
      {sorted.length ? sorted.map((b) => <BillRow key={b.id} b={b} />) : (
        <div className="empty">No bills yet.<br />Tap <b>+ Add bill</b> to add your first one.<br /><br />
          <button className="btn" onClick={openAdd}>+ Add bill</button></div>
      )}
    </>
  );
}
