import LogBar from "./LogBar";
import { GYM_IMAGES } from "./images";
import { BackIcon, RestIcon } from "../../components/icons";

export default function RestDay({ dateStr, loggedCategory, isToday, onBack, onSet }) {
  return (
    <>
      <button className="btn btn-ghost btn-sm with-icon" style={{ alignSelf: "flex-start" }} onClick={onBack}><BackIcon size={16} strokeWidth={2} aria-hidden="true" /> All workouts</button>
      <div className="gym-head">
        <span className="gym-thumb" aria-hidden="true" style={{ backgroundImage: `url(${GYM_IMAGES["Rest Day"]})` }} />
        <h2 className="section-title">Rest Day</h2>
      </div>
      <LogBar category="Rest Day" dateStr={dateStr} loggedCategory={loggedCategory} absLogged={false} onSet={onSet} />
      <div className="card" style={{ textAlign: "center", padding: "40px 20px" }}>
        <div className="empty-ic" aria-hidden="true"><RestIcon size={34} strokeWidth={1.6} /></div>
        <p className="section-sub">
          Resting {isToday ? "today" : "on this day"}. Recovery counts too (just not toward your 15).
        </p>
      </div>
    </>
  );
}
