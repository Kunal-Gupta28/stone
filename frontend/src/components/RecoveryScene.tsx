export function RecoveryScene({ type }: { type: "error" | "missing" }) {
  return (
    <div
      className={`recovery-scene recovery-scene--${type}`}
      aria-hidden="true"
    >
      <span className="recovery-ring recovery-ring--outer" />
      <span className="recovery-ring recovery-ring--inner" />
      <span className="recovery-core" />
      <span className="recovery-spark recovery-spark--one" />
      <span className="recovery-spark recovery-spark--two" />
    </div>
  );
}
