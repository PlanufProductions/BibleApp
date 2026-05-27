import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryState {
  message?: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = {};

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Planuf app render error", error, info.componentStack);
  }

  render() {
    if (this.state.message) {
      return (
        <main className="error-page">
          <h1>Planuf app render error</h1>
          <p>{this.state.message}</p>
        </main>
      );
    }
    return this.props.children;
  }
}
