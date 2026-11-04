import { AnimatePresence, motion } from 'framer-motion'
import { Info } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface TooltipProps {
  /** Short name of the concept, used for the button's accessible label. */
  label: string
  children: ReactNode
  className?: string
}

/**
 * Educational tooltip that works with mouse (hover), keyboard (focus, Esc)
 * and touch (tap to toggle, tap outside to close).
 */
export function Tooltip({ label, children, className }: TooltipProps) {
  const [open, setOpen] = useState(false)
  const [align, setAlign] = useState<'center' | 'left' | 'right'>('center')
  const id = useId()
  const wrapRef = useRef<HTMLSpanElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  const show = () => {
    const rect = btnRef.current?.getBoundingClientRect()
    if (rect) {
      const room = 150
      if (rect.left < room) setAlign('left')
      else if (window.innerWidth - rect.right < room) setAlign('right')
      else setAlign('center')
    }
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <span
      ref={wrapRef}
      className={cn('relative inline-flex align-middle', className)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
    >
      <button
        ref={btnRef}
        type="button"
        aria-label={`What is ${label}?`}
        aria-describedby={open ? id : undefined}
        aria-expanded={open}
        onClick={() => (open ? setOpen(false) : show())}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && show()}
        onBlur={() => setOpen(false)}
        className="grid size-7 place-items-center rounded-full text-faint transition-colors hover:text-navy"
      >
        <Info className="size-4" aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            role="tooltip"
            id={id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className={cn(
              'absolute bottom-full z-40 mb-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl bg-navy p-3 text-left font-sans text-[0.875rem] leading-relaxed font-normal tracking-normal normal-case text-white shadow-xl shadow-navy/20',
              align === 'center' && 'left-1/2 -translate-x-1/2',
              align === 'left' && 'left-0',
              align === 'right' && 'right-0',
            )}
          >
            {children}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
