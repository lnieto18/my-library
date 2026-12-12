import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'

export type ThemeMode = 'claro' | 'noche' | 'auto'
const KEY = 'libreria:theme'

interface Ctx {
  mode: ThemeMode
  dark: boolean
  setMode: (m: ThemeMode) => void
  /** Cambia entre claro y noche; con `origin` anima como un amanecer/atardecer desde ese punto. */
  toggle: (origin?: { x: number; y: number }) => void
}
const ThemeCtx = createContext<Ctx | null>(null)

const readMode = (): ThemeMode => {
  const v = localStorage.getItem(KEY)
  return v === 'claro' || v === 'noche' ? v : 'auto'
}
const systemDark = () => matchMedia('(prefers-color-scheme: dark)').matches

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readMode)
  const [sys, setSys] = useState(systemDark)

  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const on = () => setSys(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  const dark = mode === 'noche' || (mode === 'auto' && sys)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0B1230' : '#1F3A2E')
  }, [dark])

  const setMode = useCallback((m: ThemeMode) => {
    localStorage.setItem(KEY, m)
    setModeState(m)
  }, [])
  const toggle = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: ThemeMode = dark ? 'claro' : 'noche'
      const apply = () => {
        flushSync(() => setMode(next))
        document.documentElement.classList.toggle('dark', next === 'noche')
      }
      const vt = (document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }).startViewTransition
      if (!vt || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply()
      const x = origin?.x ?? innerWidth / 2
      const y = origin?.y ?? 0
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
      const t = vt.call(document, apply)
      t.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 900, easing: 'cubic-bezier(.65,.05,.25,1)', pseudoElement: '::view-transition-new(root)' },
        )
      }).catch(() => {})
    },
    [dark, setMode],
  )

  const value = useMemo(() => ({ mode, dark, setMode, toggle }), [mode, dark, setMode, toggle])
  return <ThemeCtx value={value}>{children}</ThemeCtx>
}

export function useTheme(): Ctx {
  const c = use(ThemeCtx)
  if (!c) throw new Error('useTheme debe usarse dentro de ThemeProvider')
  return c
}
