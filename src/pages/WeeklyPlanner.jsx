import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import { addDays } from "../lib/dates";
import { NextIcon, PrevIcon, SaveIcon, WeeklyIcon } from "../components/icons";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function WeeklyPlanner({ selectedWeek, onShiftWeek, weeklyData, mutateWeekly, toast }) {
  const week = weeklyData[selectedWeek] || { priority: "", days: {} };
  const dates = Array.from({ length: 7 }, (_, i) => addDays(selectedWeek, i));
  const readDays = () => DAY_NAMES.map((_, i) => (week.days && week.days[i]) || "");

  const [priority, setPriority] = useState(week.priority || "");
  const [days, setDays] = useState(readDays);

  // Reset the drafts whenever the user moves to another week.
  useEffect(() => {
    setPriority(week.priority || "");
    setDays(readDays());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedWeek]);

  function save() {
    const dayMap = {};
    days.forEach((text, i) => (dayMap[i] = text));
    mutateWeekly((all) => ({ ...all, [selectedWeek]: { priority, days: dayMap } }));
    toast("Week saved");
  }

  return (
    <>
      <PageHeader icon={WeeklyIcon} title="Weekly Planner">Week of {selectedWeek} – {dates[6]}</PageHeader>
      <div className="card">
        <div className="date-nav">
          <button className="btn-icon with-icon" onClick={() => onShiftWeek(-1)}><PrevIcon size={16} strokeWidth={2} aria-hidden="true" /> Prev week</button>
          <button className="btn-icon with-icon" onClick={() => onShiftWeek(1)}>Next week <NextIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
        </div>
        <span className="field-label">Top priority this week</span>
        <input className="input" value={priority} onChange={(e) => setPriority(e.target.value)} />
        <div className="divider" />
        <div className="week-grid">
          {DAY_NAMES.map((name, i) => (
            <div key={name} className="week-day">
              <h3>
                {name}{" "}
                <span
                  style={{ fontSize: ".75rem", color: "var(--ink-soft)", fontFamily: "'Nunito',sans-serif", fontWeight: 700 }}
                >
                  {dates[i].slice(5)}
                </span>
              </h3>
              <textarea
                className="textarea"
                rows={4}
                placeholder="Tasks & priorities…"
                value={days[i]}
                onChange={(e) => setDays((prev) => prev.map((v, idx) => (idx === i ? e.target.value : v)))}
              />
            </div>
          ))}
        </div>
        <div style={{ marginTop: 14, textAlign: "right" }}>
          <button className="btn btn-primary with-icon" onClick={save}><SaveIcon size={16} strokeWidth={2} aria-hidden="true" /> Save week</button>
        </div>
      </div>
    </>
  );
}
