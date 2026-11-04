"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { clsx } from "clsx";

/** Accessible modal: focus moves inside, Escape closes, page scroll is locked. */
export function Modal({
  open,
  onClose,
  children,
  label,
  className,
  dismissible = true,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  label: string;
  className?: string;
  dismissible?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = ref.current?.querySelector<HTMLElement>("[data-autofocus], button, a[href]");
    focusable?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && dismissible) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose, dismissible]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
      <div
        className="absolute inset-0 animate-fade-in bg-[#101510]/50 backdrop-blur-[3px]"
        onClick={dismissible ? onClose : undefined}
        aria-hidden
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={clsx(
          "relative max-h-[92dvh] w-full animate-slide-up overflow-y-auto rounded-t-3xl border border-line bg-surface shadow-lift sm:max-w-md sm:animate-pop-in sm:rounded-3xl",
          className,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
