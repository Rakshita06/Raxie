export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** Years offered in month/year dropdowns; always includes the selected year. */
export function yearOptions(selected) {
  const from = Math.min(2020, selected);
  const to = Math.max(2040, selected);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

export const pad2 = (n) => String(n).padStart(2, "0");
export const dateStr = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`;
export const monthKey = (y, m) => `${y}-${pad2(m)}`;
export const daysInMonth = (y, m) => new Date(y, m, 0).getDate();
export const firstWeekday = (y, m) => new Date(y, m - 1, 1).getDay();

export function today() {
  const d = new Date();
  return {
    y: d.getFullYear(),
    m: d.getMonth() + 1,
    d: d.getDate(),
    str: dateStr(d.getFullYear(), d.getMonth() + 1, d.getDate()),
  };
}

const parse = (s) => s.split("-").map(Number);

/** Monday of the week containing the given YYYY-MM-DD date. */
export function weekStart(s) {
  const [y, m, d] = parse(s);
  const dt = new Date(y, m - 1, d);
  const dow = dt.getDay();
  dt.setDate(dt.getDate() + (dow === 0 ? -6 : 1 - dow));
  return dateStr(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
}

export function addDays(s, n) {
  const [y, m, d] = parse(s);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + n);
  return dateStr(dt.getFullYear(), dt.getMonth() + 1, dt.getDate());
}

/** Calendar cells for a month grid (leading/trailing days flagged inMonth:false). */
export function buildMonthCells(y, m) {
  const lead = firstWeekday(y, m);
  const total = daysInMonth(y, m);
  const prevTotal = daysInMonth(m === 1 ? y - 1 : y, m === 1 ? 12 : m - 1);
  const cells = [];
  for (let i = 0; i < lead; i++) cells.push({ day: prevTotal - lead + 1 + i, inMonth: false });
  for (let d = 1; d <= total; d++) cells.push({ day: d, inMonth: true, dateStr: dateStr(y, m, d) });
  while (cells.length % 7 !== 0) cells.push({ day: cells.length - lead - total + 1, inMonth: false });
  return cells;
}

/** "2026-11-29" -> "Nov 29" style label used for rolled-over todos. */
export function shortLabel(s) {
  const [, m, d] = parse(s);
  return `${MONTHS[m - 1].slice(0, 3)} ${d}`;
}

export function longLabel(s) {
  const [y, m, d] = parse(s);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
