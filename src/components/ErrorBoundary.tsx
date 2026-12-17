import React from 'react';
import { TlbStackedCrestSvg } from './TlbStackedCrestSvg';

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
        <div className="min-h-screen bg-[#F2FBF6] text-[#0F1A16] flex items-center justify-center p-6">
          <div className="max-w-lg w-full tlb-card p-8">
            <TlbStackedCrestSvg className="w-10 h-10 text-[#073D30] mb-4" />
            <p className="font-ethnocentric text-[10px] uppercase tracking-[0.14em] text-[#4D5E57] mb-2">
              System Notice
            </p>
            <h1 className="font-bauhaus uppercase text-2xl text-[#0F1A16] mb-3">
              Unable to complete this action
            </h1>
            <p className="text-sm text-[#4D5E57] leading-relaxed mb-6">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 tlb-btn-primary text-xs font-newmotor font-bold uppercase tracking-wider rounded-full cursor-pointer"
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
