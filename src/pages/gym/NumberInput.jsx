/** Uncontrolled number input that commits on blur / Enter. Re-mounts when `value` changes. */
export default function NumberInput({ value, onCommit, placeholder, label }) {
  return (
    <input
      key={String(value)}
      className="input weight-input"
      type="number"
      inputMode="decimal"
      step="any"
      min="0"
      placeholder={placeholder}
      aria-label={label}
      defaultValue={value}
      onBlur={(e) => {
        const raw = e.target.value.trim();
        const num = raw === "" ? "" : Number(raw);
        if (raw !== "" && Number.isNaN(num)) return;
        if (num !== value) onCommit(num);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
    />
  );
}
