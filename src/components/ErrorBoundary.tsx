import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendly = 'Something interrupted this request. Please refresh or try again.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.error) {
          friendly = `Database access notice (${parsed.operationType}): ${parsed.error}`;
        }
      } catch {
        friendly = this.state.errorMessage;
      }

      return (
        <div className="min-h-screen bg-[#FAF9F6] text-zinc-900 flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-zinc-200 rounded-xl p-8">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500 mb-2">
              System Notice
            </p>
            <h1 className="text-2xl font-semibold tracking-tight mb-3">
              Unable to complete this action
            </h1>
            <p className="text-sm text-zinc-600 leading-relaxed mb-6">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-[#0E4D37] text-white text-sm font-medium rounded-lg hover:bg-[#0B3D2C] transition-colors"
            >
              Reload Platform
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
