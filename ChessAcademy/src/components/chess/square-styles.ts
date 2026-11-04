import type { CSSProperties } from "react";
import type { HighlightMap, HighlightTone, Square } from "@/types/chess";
import type { LegalTarget } from "@/lib/chess/rules";

export type FeedbackTone = "correct" | "legal" | "wrong";

interface Layer {
  tint?: string;
  ring?: string;
  image?: string;
}

const tint = (c: string) => `linear-gradient(${c}, ${c})`;

const TONES: Record<HighlightTone, Layer> = {
  focus: { tint: "rgba(230,185,91,0.55)", ring: "inset 0 0 0 3px rgba(184,138,40,0.95)" },
  target: { tint: "rgba(255,255,255,0.28)", ring: "inset 0 0 0 4px #2E6B45" },
  path: { tint: "rgba(230,185,91,0.42)" },
  blocked: { tint: "rgba(205,92,80,0.42)" },
  capture: { ring: "inset 0 0 0 4px rgba(196,72,60,0.95)", tint: "rgba(205,92,80,0.22)" },
  light: { tint: "rgba(149,117,205,0.40)" },
  dark: { tint: "rgba(149,117,205,0.55)" },
};

const FEEDBACK: Record<FeedbackTone, Layer> = {
  correct: { tint: "rgba(100,168,120,0.85)", ring: "inset 0 0 0 3px #3E8A57" },
  legal: { tint: "rgba(230,185,91,0.7)" },
  wrong: { tint: "rgba(205,92,80,0.65)" },
};

const DOT = "radial-gradient(circle, rgba(32,39,32,0.30) 0 18%, transparent 19%)";
const CAPTURE_RING = "radial-gradient(circle, transparent 0 62%, rgba(32,39,32,0.32) 63% 74%, transparent 75%)";

export interface SquareStyleInput {
  highlights?: HighlightMap;
  selected?: Square | null;
  legalTargets?: LegalTarget[];
  lastMove?: { from: Square; to: Square } | null;
  feedback?: { square: Square; tone: FeedbackTone } | null;
  hover?: Square | null;
}

/**
 * Builds react-chessboard squareStyles. The library replaces a square's base
 * style with these, so colours are layered with background-image gradients to
 * keep the light/dark square colour underneath.
 */
export function buildSquareStyles(input: SquareStyleInput): Record<string, CSSProperties> {
  const layers = new Map<Square, Layer[]>();
  const add = (sq: Square, layer: Layer) => layers.set(sq, [...(layers.get(sq) ?? []), layer]);

  if (input.lastMove) {
    add(input.lastMove.from, { tint: "rgba(230,185,91,0.32)" });
    add(input.lastMove.to, { tint: "rgba(230,185,91,0.42)" });
  }
  for (const [sq, tone] of Object.entries(input.highlights ?? {}) as [Square, HighlightTone][]) add(sq, TONES[tone]);
  if (input.selected) add(input.selected, { tint: "rgba(230,185,91,0.7)" });
  for (const t of input.legalTargets ?? []) add(t.to, { image: t.capture ? CAPTURE_RING : DOT });
  if (input.feedback) add(input.feedback.square, FEEDBACK[input.feedback.tone]);

  const styles: Record<string, CSSProperties> = {};
  for (const [sq, list] of layers) {
    // Later layers sit on top; CSS paints the first background-image on top.
    const images = list
      .slice()
      .reverse()
      .flatMap((l) => [l.image, l.tint ? tint(l.tint) : undefined])
      .filter(Boolean);
    const rings = list.map((l) => l.ring).filter(Boolean);
    styles[sq] = {
      backgroundImage: images.join(", "),
      boxShadow: rings.length ? rings.join(", ") : undefined,
      transition: "background-image 150ms ease, box-shadow 150ms ease",
    };
  }
  return styles;
}
