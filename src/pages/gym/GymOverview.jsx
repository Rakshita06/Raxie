import PageHeader from "../../components/PageHeader";
import { MONTHS, longLabel, today } from "../../lib/dates";
import {
  ABS_GOAL, GRID_CATEGORIES, GROUP_GOAL, GYM_GOAL, MUSCLE_GROUPS, RUNNING, RUN_GOAL_KM, goalStatus, runGoalStatus,
} from "../../lib/gym";
import { GYM_IMAGES } from "./images";
import { CheckIcon, GymIcon } from "../../components/icons";

function GymGoalCard({ year, month, counts }) {
  const pct = Math.min(100, Math.round((counts.total / GYM_GOAL) * 100));
  const reached = counts.total >= GYM_GOAL;
  return (
    <div className="card">
      <div className="gym-progress-top">
        <div>
          <span className="field-label" style={{ margin: 0 }}>{MONTHS[month - 1]} goal</span>
          <div className="gym-big">
            {counts.total}
            <span> / {GYM_GOAL} gym days</span>
          </div>
        </div>
        <span className="gym-status">{goalStatus(counts.total, year, month, today())}</span>
      </div>
      <div className="gym-bar">
        <div className="budget-fill" style={{ width: `${pct}%`, background: reached ? "var(--sage)" : "var(--rose-deep)" }} />
      </div>
      <div className="gym-groups">
        {MUSCLE_GROUPS.map((g) => {
          const n = counts.byGroup[g];
          const ok = n >= GROUP_GOAL;
          return (
            <div key={g} className="gym-group-row">
              <span className="gym-group-name">{g}</span>
              <div className="gym-bar sm">
                <div
                  className="gym-fill"
                  style={{
                    width: `${Math.min(100, Math.round((n / GROUP_GOAL) * 100))}%`,
                    background: ok ? "var(--sage)" : "var(--rose-soft)",
                  }}
                />
              </div>
              <span className={`gym-group-num ${ok ? "ok" : ""}`}>
                {n} / {GROUP_GOAL}{ok && <CheckIcon size={12} strokeWidth={3} aria-label="done" />}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AbsGoalCard({ year, month, count }) {
  const pct = Math.min(100, Math.round((count / ABS_GOAL) * 100));
  const reached = count >= ABS_GOAL;
  return (
    <div className="card">
      <div className="gym-progress-top">
        <div>
          <span className="field-label" style={{ margin: 0 }}>{MONTHS[month - 1]} abs · own goal</span>
          <div className="gym-big">
            {count}
            <span> / {ABS_GOAL} abs days</span>
          </div>
        </div>
        <span className="gym-status">{goalStatus(count, year, month, today(), ABS_GOAL)}</span>
      </div>
      <div className="gym-bar">
        <div className="gym-fill" style={{ width: `${pct}%`, background: reached ? "var(--sage)" : "var(--rose-deep)" }} />
      </div>
    </div>
  );
}

function RunGoalCard({ year, month, km }) {
  const pct = Math.min(100, Math.round((km / RUN_GOAL_KM) * 100));
  const reached = km >= RUN_GOAL_KM;
  return (
    <div className="card">
      <div className="gym-progress-top">
        <div>
          <span className="field-label" style={{ margin: 0 }}>{MONTHS[month - 1]} running · own goal</span>
          <div className="gym-big">
            {km}
            <span> / {RUN_GOAL_KM} km</span>
          </div>
        </div>
        <span className="gym-status">{runGoalStatus(km, year, month, today())}</span>
      </div>
      <div className="gym-bar">
        <div className="gym-fill" style={{ width: `${pct}%`, background: reached ? "var(--sage)" : "var(--rose-deep)" }} />
      </div>
    </div>
  );
}

export default function GymOverview({ dateStr, loggedCategory, absLogged, counts, absCount, runKm, runLogged, onChoose }) {
  const [year, month] = dateStr.split("-").map(Number);

  return (
    <>
      <PageHeader icon={GymIcon} title="Gym Entry">
        {longLabel(dateStr)} — open a workout and tap “Mark as trained” to count it. Change the date from Home.
      </PageHeader>
      <GymGoalCard year={year} month={month} counts={counts} />
      <AbsGoalCard year={year} month={month} count={absCount} />
      <RunGoalCard year={year} month={month} km={runKm} />
      <div className="gym-grid">
        {GRID_CATEGORIES.map((cat) => {
          const isRest = cat === "Rest Day";
          const isAbs = cat === "Abs";
          const isRun = cat === RUNNING;
          const goal = isRun ? RUN_GOAL_KM : isAbs ? ABS_GOAL : GROUP_GOAL;
          const count = isRest ? 0 : isRun ? runKm : isAbs ? absCount : counts.byGroup[cat];
          const logged = isRun ? runLogged : isAbs ? absLogged : loggedCategory === cat;
          return (
            <button key={cat} className={`gym-card ${logged ? "logged" : ""}`} onClick={() => onChoose(cat)}>
              <span className="gym-img"><img src={GYM_IMAGES[cat]} alt="" loading="lazy" /></span>
              <span className="gym-label">{cat}</span>
              <span className={`gym-count ${!isRest && count >= goal ? "ok" : ""}`}>
                {isRest ? "not counted" : `${count} / ${goal}${isRun ? " km" : ""} this month`}
              </span>
              {logged && <span className="gym-badge with-icon"><CheckIcon size={12} strokeWidth={3} aria-hidden="true" /> Logged</span>}
            </button>
          );
        })}
      </div>
    </>
  );
}
