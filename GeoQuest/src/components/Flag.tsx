/** Real flag artwork from the `flag-icons` package (SVG, 4:3). */
export function Flag({ code, className = "", title }: { code: string; className?: string; title?: string }) {
  return (
    <span className={`flag-frame block overflow-hidden ${className}`} role={title ? "img" : undefined} aria-label={title} title={title}>
      <span className={`fi fi-${code.toLowerCase()}`} />
    </span>
  );
}
