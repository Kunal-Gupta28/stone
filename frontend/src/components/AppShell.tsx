import { Link } from "react-router-dom";
import { useLocation } from "react-router-dom";
import type { ReactNode } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isRecoveryRoute =
    !["/", "/jobs/new"].includes(location.pathname) &&
    !/^\/jobs\/\d+$/.test(location.pathname);
  return (
    <div
      className={`app-shell${isRecoveryRoute ? " app-shell--recovery" : ""}`}
    >
      <div className="ambient-field" aria-hidden="true">
        <span className="ambient-orb ambient-orb--one" />
        <span className="ambient-orb ambient-orb--two" />
        <span className="ambient-orb ambient-orb--three" />
      </div>
      {!isRecoveryRoute && (
        <header className="app-header">
          <Link to="/" className="brand">
            Counter Quote <span>Studio</span>
          </Link>
          <nav>
            <Link to="/" className="nav-link">
              Jobs
            </Link>
            <Link to="/jobs/new" className="button">
              New job
            </Link>
          </nav>
        </header>
      )}
      <main>{children}</main>
      {!isRecoveryRoute && (
        <footer>
          Counter Quote Studio <span>·</span> Built for thoughtful work
        </footer>
      )}
    </div>
  );
}
