import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyDetail = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message);
        if (parsed && parsed.error) {
          friendlyDetail = `${parsed.error} (${parsed.operationType} on ${parsed.path || 'database'})`;
        }
      } catch {
        // Keep raw message if not JSON
      }

      return (
        <div className="min-h-screen bg-surface-container-lowest text-on-surface flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface-container-low border border-outline-variant rounded-xl p-6 space-y-4">
            <div className="w-11 h-11 rounded-lg bg-error-container/40 border border-error/40 text-error flex items-center justify-center">
              <span className="material-symbols-outlined">error</span>
            </div>
            <div>
              <h1 className="text-[20px] font-semibold text-on-surface">
                Studio Session Interrupted
              </h1>
              <p className="text-[13px] text-on-surface-variant mt-1.5 break-words">
                {friendlyDetail}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full py-2.5 px-4 rounded-lg bg-primary-container text-on-primary-container text-[14px] font-semibold hover:bg-primary transition-colors"
            >
              Reload Studio Portal
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
