import { useState } from "react";
import Modal from "./Modal.jsx";
import { useAuth } from "../auth.jsx";

export default function DeleteAccount({ onClose }) {
  const { deleteAccount } = useAuth();
  const [word, setWord] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (word !== "DELETE") return;
    setBusy(true);
    const { error } = await deleteAccount();
    if (error) { setMsg(error.message); setBusy(false); }
  };

  return (
    <Modal title="Delete account" onClose={() => !busy && onClose()}>
      <form onSubmit={submit}>
        <p>This permanently deletes your account, bills and payment history. It cannot be undone.</p>
        <label htmlFor="del">Type DELETE to confirm</label>
        <input id="del" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" />
        <p className="msg" role="alert">{msg}</p>
        <div className="actions">
          <button type="button" className="btn ghost" disabled={busy} onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy || word !== "DELETE"}>Delete forever</button>
        </div>
      </form>
    </Modal>
  );
}
