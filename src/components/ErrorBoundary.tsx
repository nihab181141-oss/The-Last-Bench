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
        <div className="min-h-screen bg-[#001F19] text-[#F5F4DC] flex items-center justify-center p-6">
          <div className="max-w-lg w-full rounded-[6px] bg-[#063D30] border border-[#C8F34A]/25 p-8 sm:p-10 shadow-2xl space-y-4">
            <TlbStackedCrestSvg className="w-16 h-16" />
            <p className="font-heading text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C8F34A]">
              System Notice
            </p>
            <h1 className="font-serif font-medium text-3xl text-[#FFFFFF] leading-tight">
              Unable to complete this action
            </h1>
            <p className="text-sm text-[#D3E5DC] leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.16em] rounded-[3px] cursor-pointer"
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
