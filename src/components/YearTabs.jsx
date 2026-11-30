import { useEffect, useState } from "react";
import { NextIcon, PrevIcon } from "./icons";

const MIN_YEAR = 1900;
const MAX_YEAR = 2200;

/** Year picker: prev / next step through years, the chips show a window around the selection, and any year can be typed. */
export default function YearTabs({ year, onChange }) {
  const [draft, setDraft] = useState(String(year));
  useEffect(() => setDraft(String(year)), [year]);

  function commit() {
    const n = Number(draft);
    if (Number.isInteger(n) && n >= MIN_YEAR && n <= MAX_YEAR) onChange(n);
    else setDraft(String(year));
  }

  return (
    <div className="year-tabs year-picker">
      <button onClick={() => onChange(year - 1)} aria-label="Previous year" className="year-arrow"><PrevIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
      {[-2, -1, 0, 1, 2].map((o) => (
        <button key={o} className={o === 0 ? "active" : ""} onClick={() => onChange(year + o)}>
          {year + o}
        </button>
      ))}
      <button onClick={() => onChange(year + 1)} aria-label="Next year" className="year-arrow"><NextIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
      <input
        className="input year-input"
        type="number"
        inputMode="numeric"
        aria-label="Go to year"
        placeholder="Year"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
      />
    </div>
  );
}
