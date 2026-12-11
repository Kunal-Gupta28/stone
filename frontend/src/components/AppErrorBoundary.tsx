import React from "react";

interface State {
  hasError: boolean;
  message: string;
}

// Catch unexpected render crashes so the user gets a clean recovery button instead of a blank screen
export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || "Something went wrong.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page-container">
          <div className="card empty-state">
            <h2>Something went wrong</h2>
            <p className="error-text">{this.state.message}</p>
            <button
              type="button"
              className="btn-primary"
              onClick={() => this.setState({ hasError: false, message: "" })}
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
