import CalendarGrid from "../components/CalendarGrid";
import MonthNav from "../components/MonthNav";
import PageHeader from "../components/PageHeader";
import { MONTHS } from "../lib/dates";

export default function MonthGlance({ month, year, onMonth, onYear, onShift, journalData, onPickDate }) {
  return (
    <>
      <PageHeader title={`🗓️ ${MONTHS[month - 1]} at a Glance`}>Tap a date to see that day.</PageHeader>
      <div className="card">
        <MonthNav month={month} year={year} onMonth={onMonth} onYear={onYear} withArrows onShift={onShift} />
        <CalendarGrid year={year} month={month} clickable hasEntry={(d) => !!journalData[d]} onPick={onPickDate} />
      </div>
    </>
  );
}
