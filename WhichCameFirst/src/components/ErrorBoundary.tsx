import { Component, type ReactNode } from 'react';

interface State {
  failed: boolean;
}

/** Last line of defence: if anything throws, offer a fresh start instead of a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  private restart = () => {
    try {
      window.localStorage.removeItem('wcf:game');
    } catch {
      /* ignore */
    }
    window.location.reload();
  };

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-display text-3xl font-semibold">Something went wrong</h1>
        <p className="text-ink-soft dark:text-ink-softdark">Your saved round couldn't be loaded. Let's start a fresh one.</p>
        <button type="button" onClick={this.restart} className="btn-primary">
          Start fresh
        </button>
      </main>
    );
  }
}
