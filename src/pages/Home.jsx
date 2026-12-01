import { MONTHS, today } from "../lib/dates";
import { ABS_GOAL, GYM_GOAL, RUN_GOAL_KM } from "../lib/gym";
import { GymIcon, HabitIcon, JournalIcon, MoneyIcon, MonthlyReflectionIcon, NextIcon, PrevIcon, WeeklyIcon } from "../components/icons";

export default function Home({
  username, gymTotal, absTotal, runKm, selectedDate,
  onShiftDate, onSetDate, onToday, onNavigate, onOpenJournal, onOpenWeekly,
}) {
  const now = today();
  const isToday = selectedDate === now.str;
  const [, m, d] = selectedDate.split("-").map(Number);
  const monthName = MONTHS[m - 1];
  const short = monthName.slice(0, 3);

  const cards = [
    {
      Icon: JournalIcon,
      title: isToday ? "Today's Entry" : `${short} ${d} Entry`,
      sub: isToday ? "To-dos & today's notes" : "To-dos & notes for this day",
      onClick: onOpenJournal,
    },
    { Icon: HabitIcon, title: `${monthName} Habit Tracker`, sub: "Check in on your routines", onClick: () => onNavigate("habits") },
    { Icon: WeeklyIcon, title: "Weekly Planner", sub: "Plan this week", onClick: onOpenWeekly },
    { Icon: MonthlyReflectionIcon, title: `${monthName} Reflection`, sub: "Achievements & lessons", onClick: () => onNavigate("reflection") },
    {
      Icon: GymIcon,
      title: isToday ? "Today's Gym Entry" : `${short} ${d} Gym`,
      sub: `${short}: ${gymTotal} / ${GYM_GOAL} gym · ${absTotal} / ${ABS_GOAL} abs · ${runKm} / ${RUN_GOAL_KM} km run`,
      onClick: () => onNavigate("gym"),
    },
    { Icon: MoneyIcon, title: "Money Management", sub: "Track this month's spends", onClick: () => onNavigate("money") },
  ];

  return (
    <>
      <div className="hero-card">
        <h1>Hello, {username}</h1>
        <p>
          Today is {MONTHS[now.m - 1]} {now.d}, {now.y}. Here's your space to plan, reflect, and grow.
        </p>
        <div className="hero-date-row">
          <div className="hero-label">Choose a date</div>
          <div className="hero-picker">
            <button className="btn-icon" aria-label="Previous day" onClick={() => onShiftDate(-1)}><PrevIcon size={20} strokeWidth={2} aria-hidden="true" /></button>
            <input
              type="date"
              className="input"
              value={selectedDate}
              onChange={(e) => onSetDate(e.target.value)}
            />
            <button className="btn-icon" aria-label="Next day" onClick={() => onShiftDate(1)}><NextIcon size={20} strokeWidth={2} aria-hidden="true" /></button>
            <span className="hero-today-slot">
              {!isToday && <button className="btn btn-ghost btn-sm" onClick={onToday}>Today</button>}
            </span>
          </div>
        </div>
      </div>
      <div className="quick-grid">
        {cards.map((c) => (
          <button key={c.title} className="quick-card" onClick={c.onClick}>
            <span className="qi" aria-hidden="true"><c.Icon size={22} strokeWidth={1.8} /></span>
            <h3>{c.title}</h3>
            <span>{c.sub}</span>
          </button>
        ))}
      </div>
    </>
  );
}
