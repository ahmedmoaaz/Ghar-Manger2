import { useEffect, useRef, useState } from "react";
import { supabase as sb } from "../supabase.js";

const CHIPS = ["What should I pay first?", "Where can I save money?", "Summarise my month"];
const HELLO = "Hi! I can look at your bills and spending and suggest what to pay first, where to save, or how your month is going. Pick a question below or type your own.";

export default function Assistant() {
  const [chat, setChat] = useState([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const end = useRef(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [chat, busy]);

  async function ask(text) {
    text = text.trim();
    if (!text || busy) return;
    const next = [...chat, { role: "user", content: text }];
    setChat(next); setQ(""); setBusy(true);
    try {
      const msgs = next.filter((m) => m.role === "user" || m.role === "assistant").slice(-10);
      const r = await sb.functions.invoke("ai-advisor", { body: { messages: msgs } });
      if (r.error) {
        let m = r.error.message || "The AI is unavailable.";
        try { const j = await r.error.context.json(); if (j?.error) m = j.error; } catch { /* keep default */ }
        throw new Error(m);
      }
      setChat([...next, { role: "assistant", content: r.data.reply }]);
    } catch (e) {
      setChat([...next, { role: "err", content: e.message || String(e) }]);
    }
    setBusy(false);
  }

  return (
    <>
      <div className="chat" aria-live="polite">
        <div className="bub assistant">{HELLO}</div>
        {chat.map((m, i) => <div key={i} className={"bub " + m.role}>{m.content}</div>)}
        {busy && <div className="bub assistant">Thinking…</div>}
        <div ref={end} />
      </div>
      <div className="chips">
        {CHIPS.map((c) => <button key={c} type="button" className="chip" disabled={busy} onClick={() => ask(c)}>{c}</button>)}
      </div>
      <form className="askbar" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={300} placeholder="Ask about your bills…" aria-label="Ask the AI about your bills" autoComplete="off" />
        <button className="btn" disabled={busy}>Ask</button>
      </form>
    </>
  );
}
