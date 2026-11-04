"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { Logo } from "./Logo";
import { NAV_ITEMS, isActive } from "./nav-items";
import { TopBar } from "./TopBar";
import { BRAND_LOGO_SRC } from "@/lib/brand-assets";
import { PageErrorBoundary } from "./PageErrorBoundary";

/**
 * Persistent navigation: sidebar on desktop (icon rail on tablet), bottom bar
 * on mobile. Lesson pages use a focused, full-width layout with their own header.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const focused = pathname.startsWith("/lesson/");

  if (focused) {
    return (
      <div className="min-h-dvh">
        <PageErrorBoundary key={pathname}>{children}</PageErrorBoundary>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <Sidebar pathname={pathname} />
      <div className="md:pl-[76px] lg:pl-[248px]">
        <TopBar />
        <main className="mx-auto w-full max-w-[1180px] px-4 pb-28 pt-6 sm:px-6 md:pb-12 lg:px-10">
          <PageErrorBoundary key={pathname}>{children}</PageErrorBoundary>
        </main>
      </div>
      <MobileNav pathname={pathname} />
    </div>
  );
}

function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[76px] flex-col border-r border-line bg-surface px-3 py-5 md:flex lg:w-[248px] lg:px-4">
      <div className="mb-8 px-1.5">
        <span className="lg:hidden">
          <Logo compact />
        </span>
        <span className="hidden lg:block">
          <Logo />
        </span>
      </div>
      <nav aria-label="Main" className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              title={item.label}
              className={clsx(
                "press group flex h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold",
                active ? "bg-brand-soft text-brand-strong" : "text-ink-soft hover:bg-muted hover:text-ink",
              )}
            >
              <Icon className={clsx("size-[20px] shrink-0", active ? "text-brand" : "text-ink-faint group-hover:text-ink-soft")} strokeWidth={2.2} />
              <span className="hidden lg:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="hidden px-3 lg:block">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-ink-faint">A project by</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BRAND_LOGO_SRC} alt="The Brain Maze" width={826} height={254} className="h-auto w-[150px]" />
        <p className="mt-3 text-xs leading-relaxed text-ink-faint">Progress is saved on this device.</p>
      </div>
    </aside>
  );
}

function MobileNav({ pathname }: { pathname: string }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {NAV_ITEMS.filter((i) => i.mobile).map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold",
                  active ? "text-brand-strong" : "text-ink-faint",
                )}
              >
                <span className={clsx("grid h-7 w-12 place-items-center rounded-full transition-colors", active && "bg-brand-soft")}>
                  <Icon className="size-[20px]" strokeWidth={2.2} />
                </span>
                {item.label === "My Progress" ? "Progress" : item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
