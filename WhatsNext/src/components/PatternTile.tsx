import { useId, type SVGProps } from "react";
import { motion } from "framer-motion";
import type { ColorName, PatternElement, ShapeElement, ShapeKind } from "../types/puzzle";
import { SHAPE_NAMES } from "../generators/shapePatterns";

// ---------------------------------------------------------------------------
// Colors (with letter glyphs so color puzzles never rely on hue alone)

export const COLOR_SHADES: Record<ColorName, string[]> = {
  red: ["#FECACA", "#F87171", "#E5484D", "#B91C1C", "#7F1D1D"],
  blue: ["#BFDBFE", "#60A5FA", "#3B82F6", "#1D4ED8", "#1E3A8A"],
  green: ["#BBF7D0", "#4ADE80", "#22C55E", "#15803D", "#14532D"],
  yellow: ["#FEF08A", "#FDE047", "#EAB308", "#A16207", "#713F12"],
  purple: ["#E9D5FF", "#C084FC", "#A855F7", "#7E22CE", "#581C87"],
  orange: ["#FED7AA", "#FB923C", "#F97316", "#C2410C", "#7C2D12"],
};

const COLOR_GLYPH: Record<ColorName, string> = {
  red: "R",
  blue: "B",
  green: "G",
  yellow: "Y",
  purple: "P",
  orange: "O",
};

/** Colors whose mid shade needs dark text for contrast. */
const LIGHT_BASE: ColorName[] = ["green", "yellow", "orange"];

// ---------------------------------------------------------------------------
// Accessible descriptions

const DIRS = ["up", "up-right", "right", "down-right", "down", "down-left", "left", "up-left"];
const SHADE_WORDS = ["very light", "light", "medium", "dark", "very dark"];

export function describeElement(el: PatternElement): string {
  switch (el.kind) {
    case "number":
      return String(el.value);
    case "letter":
      return el.value;
    case "shape": {
      const name = SHAPE_NAMES[el.shape];
      const fill = el.fill === "half" ? "half-filled" : el.fill === "solid" ? "filled" : "outlined";
      const rot = el.rotation % 360 ? `, rotated ${((el.rotation % 360) + 360) % 360}°` : "";
      return `${el.count > 1 ? `${el.count} ` : ""}${fill} ${name}${el.count > 1 ? "s" : ""}${rot}`;
    }
    case "color":
      return el.shade === undefined ? el.color : `${SHADE_WORDS[el.shade]} ${el.color}`;
    case "arrow":
      return `arrow pointing ${DIRS[Math.round((((el.rotation % 360) + 360) % 360) / 45) % 8]}`;
    case "dots":
      return `${el.count} dot${el.count === 1 ? "" : "s"}`;
    case "grid":
      return `${el.size}×${el.size} grid with ${el.cells.length} filled square${el.cells.length === 1 ? "" : "s"} (positions ${el.cells
        .map((c) => c + 1)
        .join(", ")})`;
  }
}

// ---------------------------------------------------------------------------
// Shape geometry (100 × 100 viewBox)

function polygonPoints(n: number, offsetDeg: number, r = 36, cx = 50, cy = 50) {
  return Array.from({ length: n }, (_, i) => {
    const a = ((offsetDeg + (360 / n) * i) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

function starPoints(cx = 50, cy = 52, outer = 38, inner = 16) {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const a = ((-90 + 36 * i) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

const SIDES: Partial<Record<ShapeKind, number>> = {
  triangle: 3,
  square: 4,
  pentagon: 5,
  hexagon: 6,
  heptagon: 7,
  octagon: 8,
};

function ShapePath({ shape, ...props }: { shape: ShapeKind } & SVGProps<SVGElement>) {
  const p = props as SVGProps<SVGPolygonElement>;
  if (shape === "circle") return <circle cx={50} cy={50} r={34} {...(props as SVGProps<SVGCircleElement>)} />;
  if (shape === "semicircle") return <path d="M14 64 A36 36 0 0 1 86 64 Z" {...(props as SVGProps<SVGPathElement>)} />;
  if (shape === "rightTriangle") return <polygon points="22,20 22,80 80,80" {...p} />;
  if (shape === "star") return <polygon points={starPoints()} {...p} />;
  if (shape === "diamond") return <polygon points={polygonPoints(4, -90, 38)} {...p} />;
  const n = SIDES[shape] ?? 4;
  if (n === 3) return <polygon points={polygonPoints(3, -90, 40, 50, 57)} {...p} />;
  const offset = n % 2 === 0 ? -90 + 180 / n : -90;
  const r = n === 4 ? 40 : 38;
  return <polygon points={polygonPoints(n, offset, r, 50, n % 2 ? 53 : 50)} {...p} />;
}

const COUNT_LAYOUT: Record<number, { s: number; at: [number, number][] }> = {
  1: { s: 1, at: [[50, 50]] },
  2: { s: 0.46, at: [[27, 50], [73, 50]] },
  3: { s: 0.44, at: [[50, 27], [27, 73], [73, 73]] },
  4: { s: 0.44, at: [[27, 27], [73, 27], [27, 73], [73, 73]] },
  5: { s: 0.36, at: [[22, 22], [78, 22], [50, 50], [22, 78], [78, 78]] },
  6: { s: 0.32, at: [[19, 32], [50, 32], [81, 32], [19, 68], [50, 68], [81, 68]] },
};

function ShapeGraphic({ el }: { el: ShapeElement }) {
  const clipId = useId();
  const layout = COUNT_LAYOUT[el.count] ?? COUNT_LAYOUT[1];
  const stroke = layout.s === 1 ? 6 : 3.6 / layout.s;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="0" width="50" height="100" />
        </clipPath>
      </defs>
      {layout.at.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${layout.s}) translate(-50 -50)`}>
          <g transform={`rotate(${el.rotation} 50 50)`}>
            {el.fill === "half" && (
              <ShapePath shape={el.shape} fill="currentColor" stroke="none" clipPath={`url(#${clipId})`} />
            )}
            <ShapePath
              shape={el.shape}
              fill={el.fill === "solid" ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth={stroke}
              strokeLinejoin="round"
            />
          </g>
        </g>
      ))}
    </svg>
  );
}

const PIPS: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
  7: [0, 2, 3, 4, 5, 6, 8],
  8: [0, 1, 2, 3, 5, 6, 7, 8],
  9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
};

function TextGraphic({ text }: { text: string }) {
  const size = [0, 58, 52, 40, 31, 25, 21][Math.min(text.length, 6)];
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <text
        x="50"
        y="52"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={size}
        fontWeight={600}
        className="fill-current font-display"
      >
        {text}
      </text>
    </svg>
  );
}

/** The bare graphic for an element, sized to fill its container. */
export function ElementGraphic({ el }: { el: PatternElement }) {
  switch (el.kind) {
    case "number":
      return <TextGraphic text={String(el.value)} />;
    case "letter":
      return <TextGraphic text={el.value} />;
    case "shape":
      return <ShapeGraphic el={el} />;
    case "arrow":
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
          <g transform={`rotate(${el.rotation} 50 50)`} stroke="currentColor" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
            <path d="M50 84 V20" />
            <path d="M27 42 L50 19 L73 42" />
          </g>
        </svg>
      );
    case "dots":
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
          {(PIPS[el.count] ?? []).map((p) => (
            <circle key={p} cx={22 + (p % 3) * 28} cy={22 + Math.floor(p / 3) * 28} r={9} fill="currentColor" />
          ))}
        </svg>
      );
    case "grid": {
      const gap = 5;
      const cell = (84 - gap * (el.size - 1)) / el.size;
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
          {Array.from({ length: el.size * el.size }, (_, i) => {
            const filled = el.cells.includes(i);
            return (
              <rect
                key={i}
                x={8 + (i % el.size) * (cell + gap)}
                y={8 + Math.floor(i / el.size) * (cell + gap)}
                width={cell}
                height={cell}
                rx={5}
                fill={filled ? "currentColor" : "none"}
                stroke="currentColor"
                strokeOpacity={filled ? 1 : 0.28}
                strokeWidth={3}
              />
            );
          })}
        </svg>
      );
    }
    case "color": {
      const shades = COLOR_SHADES[el.color];
      const shade = el.shade ?? 2;
      const darkText = shade <= 1 || (shade === 2 && LIGHT_BASE.includes(el.color));
      const textColor = darkText ? "#18181B" : "#FFFFFF";
      return (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
          <rect x="6" y="6" width="88" height="88" rx="18" fill={shades[shade]} stroke="rgba(0,0,0,0.08)" strokeWidth="1.5" />
          <text
            x="50"
            y={el.shade === undefined ? 52 : 44}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={34}
            fontWeight={700}
            fill={textColor}
            className="font-display"
          >
            {COLOR_GLYPH[el.color]}
          </text>
          {el.shade !== undefined &&
            Array.from({ length: el.shade + 1 }, (_, i) => (
              <circle key={i} cx={50 + (i - el.shade! / 2) * 11} cy={76} r={3.6} fill={textColor} />
            ))}
        </svg>
      );
    }
  }
}

interface PatternTileProps {
  el?: PatternElement;
  /** Render the hidden "?" slot. */
  hidden?: boolean;
  /** Reveal state for the hidden slot once solved. */
  revealed?: boolean;
  index?: number;
}

export function PatternTile({ el, hidden, revealed, index = 0 }: PatternTileProps) {
  const isColor = el?.kind === "color";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.05, ease: "easeOut" }}
      className={[
        "relative flex aspect-square w-full items-center justify-center rounded-2xl border transition-colors duration-300",
        hidden && !revealed
          ? "border-dashed border-accent/60 bg-accent-soft/60 text-accent-ink dark:border-accent-dark/60 dark:bg-accent-dark/10 dark:text-accent-dark"
          : hidden && revealed
            ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:border-emerald-400 dark:bg-emerald-400/10 dark:text-emerald-300"
            : "border-zinc-200 bg-white text-ink shadow-soft dark:border-zinc-700/70 dark:bg-zinc-800/70 dark:text-zinc-100",
        isColor && !hidden ? "p-[6%]" : "p-[12%]",
      ].join(" ")}
      role="img"
      aria-label={hidden && !revealed ? "unknown, the answer" : el ? describeElement(el) : ""}
    >
      {hidden && !revealed ? (
        <span className="font-display text-[clamp(1.4rem,6vw,2.6rem)] font-bold leading-none">?</span>
      ) : el ? (
        <motion.div
          key={revealed ? "revealed" : "shown"}
          initial={revealed ? { opacity: 0, scale: 0.85 } : false}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="h-full w-full"
        >
          <ElementGraphic el={el} />
        </motion.div>
      ) : null}
    </motion.div>
  );
}
