import type { ReactNode, Ref } from 'react'

interface SectionProps {
  id: string
  title: string
  intro?: ReactNode
  children: ReactNode
  sectionRef?: Ref<HTMLElement>
}

/** A section heading styled after the logo: a coral bar beside the Brain-face title. */
export function Section({ id, title, intro, children, sectionRef }: SectionProps) {
  const headingId = `${id}-heading`
  return (
    <section id={id} ref={sectionRef} aria-labelledby={headingId} className="scroll-mt-6 py-12 sm:py-16">
      <header className="mb-6 max-w-2xl sm:mb-8">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="h-1 w-8 shrink-0 bg-coral sm:w-10" />
          <h2 id={headingId} className="text-[2rem] text-navy sm:text-[2.75rem]">
            {title}
          </h2>
        </div>
        {intro && <p className="mt-3 text-muted sm:text-lg">{intro}</p>}
      </header>
      {children}
    </section>
  )
}
