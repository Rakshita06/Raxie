import { MONTHS, yearOptions } from "../lib/dates";
import { NextIcon, PrevIcon } from "./icons";

export default function MonthNav({ month, year, onMonth, onYear, withArrows, onShift }) {
  return (
    <div className="month-nav">
      {withArrows && (
        <button className="btn-icon" aria-label="Previous month" onClick={() => onShift(-1)}><PrevIcon size={20} strokeWidth={2} aria-hidden="true" /></button>
      )}
      <select className="select" value={month} onChange={(e) => onMonth(Number(e.target.value))}>
        {MONTHS.map((m, i) => (
          <option key={m} value={i + 1}>{m}</option>
        ))}
      </select>
      <select className="select" value={year} onChange={(e) => onYear(Number(e.target.value))}>
        {yearOptions(year).map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>
      {withArrows && (
        <button className="btn-icon" aria-label="Next month" onClick={() => onShift(1)}><NextIcon size={20} strokeWidth={2} aria-hidden="true" /></button>
      )}
    </div>
  );
}
