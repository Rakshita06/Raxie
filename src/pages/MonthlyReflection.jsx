import MonthNav from "../components/MonthNav";
import PageHeader from "../components/PageHeader";
import PointsList from "../components/PointsList";
import { MONTHS, monthKey } from "../lib/dates";
import { MonthlyReflectionIcon } from "../components/icons";

const SECTIONS = [
  { key: "well", label: "What went well?" },
  { key: "learnings", label: "What are my learnings?" },
  { key: "grateful", label: "Things I am grateful for" },
  { key: "memories", label: "Happiest memories from this month" },
];

export default function MonthlyReflection({ month, year, onMonth, onYear, mreflectData, mutateMreflect }) {
  const key = monthKey(year, month);
  const entry = mreflectData[key] || {};

  function updateList(section, fn) {
    mutateMreflect((all) => {
      const base = { well: [], learnings: [], grateful: [], memories: [], ...(all[key] || {}) };
      return { ...all, [key]: { ...base, [section]: fn(base[section] || []) } };
    });
  }

  return (
    <>
      <PageHeader icon={MonthlyReflectionIcon} title="Monthly Reflection">
        Review achievements and lessons from {MONTHS[month - 1]} {year}.
      </PageHeader>
      <div className="card">
        <MonthNav month={month} year={year} onMonth={onMonth} onYear={onYear} />
        {SECTIONS.map((s, idx) => (
          <div key={s.key}>
            <span className="field-label">{s.label}</span>
            <PointsList
              points={entry[s.key] || []}
              placeholder="Add a point…"
              small
              onAdd={(text) => updateList(s.key, (list) => [...list, text])}
              onUpdate={(i, text) =>
                updateList(s.key, (list) => {
                  const next = [...list];
                  next[i] = text;
                  return next;
                })
              }
              onDelete={(i) => updateList(s.key, (list) => list.filter((_, n) => n !== i))}
            />
            {idx < SECTIONS.length - 1 && <div className="divider" />}
          </div>
        ))}
      </div>
    </>
  );
}
