import { useState } from "react";
import MonthNav from "../components/MonthNav";
import PageHeader from "../components/PageHeader";
import { MONTHS, daysInMonth, monthKey } from "../lib/dates";
import { CheckIcon, CloseIcon, HabitIcon } from "../components/icons";

export default function Habits({ month, year, onMonth, onYear, habitsData, mutateHabits }) {
  const key = monthKey(year, month);
  const days = daysInMonth(year, month);
  const [draft, setDraft] = useState("");

  // Pad/trim each habit's checks so they always match the month length.
  const habits = ((habitsData[key] || { habits: [] }).habits || []).map((h) => {
    const checks = Array.isArray(h.checks) ? h.checks.slice(0, days) : [];
    while (checks.length < days) checks.push(false);
    return { ...h, checks };
  });

  const update = (fn) => mutateHabits((all) => ({ ...all, [key]: fn(all[key] || { habits: [] }) }));

  function addHabit() {
    const name = draft.trim();
    if (!name) return;
    update((m) =>
      (m.habits || []).some((h) => h.name === name)
        ? m
        : { ...m, habits: [...(m.habits || []), { name, checks: Array(days).fill(false) }] },
    );
    setDraft("");
  }
  const removeHabit = (i) => update((m) => ({ ...m, habits: m.habits.filter((_, idx) => idx !== i) }));
  const toggle = (hi, di) =>
    update((m) => ({
      ...m,
      habits: m.habits.map((h, idx) => {
        if (idx !== hi) return h;
        const checks = [...h.checks];
        checks[di] = !checks[di];
        return { ...h, checks };
      }),
    }));

  return (
    <>
      <PageHeader icon={HabitIcon} title="Habit Tracker">
        Monitor your routines for {MONTHS[month - 1]} {year}.
      </PageHeader>
      <div className="card">
        <MonthNav month={month} year={year} onMonth={onMonth} onYear={onYear} />
        <div className="habit-add">
          <input
            className="input"
            placeholder="Add a habit, e.g. Drink water"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addHabit();
              }
            }}
          />
          <button className="btn btn-primary" onClick={addHabit}>Add</button>
        </div>
        {habits.length ? (
          <div className="habit-table-wrap">
            <table className="habit-table">
              <thead>
                <tr>
                  <th className="hname">Habit</th>
                  {Array.from({ length: days }, (_, i) => (
                    <th key={i}>{i + 1}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {habits.map((h, hi) => (
                  <tr key={hi}>
                    <th className="hname">
                      {h.name}{" "}
                      <button className="habit-del" aria-label={`Delete ${h.name}`} onClick={() => removeHabit(hi)}><CloseIcon size={14} strokeWidth={2} aria-hidden="true" /></button>
                    </th>
                    {h.checks.map((c, di) => (
                      <td key={di}>
                        <button className={`chk ${c ? "on" : ""}`} onClick={() => toggle(hi, di)}>{c && <CheckIcon size={13} strokeWidth={3} aria-hidden="true" />}</button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="section-sub">No habits added yet for this month.</p>
        )}
      </div>
    </>
  );
}
