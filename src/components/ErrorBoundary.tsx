import { Component, type ErrorInfo, type ReactNode } from 'react';
import { getPortraitById } from '../config/portraits';

interface ErrorBoundaryProps {
  readonly children: ReactNode;
}

interface ErrorBoundaryState {
  readonly hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('HER.exe runtime recovery:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      const initialPortrait = getPortraitById('photo-01');
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#050505] p-6 text-center text-[#F2F0EA]">
          <img
            src={initialPortrait.path}
            alt={initialPortrait.title}
            className="max-h-[65dvh] w-auto max-w-full object-contain"
          />
          <p className="font-editorial text-xl">HER.exe</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="font-mono-tech cursor-pointer border border-[#292929] px-4 py-2 text-xs uppercase tracking-[0.18em]"
          >
            Restore Experience
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

