import { useState } from "react";
import { longLabel } from "../../lib/dates";
import { ABS_GOAL, GROUP_GOAL } from "../../lib/gym";
import LogBar from "./LogBar";
import NumberInput from "./NumberInput";
import { GYM_IMAGES } from "./images";
import { BackIcon, CloseIcon } from "../../components/icons";

export default function Workout({
  category, dateStr, loggedCategory, absLogged, exercises, lastTrained, monthCount,
  onBack, onSet, onAdd, onSetWeight, onSetMinutes, onDelete,
}) {
  const [name, setName] = useState("");
  const [weight, setWeight] = useState("");
  const [minutes, setMinutes] = useState("");
  const isAbs = category === "Abs";
  const goal = isAbs ? ABS_GOAL : GROUP_GOAL;

  function submit() {
    if (onAdd(name, weight, minutes)) {
      setName("");
      setWeight("");
      setMinutes("");
    }
  }
  const onEnter = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  return (
    <>
      <button className="btn btn-ghost btn-sm with-icon" style={{ alignSelf: "flex-start" }} onClick={onBack}><BackIcon size={16} strokeWidth={2} aria-hidden="true" /> All workouts</button>
      <div className="gym-head">
        <span className="gym-thumb" aria-hidden="true" style={{ backgroundImage: `url(${GYM_IMAGES[category]})` }} />
        <div>
          <h2 className="section-title">{category}</h2>
          <p className="section-sub">
            <span style={{ display: "block" }}>{longLabel(dateStr)}</span>
            {lastTrained && (
              <span style={{ display: "block" }}>Last trained {longLabel(lastTrained)}</span>
            )}
            <span style={{ display: "block" }}>{monthCount} / {goal} this month</span>
          </p>
        </div>
      </div>
      <LogBar category={category} dateStr={dateStr} loggedCategory={loggedCategory} absLogged={absLogged} onSet={onSet} />
      <div className="card">
        <span className="field-label">
          Your exercises, weights &amp; time <span style={{ textTransform: "none", fontWeight: 600 }}>(minutes optional)</span>
        </span>
        {exercises.length ? (
          <>
            <div className="exercise-head" aria-hidden="true">
              <span />
              <span className="unit">kg</span>
              <span className="unit">min</span>
              <span />
            </div>
            {exercises.map((ex, i) => (
              <div key={ex.name} className="list-item exercise-row">
                <span className="txt">{ex.name}</span>
                <NumberInput value={ex.weight} placeholder="–" label={`${ex.name} weight in kg`} onCommit={(v) => onSetWeight(i, v)} />
                <NumberInput
                  value={ex.minutes === undefined ? "" : ex.minutes}
                  placeholder="–"
                  label={`${ex.name} duration in minutes (optional)`}
                  onCommit={(v) => onSetMinutes(i, v)}
                />
                <button className="btn-icon exercise-delete" aria-label={`Delete ${ex.name}`} onClick={() => onDelete(i)}><CloseIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
              </div>
            ))}
          </>
        ) : (
          <p className="section-sub">No exercises yet for {category} — add your first one below.</p>
        )}

        <div className="divider" />
        <span className="field-label">Add an exercise</span>
        <div className="list-add">
          <input
            className="input"
            placeholder={isAbs ? "e.g. Cable crunch" : "e.g. Bicep curl"}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={onEnter}
          />
          <input
            className="input weight-input"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            placeholder="kg"
            aria-label="Weight in kg"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            onKeyDown={onEnter}
          />
          <input
            className="input weight-input"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            placeholder="min"
            aria-label="Duration in minutes (optional)"
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            onKeyDown={onEnter}
          />
        </div>
        <div style={{ textAlign: "right" }}>
          <button className="btn btn-primary" onClick={submit}>Add exercise</button>
        </div>
      </div>
    </>
  );
}