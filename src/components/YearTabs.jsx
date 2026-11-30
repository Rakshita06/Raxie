import { YEARS } from "../lib/dates";

export default function YearTabs({ year, onChange }) {
  return (
    <div className="year-tabs">
      {YEARS.map((y) => (
        <button key={y} className={year === y ? "active" : ""} onClick={() => onChange(y)}>{y}</button>
      ))}
    </div>
  );
}
