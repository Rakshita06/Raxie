import { MONTHS, today } from "../lib/dates";
import { ABS_GOAL, GYM_GOAL } from "../lib/gym";

export default function Home({
  username, gymTotal, absTotal, selectedDate,
  onShiftDate, onSetDate, onToday, onNavigate, onOpenJournal, onOpenWeekly,
}) {
  const now = today();
  const isToday = selectedDate === now.str;
  const [, m, d] = selectedDate.split("-").map(Number);
  const monthName = MONTHS[m - 1];
  const short = monthName.slice(0, 3);

  const cards = [
    {
      icon: "📔",
      title: isToday ? "Today's Entry" : `${short} ${d} Entry`,
      sub: isToday ? "To-dos & today's notes" : "To-dos & notes for this day",
      onClick: onOpenJournal,
    },
    { icon: "🌱", title: `${monthName} Habit Tracker`, sub: "Check in on your routines", onClick: () => onNavigate("habits") },
    { icon: "📝", title: "Weekly Planner", sub: "Plan this week", onClick: onOpenWeekly },
    { icon: "💭", title: `${monthName} Reflection`, sub: "Achievements & lessons", onClick: () => onNavigate("reflection") },
    {
      icon: "🏋️",
      title: isToday ? "Today's Gym Entry" : `${short} ${d} Gym`,
      sub: `${short}: ${gymTotal} / ${GYM_GOAL} gym · ${absTotal} / ${ABS_GOAL} abs`,
      onClick: () => onNavigate("gym"),
    },
    { icon: "💰", title: "Money Management", sub: "Track this month's spends", onClick: () => onNavigate("money") },
    { icon: "✅", title: "To-Do List", sub: "Things with no deadline", onClick: () => onNavigate("todos") },
  ];

  return (
    <>
      <div className="hero-card">
        <h1>Hello, {username} 🌷</h1>
        <p>
          Today is {MONTHS[now.m - 1]} {now.d}, {now.y}. Here's your space to plan, reflect, and grow.
        </p>
        <div className="hero-label">Choose a date</div>
        <div className="hero-picker">
          <button className="btn-icon" onClick={() => onShiftDate(-1)}>◀</button>
          <input
            type="date"
            className="input"
            value={selectedDate}
            min="2025-01-01"
            max="2027-12-31"
            onChange={(e) => onSetDate(e.target.value)}
          />
          <button className="btn-icon" onClick={() => onShiftDate(1)}>▶</button>
          {!isToday && <button className="btn btn-ghost btn-sm" onClick={onToday}>Today</button>}
        </div>
      </div>
      <div className="quick-grid">
        {cards.map((c) => (
          <button key={c.title} className="quick-card" onClick={c.onClick}>
            <span className="qi">{c.icon}</span>
            <h3>{c.title}</h3>
            <span>{c.sub}</span>
          </button>
        ))}
      </div>
    </>
  );
}
