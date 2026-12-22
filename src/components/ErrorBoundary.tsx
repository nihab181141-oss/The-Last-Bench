import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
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
        <div className="min-h-screen bg-[#001F19] tlb-bg-grid-dark text-[#F5F4DC] flex items-center justify-center p-6">
          <div className="max-w-lg w-full tlb-card-dark p-8 sm:p-10 shadow-2xl space-y-5">
            <TlbStackedCrestSvg className="w-20 h-20" />
            <div>
              <span className="tlb-eyebrow-dark">
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>System Notice</span>
              </span>
            </div>
            <h1 className="font-serif font-medium text-3xl sm:text-4xl text-[#FFFFFF] leading-tight">
              Unable to complete this{' '}
              <span className="font-editorial-italic text-[#C8F34A]">action.</span>
            </h1>
            <p className="text-sm text-[#D3E5DC] leading-relaxed">{friendly}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-6 py-3 tlb-btn-primary text-[11px] font-heading font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Reload Platform</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
