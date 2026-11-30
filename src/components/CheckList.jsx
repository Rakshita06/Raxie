import { useState } from "react";

/** Checklist with an "add" box above it. */
export default function CheckList({ items, onAdd, onToggle, onDelete, placeholder, emptyText, addLabel }) {
  const [draft, setDraft] = useState("");

  function add() {
    const text = draft.trim();
    if (!text) return;
    onAdd(text);
    setDraft("");
  }

  return (
    <div>
      <div className="list-add">
        <input
          className="input"
          placeholder={placeholder || "Add an item…"}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <button className="btn btn-primary" onClick={add}>{addLabel || "Add"}</button>
      </div>
      {items.length === 0 ? (
        <p className="section-sub">{emptyText || "Nothing here yet."}</p>
      ) : (
        items.map((item, i) => (
          <div key={i} className={`list-item ${item.done ? "done" : ""}`}>
            <button className={`round-check ${item.done ? "on" : ""}`} onClick={() => onToggle(i)}>
              {item.done ? "✓" : ""}
            </button>
            <span className="txt">{item.text}</span>
            <button className="btn-icon" onClick={() => onDelete(i)}>✕</button>
          </div>
        ))
      )}
    </div>
  );
}
