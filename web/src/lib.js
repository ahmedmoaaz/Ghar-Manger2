export const pad = (n) => (n < 10 ? "0" : "") + n;
export const ymd = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const today = () => ymd(new Date());

export function days(s) {
  const [y, m, d] = s.split("-").map(Number);
  const [ty, tm, td] = today().split("-").map(Number);
  return Math.round((new Date(y, m - 1, d) - new Date(ty, tm - 1, td)) / 864e5);
}
export function nextMonth(s) {
  const [y, m, d] = s.split("-").map(Number);
  const last = new Date(y, m + 1, 0).getDate();
  return ymd(new Date(y, m, Math.min(d, last)));
}
export const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
export function fmt(s) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

export const CATS = ["Utilities", "Rent & EMI", "Internet & phone", "Education", "Insurance", "Household help", "Other"];
export const ICON = {
  Utilities: "⚡", "Rent & EMI": "🏠", "Internet & phone": "📶", Education: "🎓",
  Insurance: "🛡️", "Household help": "🧹", Other: "📌",
};
export const icon = (c) => ICON[c] || "📌";

// Numbers for the header card: what's due soon, and what's left of the budget.
export function stats(bills, expenses, budget) {
  const cm = today().slice(0, 7);
  let due = 0, n = 0, over = 0, oa = 0, paid = 0, pend = 0;
  expenses.forEach((e) => { if (e.date.slice(0, 7) === cm) paid += e.amount; });
  bills.forEach((b) => {
    const k = days(b.due);
    if (k < 0) { over++; oa += b.amount; due += b.amount; pend += b.amount; }
    else {
      if (k <= 7) { due += b.amount; n++; }
      if (b.due.slice(0, 7) === cm) pend += b.amount;
    }
  });
  const used = paid + pend;
  return { due, n, over, oa, paid, pend, used, left: budget - used };
}
