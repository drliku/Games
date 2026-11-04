"use client";

import { Component, type ReactNode } from "react";

/**
 * react-chessboard throws "Square width not found" from its move animation when
 * the board can't be measured (e.g. its frame is hidden mid-animation). The
 * position itself is fine, so remount the board (without animations) instead
 * of letting the error take down the page.
 */
export class BoardErrorBoundary extends Component<
  { children: (recovered: boolean, key: number) => ReactNode },
  { key: number }
> {
  state = { key: 0 };

  static getDerivedStateFromError() {
    // A new key remounts the board from scratch.
    return { key: Date.now() };
  }

  render() {
    return this.props.children(this.state.key !== 0, this.state.key);
  }
}
