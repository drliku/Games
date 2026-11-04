import { Check, Clock, Lock, Play } from "lucide-react";

const ITEMS = [
  { label: "Completed", icon: Check, className: "bg-success text-white" },
  { label: "Up next", icon: Play, className: "bg-brand text-white" },
  { label: "Locked", icon: Lock, className: "bg-muted text-ink-faint" },
  { label: "Coming soon", icon: Clock, className: "border-2 border-dashed border-line-strong text-ink-faint" },
];

export function MapLegend() {
  return (
    <ul className="mb-8 flex flex-wrap gap-x-5 gap-y-2" aria-label="Map legend">
      {ITEMS.map(({ label, icon: Icon, className }) => (
        <li key={label} className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink-soft">
          <span className={`grid size-6 place-items-center rounded-full ${className}`}>
            <Icon className="size-3" strokeWidth={3} />
          </span>
          {label}
        </li>
      ))}
    </ul>
  );
}
