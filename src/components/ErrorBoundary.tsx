import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('Portfolio render error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#0D0D0D] px-6 text-center text-[#F1E9D8]">
          <p className="font-serif text-2xl">Something unexpected interrupted the view.</p>
          <p className="mt-3 max-w-md text-sm text-[#AAA49A]">
            Reload the page to restore Soma Roy&apos;s portfolio experience.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 border border-[#F1E9D8]/40 px-6 py-2.5 text-xs tracking-[0.2em] uppercase text-[#F1E9D8] transition-colors hover:border-[#C63225] hover:bg-[#C63225]/15"
          >
            Reload Portfolio
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}
