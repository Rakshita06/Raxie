import LogBar from "./LogBar";
import { GYM_IMAGES } from "./images";

export default function RestDay({ dateStr, loggedCategory, isToday, onBack, onSet }) {
  return (
    <>
      <button className="btn btn-ghost btn-sm" style={{ alignSelf: "flex-start" }} onClick={onBack}>← All workouts</button>
      <div className="gym-head">
        <span className="gym-thumb" aria-hidden="true" style={{ backgroundImage: `url(${GYM_IMAGES["Rest Day"]})` }} />
        <h2 className="section-title">Rest Day</h2>
      </div>
      <LogBar category="Rest Day" dateStr={dateStr} loggedCategory={loggedCategory} absLogged={false} onSet={onSet} />
      <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
        <div style={{ fontSize: "2.2rem", marginBottom: 6 }}>😴</div>
        <p className="section-sub">
          Resting {isToday ? "today" : "on this day"}. Recovery counts too (just not toward your 15).
        </p>
      </div>
    </>
  );
}
