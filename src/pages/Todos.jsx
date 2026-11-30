import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { shortLabel } from "../lib/dates";
import { getGlobalTodos, withGlobalTodos } from "../lib/todos";
import { CheckIcon, CloseIcon, TodoIcon } from "../components/icons";

const fromLabel = (from) => (from ? `from ${shortLabel(from)}` : null);

export default function Todos({ journalData, mutateJournal }) {
  const items = getGlobalTodos(journalData);
  const [draft, setDraft] = useState("");

  const update = (fn) => mutateJournal((j) => withGlobalTodos(j, fn(getGlobalTodos(j))));

  function add() {
    const text = draft.trim();
    if (!text) return;
    update((list) => [...list, { text, done: false, from: null }]);
    setDraft("");
  }
  const toggle = (i) => update((list) => list.map((t, idx) => (idx === i ? { ...t, done: !t.done } : t)));
  const remove = (i) => update((list) => list.filter((_, idx) => idx !== i));

  const indexed = items.map((t, i) => ({ ...t, i }));
  const pending = indexed.filter((t) => !t.done);
  const done = indexed.filter((t) => t.done);

  return (
    <>
      <PageHeader icon={TodoIcon} title="To-Do List">
        Things to do with no deadline. Unfinished to-dos from past days land here automatically.
      </PageHeader>
      <div className="card">
        <span className="field-label">To Do</span>
        <div className="list-add">
          <input
            className="input"
            placeholder="Something you need to do someday…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
          />
          <button className="btn btn-primary" onClick={add}>Add</button>
        </div>
        {pending.length ? (
          pending.map((t) => (
            <div key={t.i} className="list-item">
              <button className="round-check" aria-label={`Mark "${t.text}" done`} onClick={() => toggle(t.i)} />
              <span className="txt">
                {t.text}
                {t.from && <span className="todo-from">{fromLabel(t.from)}</span>}
              </span>
              <button className="btn-icon" aria-label={`Delete "${t.text}"`} onClick={() => remove(t.i)}><CloseIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
            </div>
          ))
        ) : (
          <p className="section-sub">Nothing waiting — add something above.</p>
        )}
        {done.length > 0 && (
          <>
            <div className="divider" />
            <span className="field-label">Done</span>
            {done.map((t) => (
              <div key={t.i} className="list-item done">
                <button className="round-check on" aria-label={`Mark "${t.text}" not done`} onClick={() => toggle(t.i)}><CheckIcon size={14} strokeWidth={3} aria-hidden="true" /></button>
                <span className="txt">
                  {t.text}
                  {t.from && <span className="todo-from">{fromLabel(t.from)}</span>}
                </span>
                <button className="btn-icon" aria-label={`Delete "${t.text}"`} onClick={() => remove(t.i)}><CloseIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
              </div>
            ))}
          </>
        )}
      </div>
    </>
  );
}
