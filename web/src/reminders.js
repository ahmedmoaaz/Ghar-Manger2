import { days, fmt, inr, today } from "./lib.js";

// Reminder settings are per device, so they live in localStorage.
export const getLead = () => Number(localStorage.getItem("ghar:lead") ?? 3);
export const setLead = (n) => localStorage.setItem("ghar:lead", String(n));

export const canNotify = () => typeof window !== "undefined" && "Notification" in window;
export const notifyOn = () => canNotify() && Notification.permission === "granted" && localStorage.getItem("ghar:notify") === "1";
export const setNotify = (on) => localStorage.setItem("ghar:notify", on ? "1" : "0");

// Overdue bills plus those due within `lead` days, most urgent first.
export const dueSoon = (bills, lead) =>
  bills.filter((b) => days(b.due) <= lead).sort((a, b) => (a.due < b.due ? -1 : 1));

export function when(b) {
  const k = days(b.due);
  return k < 0 ? `${-k}d overdue` : k === 0 ? "due today" : k === 1 ? "due tomorrow" : `due ${fmt(b.due)}`;
}

// Shows at most one notification per user per day.
export function notifyDue(bills, userId) {
  if (!notifyOn()) return;
  const key = "ghar:notified:" + userId;
  if (localStorage.getItem(key) === today()) return;
  const list = dueSoon(bills, getLead());
  if (!list.length) return;
  const lines = list.slice(0, 4).map((b) => `${b.name} ${inr(b.amount)}, ${when(b)}`);
  if (list.length > 4) lines.push(`and ${list.length - 4} more`);
  try {
    new Notification(`${list.length} bill${list.length > 1 ? "s" : ""} to pay`, { body: lines.join("\n"), tag: "ghar-due" });
    localStorage.setItem(key, today());
  } catch {
    // Some mobile browsers block this; the in-app reminder card still shows.
  }
}

const esc = (s) => String(s).replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

// A calendar event, so the phone reminds even when the app is closed.
export function buildIcs(b, lead) {
  const start = b.due.replaceAll("-", "");
  const day = Number(b.due.slice(8));
  let rule = "";
  if (b.repeat) {
    // Days 29-31 fall back to the last day of shorter months.
    rule = day <= 28
      ? "RRULE:FREQ=MONTHLY"
      : `RRULE:FREQ=MONTHLY;BYMONTHDAY=${Array.from({ length: day - 27 }, (_, i) => 28 + i).join(",")};BYSETPOS=-1`;
  }
  // Alarm at 9 am, `lead` days before the due date.
  const trigger = lead > 0 ? `-P${lead - 1}DT15H` : "PT9H";
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ghar Manager//EN",
    "BEGIN:VEVENT",
    `UID:${b.id}@ghar-manager`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${start}`,
    rule,
    `SUMMARY:${esc(`Pay ${b.name} (${inr(b.amount)})`)}`,
    b.desc ? `DESCRIPTION:${esc(b.desc)}` : "",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(`${b.name} is due`)}`, `TRIGGER:${trigger}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].filter(Boolean).join("\r\n");
}

export function downloadIcs(b) {
  const url = URL.createObjectURL(new Blob([buildIcs(b, getLead())], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = (b.name.replace(/[^\w-]+/g, "-") || "bill") + ".ics";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
