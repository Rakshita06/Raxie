import { WEEKDAYS, buildMonthCells, today } from "../lib/dates";

export default function CalendarGrid({ year, month, clickable, small, hasEntry, onPick }) {
  const cells = buildMonthCells(year, month);
  const todayStr = today().str;

  return (
    <div className="cal-grid">
      {WEEKDAYS.map((w) => (
        <div key={w} className="cal-wd">{w}</div>
      ))}
      {cells.map((c, i) => {
        if (!c.inMonth) {
          return (
            <div key={i} className="cal-cell out">{c.day > 0 ? c.day : ""}</div>
          );
        }
        const dot = !small && hasEntry && hasEntry(c.dateStr);
        const cls = ["cal-cell"];
        if (c.dateStr === todayStr) cls.push("today");
        if (clickable) cls.push("clickable");
        return (
          <button key={i} className={cls.join(" ")} onClick={clickable ? () => onPick(c.dateStr) : undefined}>
            {c.day}
            {dot && <span className="cal-dot" />}
          </button>
        );
      })}
    </div>
  );
}
