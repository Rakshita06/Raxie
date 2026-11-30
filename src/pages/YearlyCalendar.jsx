import CalendarGrid from "../components/CalendarGrid";
import PageHeader from "../components/PageHeader";
import YearTabs from "../components/YearTabs";
import { MONTHS } from "../lib/dates";
import { YearCalendarIcon } from "../components/icons";

export default function YearlyCalendar({ calYear, onYear, onPickDate }) {
  return (
    <>
      <PageHeader icon={YearCalendarIcon} title="Yearly Calendar">Your long-term view — tap any date to jump to that day.</PageHeader>
      <YearTabs year={calYear} onChange={onYear} />
      <div className="year-grid">
        {MONTHS.map((name, i) => (
          <div key={name} className="mini-month">
            <h3>{name}</h3>
            <CalendarGrid year={calYear} month={i + 1} clickable small onPick={onPickDate} />
          </div>
        ))}
      </div>
    </>
  );
}
