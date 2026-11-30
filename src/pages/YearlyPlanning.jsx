import CheckList from "../components/CheckList";
import PageHeader from "../components/PageHeader";
import PointsList from "../components/PointsList";
import YearTabs from "../components/YearTabs";
import { BucketIcon, PlanningIcon } from "../components/icons";

const EMPTY_YEAR = { notes: [], goals: [] };

export default function YearlyPlanning({ planYear, onYear, yplanData, bucketData, mutateYplan, mutateBucket }) {
  const year = yplanData[planYear] || EMPTY_YEAR;
  const notes = year.notes || [];
  const goals = year.goals || [];
  const bucket = bucketData.items || [];

  const updateYear = (fn) => mutateYplan((all) => ({ ...all, [planYear]: fn(all[planYear] || EMPTY_YEAR) }));
  const updateBucket = (fn) => mutateBucket((b) => ({ items: fn(b.items || []) }));
  const toggleAt = (list, i) => list.map((it, idx) => (idx === i ? { ...it, done: !it.done } : it));
  const removeAt = (list, i) => list.filter((_, idx) => idx !== i);

  return (
    <>
      <PageHeader icon={PlanningIcon} title="Yearly Planning">Outline your major goals and milestones for the year.</PageHeader>
      <YearTabs year={planYear} onChange={onYear} />
      <div className="card">
        <span className="field-label">Major goals &amp; milestones for {planYear}</span>
        <PointsList
          points={notes}
          placeholder="Add a goal or milestone…"
          emptyText="No points yet — add your first one above."
          onAdd={(text) => updateYear((y) => ({ ...y, notes: [...(y.notes || []), text] }))}
          onUpdate={(i, text) =>
            updateYear((y) => {
              const next = [...y.notes];
              next[i] = text;
              return { ...y, notes: next };
            })
          }
          onDelete={(i) => updateYear((y) => ({ ...y, notes: removeAt(y.notes, i) }))}
        />
        <div className="divider" />
        <span className="field-label">Goals checklist</span>
        <CheckList
          items={goals}
          placeholder="Add a goal or milestone…"
          emptyText="No goals yet — add your first one above."
          onAdd={(text) => updateYear((y) => ({ ...y, goals: [...(y.goals || []), { text, done: false }] }))}
          onToggle={(i) => updateYear((y) => ({ ...y, goals: toggleAt(y.goals, i) }))}
          onDelete={(i) => updateYear((y) => ({ ...y, goals: removeAt(y.goals, i) }))}
        />
      </div>
      <div className="card">
        <span className="field-label">
          <span className="with-icon"><BucketIcon size={14} strokeWidth={2.2} aria-hidden="true" /> Bucket list</span>{" "}
          <span style={{ fontWeight: 600, color: "var(--ink-soft)", textTransform: "none" }}>
            — not tied to a specific year
          </span>
        </span>
        <CheckList
          items={bucket}
          placeholder="Something you want to do or become…"
          emptyText="Your list is empty — dream a little above."
          onAdd={(text) => updateBucket((items) => [...items, { text, done: false }])}
          onToggle={(i) => updateBucket((items) => toggleAt(items, i))}
          onDelete={(i) => updateBucket((items) => removeAt(items, i))}
        />
      </div>
    </>
  );
}
