import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import YearTabs from "../components/YearTabs";
import { ReflectionIcon, SaveIcon } from "../components/icons";

const FIELDS = [
  { key: "wins", label: "Biggest wins" },
  { key: "challenges", label: "Challenges I overcame" },
  { key: "memories", label: "Favorite memories" },
  { key: "grateful", label: "What I'm grateful for" },
  { key: "focus", label: "Focus for next year" },
];

const toForm = (entry) => Object.fromEntries(FIELDS.map((f) => [f.key, (entry && entry[f.key]) || ""]));

export default function YearlyReflection({ reflectYear, onYear, yreflectData, mutateYreflect, toast }) {
  const [form, setForm] = useState(() => toForm(yreflectData[reflectYear]));

  useEffect(() => {
    setForm(toForm(yreflectData[reflectYear]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reflectYear]);

  function save() {
    mutateYreflect((all) => ({ ...all, [reflectYear]: { ...form } }));
    toast("Yearly reflection saved");
  }

  return (
    <>
      <PageHeader icon={ReflectionIcon} title="Yearly Reflection">Summarize your growth and key memories from {reflectYear}.</PageHeader>
      <YearTabs year={reflectYear} onChange={onYear} />
      <div className="card">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <span className="field-label">{f.label}</span>
            <textarea
              className="textarea"
              rows={3}
              value={form[f.key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
            />
          </div>
        ))}
        <div style={{ marginTop: 12, textAlign: "right" }}>
          <button className="btn btn-primary with-icon" onClick={save}><SaveIcon size={16} strokeWidth={2} aria-hidden="true" /> Save reflection</button>
        </div>
      </div>
    </>
  );
}
