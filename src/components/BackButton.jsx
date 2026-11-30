export default function BackButton({ onBack }) {
  return (
    <button className="btn btn-ghost btn-sm back-btn" style={{ alignSelf: "flex-start" }} onClick={onBack}>
      ← Back
    </button>
  );
}
