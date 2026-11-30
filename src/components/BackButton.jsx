import { BackIcon } from "./icons";

export default function BackButton({ onBack, label = "Back" }) {
  return (
    <button className="btn btn-ghost btn-sm back-btn with-icon" style={{ alignSelf: "flex-start" }} onClick={onBack}>
      <BackIcon size={16} strokeWidth={2} aria-hidden="true" /> {label}
    </button>
  );
}
