import React, { useEffect, useState } from "react";

interface DimensionFieldProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (val: number) => void;
}

// Memoized numeric input so typing in one dimension doesn't re-render sibling inputs
export const DimensionField = React.memo(function DimensionField({
  label,
  value,
  min = 6,
  max = 240,
  onChange,
}: DimensionFieldProps) {
  const [draft, setDraft] = useState(String(value));
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isEditing) setDraft(String(value));
  }, [isEditing, value]);

  function commitDraft() {
    const parsed = Number(draft);
    if (draft.trim() && Number.isFinite(parsed)) {
      onChange(Math.round(Math.min(max, Math.max(min, parsed)) * 2) / 2);
    }
    setIsEditing(false);
  }

  return (
    <div className="dim-input">
      <label
        htmlFor={`dimension-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
      >
        {label}
      </label>
      <input
        id={`dimension-${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
        type="number"
        min={min}
        max={max}
        step={0.5}
        required
        value={draft}
        onFocus={() => setIsEditing(true)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commitDraft}
      />
    </div>
  );
});
