import { useEffect, useRef, type RefObject } from 'react'

/**
 * Calls `onLeave` when the referenced section scrolls fully out of view, or
 * when the page is hidden/unloaded. Used to wipe typed example passwords so
 * they don't linger in memory or on screen longer than necessary.
 */
export function useClearOnLeave(ref: RefObject<HTMLElement | null>, onLeave: () => void, active: boolean) {
  const cb = useRef(onLeave)
  cb.current = onLeave

  useEffect(() => {
    if (!active) return
    const el = ref.current
    let observer: IntersectionObserver | null = null
    if (el && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) if (!entry.isIntersecting) cb.current()
        },
        { threshold: 0 },
      )
      observer.observe(el)
    }
    const onPageHide = () => cb.current()
    window.addEventListener('pagehide', onPageHide)
    return () => {
      observer?.disconnect()
      window.removeEventListener('pagehide', onPageHide)
    }
  }, [ref, active])
}
