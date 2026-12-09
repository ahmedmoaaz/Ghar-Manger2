import { Link, useOutletContext } from "react-router-dom";
import { useData } from "../data.jsx";
import BillRow from "../components/BillRow.jsx";
import Reminders from "../components/Reminders.jsx";

export default function Dashboard() {
  const { bills } = useData();
  const { openAdd } = useOutletContext();
  const next = bills.slice().sort((a, b) => (a.due < b.due ? -1 : 1)).slice(0, 5);

  return (
    <>
      {bills.length > 0 && <Reminders />}
      <h3 className="h">Coming up</h3>
      {next.length ? next.map((b) => <BillRow key={b.id} b={b} />) : (
        <div className="empty">No bills yet.<br /><button className="btn" onClick={openAdd}>+ Add your first bill</button></div>
      )}
      {bills.length > 5 && <p className="center"><Link to="/bills">See all {bills.length} bills →</Link></p>}
      <Link to="/assistant" className="card tip">
        <b>✨ Ask the AI</b>
        <span>Get suggestions on what to pay first and where to save.</span>
      </Link>
    </>
  );
}
