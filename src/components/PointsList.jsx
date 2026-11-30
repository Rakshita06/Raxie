import { useState } from "react";
import { CloseIcon } from "./icons";

/** Editable bullet list with an "add" box. Edits commit on blur. */
export default function PointsList({ points, onAdd, onUpdate, onDelete, placeholder, emptyText, small }) {
  const [draft, setDraft] = useState("");

  function add() {
    const text = draft.trim();
    if (!text) return;
    onAdd(text);
    setDraft("");
  }

  return (
    <div>
      {points.length === 0 ? (
        <p className="section-sub" style={{ marginBottom: 10 }}>
          {emptyText || "No points yet — add your first one below."}
        </p>
      ) : (
        points.map((p, i) => (
          <div className="point-item" key={`${i}-${p}`}>
            <span className="bullet" aria-hidden="true" />
            <input
              className="txt-input"
              style={{ border: "2px solid var(--line)", borderRadius: 12, padding: "9px 12px" }}
              defaultValue={p}
              onBlur={(e) => {
                if (e.target.value !== p) onUpdate(i, e.target.value);
              }}
            />
            <button className="btn-icon" aria-label="Delete" onClick={() => onDelete(i)}><CloseIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
          </div>
        ))
      )}
      <div className="list-add" style={small ? { marginTop: 6 } : undefined}>
        <input
          className="input"
          placeholder={placeholder || "Add a point…"}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <button className={small ? "btn btn-primary btn-sm" : "btn btn-primary"} onClick={add}>Add</button>
      </div>
    </div>
  );
}
