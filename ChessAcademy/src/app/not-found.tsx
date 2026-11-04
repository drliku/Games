import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-brand">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink">This square is empty</h1>
        <p className="mt-2 text-ink-soft">We couldn&apos;t find the page you were looking for.</p>
        <div className="mt-6 flex justify-center gap-3">
          <ButtonLink href="/">Go home</ButtonLink>
          <ButtonLink href="/learn" variant="secondary">
            Learning map
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
