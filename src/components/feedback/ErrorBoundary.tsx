import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  fallbackTitle?: string;
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-xl border border-slate-700/60 bg-[#0B1524] p-8 text-center"
        >
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg border border-orange-500/30 bg-orange-500/10 text-orange-400">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-slate-100">
            {this.props.fallbackTitle || 'Module Unavailable'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            {this.state.message}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#101D30] px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-teal-400/50 hover:text-white"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reload Module
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
