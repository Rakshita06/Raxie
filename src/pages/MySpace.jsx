import { useState } from "react";
import PageHeader from "../components/PageHeader";
import PointsList from "../components/PointsList";
import { CloseIcon, DownIcon, MySpaceIcon, UpIcon } from "../components/icons";

export default function MySpace({ myspaceData, mutateMyspace }) {
  const sections = myspaceData.sections || [];
  const [heading, setHeading] = useState("");

  const update = (fn) => mutateMyspace((d) => ({ sections: fn(d.sections || []) }));

  function addSection() {
    const text = heading.trim();
    if (!text) return;
    update((s) => [...s, { heading: text, points: [] }]);
    setHeading("");
  }
  const removeSection = (i) => update((s) => s.filter((_, idx) => idx !== i));
  const moveSection = (i, delta) =>
    update((s) => {
      const j = i + delta;
      if (j < 0 || j >= s.length) return s;
      const next = [...s];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const renameSection = (i, name) =>
    update((s) => s.map((sec, idx) => (idx === i ? { ...sec, heading: name || "Untitled" } : sec)));
  const updatePoints = (i, fn) =>
    update((s) => s.map((sec, idx) => (idx === i ? { ...sec, points: fn(sec.points || []) } : sec)));

  return (
    <>
      <PageHeader icon={MySpaceIcon} title="My Space">A flexible page — add your own headings and points.</PageHeader>
      <div className="card">
        <div className="list-add">
          <input
            className="input"
            placeholder="New heading…"
            value={heading}
            onChange={(e) => setHeading(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSection();
              }
            }}
          />
          <button className="btn btn-primary" onClick={addSection}>Add heading</button>
        </div>
      </div>
      {sections.length ? (
        sections.map((sec, i) => (
          <div className="card" key={`${i}-${sec.heading}`}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                className="txt-input"
                style={{
                  flex: 1,
                  fontFamily: "'Caveat',cursive",
                  fontSize: "1.4rem",
                  color: "var(--rose-deep)",
                  fontWeight: 700,
                }}
                defaultValue={sec.heading}
                onBlur={(e) => {
                  if (e.target.value !== sec.heading) renameSection(i, e.target.value);
                }}
              />
              <button className="btn-icon" disabled={i === 0} aria-label="Move heading up" onClick={() => moveSection(i, -1)}><UpIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
              <button
                className="btn-icon"
                disabled={i === sections.length - 1}
                aria-label="Move heading down"
                onClick={() => moveSection(i, 1)}
              >
                <DownIcon size={16} strokeWidth={2} aria-hidden="true" />
              </button>
              <button className="btn-icon" aria-label="Delete heading" onClick={() => removeSection(i)}><CloseIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
            </div>
            <div className="divider" />
            <PointsList
              points={sec.points || []}
              emptyText="No points yet — add one below."
              small
              onAdd={(text) => updatePoints(i, (p) => [...p, text])}
              onUpdate={(pi, text) =>
                updatePoints(i, (p) => {
                  const next = [...p];
                  next[pi] = text;
                  return next;
                })
              }
              onDelete={(pi) => updatePoints(i, (p) => p.filter((_, n) => n !== pi))}
            />
          </div>
        ))
      ) : (
        <p className="section-sub">No headings yet — add your first one above.</p>
      )}
    </>
  );
}
