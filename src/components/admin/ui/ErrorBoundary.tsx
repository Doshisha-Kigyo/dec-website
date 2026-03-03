import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  showDetails: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, showDetails: false };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, showDetails: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[400px] items-center justify-center p-8">
          <div className="max-w-md text-center">
            <div className="mb-4 text-5xl text-ink-light/40">!</div>
            <h2 className="mb-2 font-sans text-lg font-bold text-ink">
              エラーが発生しました
            </h2>
            <p className="mb-6 text-sm text-ink-light">
              予期しないエラーが発生しました。再試行するか、ページを再読み込みしてください。
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                onClick={this.handleRetry}
                className="rounded-lg bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink-light"
                type="button"
              >
                再試行
              </button>
              <button
                onClick={() => window.location.reload()}
                className="rounded-lg border border-ink/10 px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-ink/5"
                type="button"
              >
                ページ再読込
              </button>
            </div>
            {this.state.error && (
              <div className="mt-6">
                <button
                  onClick={() =>
                    this.setState((s) => ({
                      showDetails: !s.showDetails,
                    }))
                  }
                  className="text-xs text-ink-light/60 underline hover:text-ink-light"
                  type="button"
                >
                  {this.state.showDetails ? "詳細を隠す" : "エラー詳細を表示"}
                </button>
                {this.state.showDetails && (
                  <pre className="mt-3 max-h-48 overflow-auto rounded-lg bg-ink/5 p-4 text-left text-xs text-ink-light">
                    {this.state.error.message}
                    {this.state.error.stack && (
                      <>
                        {"\n\n"}
                        {this.state.error.stack}
                      </>
                    )}
                  </pre>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
