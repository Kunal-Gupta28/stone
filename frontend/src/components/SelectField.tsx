type SelectFieldProps = {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  ariaLabel?: string;
  className?: string;
};

export function SelectField({
  label,
  value,
  options,
  onChange,
  ariaLabel,
  className = "",
}: SelectFieldProps) {
  return (
    <label className={`select-field ${className}`}>
      {label}
      <span className="select-wrap">
        <select
          value={value}
          aria-label={ariaLabel ?? label}
          onChange={(event) => onChange(event.target.value)}
        >
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <span className="select-chevron" aria-hidden="true">
          ⌄
        </span>
      </span>
    </label>
  );
}
