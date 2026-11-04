import { clsx } from "clsx";
import { Card } from "@/components/ui/Card";

export function StatCard({
  icon,
  label,
  value,
  detail,
  tone = "brand",
  children,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  detail?: React.ReactNode;
  tone?: "brand" | "gold" | "purple" | "orange";
  children?: React.ReactNode;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-center gap-2.5">
        <span
          className={clsx(
            "grid size-8 place-items-center rounded-lg",
            tone === "brand" && "bg-brand-soft text-brand",
            tone === "gold" && "bg-gold-soft text-gold-strong",
            tone === "purple" && "bg-purple-soft text-purple",
            tone === "orange" && "bg-[#E07B39]/12 text-[#E07B39]",
          )}
        >
          {icon}
        </span>
        <span className="text-[13px] font-bold text-ink-soft">{label}</span>
      </div>
      <p className="mt-3 text-[26px] font-extrabold leading-none tracking-tight text-ink">{value}</p>
      {detail && <p className="mt-1.5 text-xs font-semibold text-ink-faint">{detail}</p>}
      {children}
    </Card>
  );
}
