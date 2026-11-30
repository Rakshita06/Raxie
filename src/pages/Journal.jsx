import { useState } from "react";
import PageHeader from "../components/PageHeader";
import PointsList from "../components/PointsList";
import { MONTHS } from "../lib/dates";
import { CheckIcon, CloseIcon, JournalIcon, MovedIcon } from "../components/icons";

const EMPTY_DAY = { todos: [], points: [] };

export default function Journal({ selectedDate, journalData, mutateJournal }) {
  const [year, month, day] = selectedDate.split("-").map(Number);
  const entry = journalData[selectedDate] || EMPTY_DAY;
  const todos = (entry.todos || []).map((t, i) => ({ ...t, i }));
  const points = entry.points || [];

  const pending = todos.filter((t) => !t.done && !t.moved);
  const done = todos.filter((t) => t.done);
  const moved = todos.filter((t) => !t.done && t.moved);

  const [todoDraft, setTodoDraft] = useState("");
  const [doneDraft, setDoneDraft] = useState("");

  const update = (fn) => mutateJournal((j) => ({ ...j, [selectedDate]: fn(j[selectedDate] || EMPTY_DAY) }));

  function addTodo(text, isDone) {
    update((d) => ({ ...d, todos: [...(d.todos || []), { text, done: isDone }] }));
  }
  const toggle = (i) =>
    update((d) => ({ ...d, todos: d.todos.map((t, idx) => (idx === i ? { ...t, done: !t.done } : t)) }));
  const remove = (i) => update((d) => ({ ...d, todos: d.todos.filter((_, idx) => idx !== i) }));

  function submitTodo() {
    const text = todoDraft.trim();
    if (!text) return;
    addTodo(text, false);
    setTodoDraft("");
  }
  function submitDone() {
    const text = doneDraft.trim();
    if (!text) return;
    addTodo(text, true);
    setDoneDraft("");
  }
  const enter = (fn) => (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      fn();
    }
  };

  return (
    <>
      <PageHeader icon={JournalIcon} title="Daily Journal">
        {MONTHS[month - 1]} {day}, {year} — change the date from Home.
      </PageHeader>
      <div className="card">
        <span className="field-label">To Do</span>
        <div className="list-add">
          <input
            className="input"
            placeholder="Something to get done today…"
            value={todoDraft}
            onChange={(e) => setTodoDraft(e.target.value)}
            onKeyDown={enter(submitTodo)}
          />
          <button className="btn btn-primary" onClick={submitTodo}>Add</button>
        </div>
        {pending.length ? (
          pending.map((t) => (
            <div key={t.i} className="list-item">
              <button className="round-check" aria-label={`Mark "${t.text}" done`} onClick={() => toggle(t.i)} />
              <span className="txt">{t.text}</span>
              <button className="btn-icon" aria-label={`Delete "${t.text}"`} onClick={() => remove(t.i)}><CloseIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
            </div>
          ))
        ) : (
          <p className="section-sub">Nothing pending — add a task above.</p>
        )}

        <div className="divider" />
        <span className="field-label">Done</span>
        <div className="list-add">
          <input
            className="input"
            placeholder="Add something you already did…"
            value={doneDraft}
            onChange={(e) => setDoneDraft(e.target.value)}
            onKeyDown={enter(submitDone)}
          />
          <button className="btn btn-sage" onClick={submitDone}>Add</button>
        </div>
        {done.length ? (
          done.map((t) => (
            <div key={t.i} className="list-item done">
              <button className="round-check on" aria-label={`Mark "${t.text}" not done`} onClick={() => toggle(t.i)}><CheckIcon size={14} strokeWidth={3} aria-hidden="true" /></button>
              <span className="txt">{t.text}</span>
              <button className="btn-icon" aria-label={`Delete "${t.text}"`} onClick={() => remove(t.i)}><CloseIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
            </div>
          ))
        ) : (
          <p className="section-sub">Nothing marked done yet.</p>
        )}

        {moved.length > 0 && (
          <>
            <div className="divider" />
            <span className="field-label">Moved to your To-Do List</span>
            {moved.map((t) => (
              <div key={t.i} className="list-item moved">
                <MovedIcon size={16} strokeWidth={2} aria-hidden="true" className="moved-ic" />
                <span className="txt">{t.text}</span>
                <button className="btn-icon" aria-label={`Remove "${t.text}"`} onClick={() => remove(t.i)}><CloseIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
              </div>
            ))}
          </>
        )}
      </div>

      <div className="card">
        <span className="field-label">Today's entry</span>
        <PointsList
          points={points}
          emptyText="No points yet — add your first one below."
          onAdd={(text) => update((d) => ({ ...d, points: [...(d.points || []), text] }))}
          onUpdate={(i, text) =>
            update((d) => {
              const next = [...d.points];
              next[i] = text;
              return { ...d, points: next };
            })
          }
          onDelete={(i) => update((d) => ({ ...d, points: d.points.filter((_, idx) => idx !== i) }))}
        />
      </div>
    </>
  );
}
