import { longLabel } from "../../lib/dates";
import { CheckIcon } from "../../components/icons";

/** "Mark as trained / Undo" strip shown at the top of a workout screen. */
export default function LogBar({ category, dateStr, loggedCategory, absLogged, onSet }) {
  const isRest = category === "Rest Day";
  const isAbs = category === "Abs";
  const logged = isAbs ? absLogged : loggedCategory === category;
  const label = longLabel(dateStr);

  let text;
  if (logged) text = `${isRest ? "Rest day logged" : isAbs ? "Abs counted" : "Counted"} for ${label}`;
  else if (!isAbs && loggedCategory) text = `${label} is currently logged as ${loggedCategory}.`;
  else text = `${isAbs ? "Abs not" : "Not"} logged for ${label} yet.`;

  return (
    <div className="card gym-log">
      <span className="gym-log-text with-icon">{logged && <CheckIcon size={16} strokeWidth={2.5} aria-hidden="true" />}{text}</span>
      {logged ? (
        <button className="btn btn-ghost btn-sm" onClick={() => onSet(false)}>Undo</button>
      ) : (
        <button className="btn btn-primary btn-sm" onClick={() => onSet(true)}>
          {!isAbs && loggedCategory ? "Use this instead" : isRest ? "Mark as rest day" : "Mark as trained"}
        </button>
      )}
    </div>
  );
}
