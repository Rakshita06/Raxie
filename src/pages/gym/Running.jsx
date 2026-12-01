import { useEffect, useState } from "react";
import { MONTHS, longLabel, today } from "../../lib/dates";
import { RUN_GOAL_KM, runGoalStatus } from "../../lib/gym";
import { GYM_IMAGES } from "./images";
import { BackIcon, CloseIcon } from "../../components/icons";

/** Running: log kilometres for the selected date; tracked against its own 15 km monthly goal. */
export default function Running({ dateStr, runs, paces, monthKm, monthRuns, lastRun, onBack, onSave, onDelete }) {
  const [year, month] = dateStr.split("-").map(Number);
  const todayKm = runs[dateStr];
  const [draft, setDraft] = useState(todayKm === undefined ? "" : String(todayKm));
  useEffect(() => {
    setDraft(todayKm === undefined ? "" : String(todayKm));
  }, [dateStr, todayKm]);

  const todayPace = paces[dateStr];
  const [paceDraft, setPaceDraft] = useState(todayPace || "");
  useEffect(() => {
    setPaceDraft(todayPace || "");
  }, [dateStr, todayPace]);

  const pct = Math.min(100, Math.round((monthKm / RUN_GOAL_KM) * 100));
  const reached = monthKm >= RUN_GOAL_KM;

  function submit() {
    onSave(draft, paceDraft);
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
        <span className="gym-thumb" aria-hidden="true" style={{ backgroundImage: `url(${GYM_IMAGES.Running})` }} />
        <div>
          <h2 className="section-title">Running</h2>
          <p className="section-sub">
            {longLabel(dateStr)}
            {lastRun ? ` · Last ran ${longLabel(lastRun)}` : ""} · {monthKm} / {RUN_GOAL_KM} km this month
          </p>
        </div>
      </div>

      <div className="card">
        <div className="gym-progress-top">
          <div>
            <span className="field-label" style={{ margin: 0 }}>{MONTHS[month - 1]} running goal</span>
            <div className="gym-big">
              {monthKm}
              <span> / {RUN_GOAL_KM} km</span>
            </div>
          </div>
          <span className="gym-status">{runGoalStatus(monthKm, year, month, today())}</span>
        </div>
        <div className="gym-bar">
          <div className="gym-fill" style={{ width: `${pct}%`, background: reached ? "var(--sage)" : "var(--rose-deep)" }} />
        </div>
      </div>

      <div className="card">
        <span className="field-label">Distance for {longLabel(dateStr)}</span>
        <div className="list-add">
          <input
            className="input weight-input"
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            placeholder="km"
            aria-label="Distance in kilometres"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onEnter}
          />
          <span className="unit">km</span>
          <input
            className="input weight-input"
            type="text"
            placeholder="6:30"
            aria-label="Pace in minutes per kilometre (optional)"
            value={paceDraft}
            onChange={(e) => setPaceDraft(e.target.value)}
            onKeyDown={onEnter}
          />
          <span className="unit">min/km</span>
          <button className="btn btn-primary btn-sm" onClick={submit}>
            {todayKm === undefined ? "Add run" : "Update run"}
          </button>
          {todayKm !== undefined && (
            <button className="btn btn-ghost btn-sm" onClick={() => onDelete(dateStr)}>Remove</button>
          )}
        </div>
        <p className="section-sub" style={{ marginBottom: 0 }}>
          {todayKm === undefined
            ? "Not logged for this day yet."
            : `${todayKm} km${todayPace ? ` at ${todayPace} /km` : ""} logged for this day. Saving again replaces it.`}
        </p>
      </div>

      <div className="card">
        <span className="field-label">{MONTHS[month - 1]} runs</span>
        {monthRuns.length ? (
          monthRuns.map((r) => (
            <div key={r.date} className="list-item">
              <span className="txt">{longLabel(r.date)}</span>
              <span style={{ fontWeight: 800, color: "var(--rose-deep)" }}>{r.km} km{paces[r.date] ? ` · ${paces[r.date]} /km` : ""}</span>
              <button className="btn-icon" aria-label={`Delete run on ${r.date}`} onClick={() => onDelete(r.date)}><CloseIcon size={16} strokeWidth={2} aria-hidden="true" /></button>
            </div>
          ))
        ) : (
          <p className="section-sub">No runs logged this month yet.</p>
        )}
      </div>
    </>
  );
}