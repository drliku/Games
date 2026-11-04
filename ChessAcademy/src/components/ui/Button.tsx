import Link from "next/link";
import { clsx } from "clsx";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "success";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-brand text-white shadow-[0_2px_0_0_rgb(150_48_36/0.55)] hover:brightness-[0.94] disabled:bg-line-strong disabled:text-ink-faint disabled:shadow-none",
  success:
    "bg-success text-white shadow-[0_2px_0_0_rgb(0_0_0/0.18)] hover:brightness-[0.94] disabled:bg-line-strong disabled:shadow-none",
  secondary:
    "bg-surface text-ink border border-line-strong shadow-[0_2px_0_0_var(--line)] hover:border-brand hover:text-brand-strong disabled:text-ink-faint disabled:hover:border-line-strong",
  ghost: "text-ink-soft hover:bg-muted hover:text-ink disabled:text-ink-faint",
  danger: "bg-danger text-white shadow-[0_2px_0_0_rgb(0_0_0/0.15)] hover:brightness-95",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-xl",
  md: "h-11 px-5 text-[15px] gap-2 rounded-xl",
  lg: "h-13 px-6 text-base gap-2.5 rounded-2xl",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  iconRight?: ReactNode;
  fullWidth?: boolean;
  className?: string;
  children?: ReactNode;
}

function classes({ variant = "primary", size = "md", fullWidth, className }: CommonProps) {
  return clsx(
    "press inline-flex select-none items-center justify-center whitespace-nowrap font-bold tracking-[-0.005em] disabled:cursor-not-allowed",
    VARIANTS[variant],
    SIZES[size],
    fullWidth && "w-full",
    className,
  );
}

export function Button({
  variant,
  size,
  icon,
  iconRight,
  fullWidth,
  className,
  children,
  ...rest
}: CommonProps & Omit<ComponentProps<"button">, "className">) {
  return (
    <button type="button" className={classes({ variant, size, fullWidth, className })} {...rest}>
      {icon}
      {children}
      {iconRight}
    </button>
  );
}

export function ButtonLink({
  href,
  variant,
  size,
  icon,
  iconRight,
  fullWidth,
  className,
  children,
  ...rest
}: CommonProps & { href: string } & Omit<ComponentProps<typeof Link>, "className" | "href">) {
  return (
    <Link href={href} className={classes({ variant, size, fullWidth, className })} {...rest}>
      {icon}
      {children}
      {iconRight}
    </Link>
  );
}
