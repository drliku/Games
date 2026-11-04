import { clsx } from "clsx";

export function ProgressBar({
  value,
  className,
  tone = "brand",
  label,
  size = "md",
}: {
  /** 0-100 */
  value: number;
  className?: string;
  tone?: "brand" | "gold" | "purple";
  label?: string;
  size?: "sm" | "md" | "lg";
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const color = { brand: "bg-brand", gold: "bg-gold", purple: "bg-purple" }[tone];
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={clsx(
        "w-full overflow-hidden rounded-full bg-muted",
        { sm: "h-1.5", md: "h-2.5", lg: "h-3.5" }[size],
        className,
      )}
    >
      <div
        className={clsx("h-full rounded-full transition-[width] duration-700 ease-out", color)}
        style={{ width: `${clamped}%`, minWidth: clamped > 0 ? 6 : 0 }}
      />
    </div>
  );
}

export function ProgressRing({
  value,
  size = 44,
  stroke = 5,
  children,
  label,
  color = "var(--brand)",
}: {
  value: number;
  size?: number;
  stroke?: number;
  children?: React.ReactNode;
  label?: string;
  color?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (clamped / 100) * c}
          style={{ transition: "stroke-dashoffset 700ms ease-out" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

export function formatPercent(value: number): string {
  if (value > 0 && value < 1) return "<1%";
  return `${Math.round(value)}%`;
}
