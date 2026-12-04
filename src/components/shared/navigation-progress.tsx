'use client'

import * as React from 'react'
import { usePathname, useSearchParams } from 'next/navigation'

/**
 * Lightweight zero-dependency top navigation progress bar.
 * Fires immediately (0ms) when any internal link is clicked and finishes on route commit,
 * eliminating the perceived "dead click" delay during server component transitions.
 */
export function NavigationProgress() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [visible, setVisible] = React.useState(false)
  const [progress, setProgress] = React.useState(0)
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null)
  const hideRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimers = React.useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (hideRef.current) {
      clearTimeout(hideRef.current)
      hideRef.current = null
    }
  }, [])

  // Finish bar as soon as route changes
  React.useEffect(() => {
    clearTimers()
    if (visible) {
      setProgress(100)
      hideRef.current = setTimeout(() => {
        setVisible(false)
        setProgress(0)
      }, 180)
    }
    return clearTimers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams])

  // Start bar immediately on internal anchor click
  React.useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return
      }
      const target = e.target as HTMLElement | null
      const anchor = target?.closest('a')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
        return
      }
      if (anchor.target && anchor.target !== '_self') return
      if (anchor.hasAttribute('download')) return

      try {
        const dest = new URL(anchor.href, window.location.href)
        if (dest.origin !== window.location.origin) return
        if (dest.pathname === window.location.pathname && dest.search === window.location.search) {
          return
        }
      } catch {
        return
      }

      clearTimers()
      setVisible(true)
      setProgress(22)
      timerRef.current = setInterval(() => {
        setProgress((prev) => (prev < 88 ? prev + (90 - prev) * 0.18 : prev))
      }, 150)
    }

    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      clearTimers()
    }
  }, [clearTimers])

  if (!visible) return null

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[100] h-[3px] pointer-events-none bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-royal-500 via-royal-600 to-gold-400 shadow-[0_0_8px_rgba(37,99,235,0.65)] transition-all duration-150 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
