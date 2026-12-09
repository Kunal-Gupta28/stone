import React from "react";
import { Link } from "react-router-dom";
import { RecoveryScene } from "./RecoveryScene";

export class AppErrorBoundary extends React.Component<
  React.PropsWithChildren,
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? (
      <section className="state-page state-page--centered recovery-page">
        <RecoveryScene type="error" />
        <p className="eyebrow">A small detour</p>
        <h1>We couldn’t load this page.</h1>
        <p className="state-copy">
          The workspace hit an unexpected pause. Refresh once, or return to your
          job list and continue from there.
        </p>
        <div className="recovery-actions">
          <button className="button" onClick={() => window.location.reload()}>
            Refresh page
          </button>
          <Link to="/" className="text-link">
            Back to jobs
          </Link>
        </div>
      </section>
    ) : (
      this.props.children
    );
  }
}
