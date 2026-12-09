import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { supabase as sb } from "./supabase.js";
import { useAuth } from "./auth.jsx";
import { nextMonth, today } from "./lib.js";

const Ctx = createContext(null);
export const useData = () => useContext(Ctx);

const toBill = (r) => ({ id: r.id, name: r.name, desc: r.description || "", amount: +r.amount, due: r.due_date, cat: r.category, repeat: r.repeat_monthly });
const toExp = (r) => ({ id: r.id, name: r.name, desc: r.description || "", amount: +r.amount, cat: r.category, date: r.paid_on, billId: r.bill_id, prevDue: r.prev_due, repeat: r.repeat_monthly });
const must = (r) => { if (r.error) throw r.error; return r.data; };

export function DataProvider({ children }) {
  const { user } = useAuth();
  const [hid, setHid] = useState(null);
  const [bills, setBills] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [budget, setBudgetState] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      const m = must(await sb.from("household_members").select("household_id").limit(1));
      if (!m.length) throw new Error("No home found for this account. Did you run schema.sql before signing up?");
      const id = m[0].household_id;
      const [h, b, e] = await Promise.all([
        sb.from("households").select("monthly_budget").eq("id", id).single(),
        sb.from("bills").select("*").order("due_date"),
        sb.from("expenses").select("*").order("paid_on", { ascending: false }),
      ]);
      setHid(id);
      setBudgetState(+must(h).monthly_budget || 0);
      setBills(must(b).map(toBill));
      setExpenses(must(e).map(toExp));
      setError("");
    } catch (err) {
      setError(err.message || String(err));
    }
    setLoading(false);
  }, []);

  useEffect(() => { if (user) { setLoading(true); refresh(); } }, [user?.id, refresh]);

  // Run a mutation, then reload everything so the screen always matches the database.
  const act = (fn) => async (...args) => {
    setError("");
    try { await fn(...args); await refresh(); } catch (err) { setError(err.message || String(err)); }
  };

  const addBill = act(async (f) => {
    must(await sb.from("bills").insert({
      household_id: hid, name: f.name, description: f.desc || null, amount: f.amount,
      due_date: f.due, category: f.cat, repeat_monthly: f.repeat,
    }));
  });
  const pay = act(async (b) => {
    must(await sb.from("expenses").insert({
      household_id: hid, bill_id: b.id, name: b.name, description: b.desc || null, amount: b.amount,
      category: b.cat, paid_on: today(), prev_due: b.due, repeat_monthly: b.repeat,
    }));
    if (b.repeat) must(await sb.from("bills").update({ due_date: nextMonth(b.due) }).eq("id", b.id));
    else must(await sb.from("bills").delete().eq("id", b.id));
  });
  const undo = act(async (x) => {
    must(await sb.from("expenses").delete().eq("id", x.id));
    if (!x.prevDue) return;
    if (bills.some((q) => q.id === x.billId)) {
      must(await sb.from("bills").update({ due_date: x.prevDue }).eq("id", x.billId));
    } else {
      must(await sb.from("bills").insert({
        household_id: hid, name: x.name, description: x.desc || null, amount: x.amount,
        due_date: x.prevDue, category: x.cat, repeat_monthly: !!x.repeat,
      }));
    }
  });
  const remove = act(async (id) => { must(await sb.from("bills").delete().eq("id", id)); });
  const setBudget = act(async (v) => { must(await sb.from("households").update({ monthly_budget: v }).eq("id", hid)); });

  return (
    <Ctx.Provider value={{ bills, expenses, budget, loading, error, addBill, pay, undo, remove, setBudget }}>
      {children}
    </Ctx.Provider>
  );
}
