type DimensionFieldProps = {
  label: string;
  value: number;
  onChange: (value: string) => void;
  ariaLabel: string;
  disabled?: boolean;
  min?: number;
  max?: number;
};

export function DimensionField({
  label,
  value,
  onChange,
  ariaLabel,
  disabled = false,
  min,
  max,
}: DimensionFieldProps) {
  return (
    <label className="dimension-field">
      <span>{label}</span>
      <input
        aria-label={ariaLabel}
        disabled={disabled}
        type="number"
        min={min}
        max={max}
        step="0.25"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {min !== undefined && max !== undefined && (
        <small className="dimension-range">Range {min}–{max} in</small>
      )}
    </label>
  );
}
