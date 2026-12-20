import {Component, ErrorInfo, ReactNode} from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Cinemovies ErrorBoundary caught:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#08080A] px-6 text-center text-[#F4F3EF]">
          <h1 className="font-display text-2xl font-bold tracking-tight">
            Something went wrong
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#9E9DA8]">
            We hit a problem loading your Cinemovies library. Please reload the page and try again.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex h-10 cursor-pointer items-center rounded-md bg-[#E03131] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#C92A2A]"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
