import { MONTHS, yearOptions } from "../lib/dates";

export default function MonthNav({ month, year, onMonth, onYear, withArrows, onShift }) {
  return (
    <div className="month-nav">
      {withArrows && (
        <button className="btn-icon" onClick={() => onShift(-1)}>◀</button>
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
        <button className="btn-icon" onClick={() => onShift(1)}>▶</button>
      )}
    </div>
  );
}
