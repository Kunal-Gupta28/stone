import { Link } from "react-router-dom";
import { RecoveryScene } from "../components/RecoveryScene";

export function NotFoundPage() {
  return (
    <section className="state-page state-page--centered not-found">
      <RecoveryScene type="missing" />
      <p className="eyebrow">Error 404 · Off the map</p>
      <h1>This page has moved on.</h1>
      <p className="state-copy">
        The job or page you’re looking for doesn’t exist. Return to your
        workspace to continue.
      </p>
      <Link to="/" className="button">
        Return to jobs
      </Link>
    </section>
  );
}
