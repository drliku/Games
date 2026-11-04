"use client";

import { Component, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { ButtonLink, Button } from "@/components/ui/Button";

/**
 * Last line of defence: if a page throws, show a recoverable message instead
 * of a blank screen. Saved progress lives in storage and is never affected.
 */
export class PageErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error("Chess Academy page error:", error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="grid min-h-[60vh] place-items-center px-4 py-10">
        <div className="w-full max-w-md rounded-3xl border border-line bg-surface p-8 text-center shadow-card">
          <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-danger-soft text-danger">
            <AlertTriangle className="size-7" />
          </div>
          <h1 className="font-display text-2xl text-ink">Something went wrong</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">
            This page hit an unexpected problem. Your progress is safe. Try again, or head back to the learning map.
          </p>
          <div className="mt-6 grid gap-2.5">
            <Button size="lg" fullWidth onClick={() => this.setState({ error: null })}>
              Try again
            </Button>
            <ButtonLink href="/learn" variant="secondary" size="lg" fullWidth>
              Back to Learning Map
            </ButtonLink>
          </div>
        </div>
      </div>
    );
  }
}
