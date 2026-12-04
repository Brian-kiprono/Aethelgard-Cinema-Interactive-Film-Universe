import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application boundary caught error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage) as { error?: string; path?: string; operationType?: string };
        if (parsed.error && parsed.operationType) {
          friendlyMessage = `Cloud sync permission error (${parsed.operationType} on ${parsed.path || 'record'}): ${parsed.error}`;
        }
      } catch {
        // Plain error message
      }

      return (
        <div className="min-h-screen bg-[#090A0D] text-[#F2EFE9] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-[#111318] border border-white/10 rounded-xl p-8 space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#D49B4B]">Recovery Notice</p>
            <h1 className="font-display text-3xl font-semibold">Viewport or Data Interruption</h1>
            <p className="text-sm text-[#A1A7B3] leading-relaxed">{friendlyMessage}</p>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded-lg bg-[#D49B4B] text-[#090A0D] text-sm font-semibold hover:bg-[#E2AD63] transition-colors cursor-pointer"
              >
                Reload Experience
              </button>
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, errorMessage: '' })}
                className="px-5 py-2.5 rounded-lg border border-white/15 text-sm font-medium text-[#F2EFE9] hover:bg-white/5 transition-colors cursor-pointer"
              >
                Return to Stage
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
