import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

export type ThemeMode = 'claro' | 'noche' | 'auto'
const KEY = 'libreria:theme'

interface Ctx {
  mode: ThemeMode
  dark: boolean
  setMode: (m: ThemeMode) => void
  toggle: () => void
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
  const toggle = useCallback(() => setMode(dark ? 'claro' : 'noche'), [dark, setMode])

  const value = useMemo(() => ({ mode, dark, setMode, toggle }), [mode, dark, setMode, toggle])
  return <ThemeCtx value={value}>{children}</ThemeCtx>
}

export function useTheme(): Ctx {
  const c = use(ThemeCtx)
  if (!c) throw new Error('useTheme debe usarse dentro de ThemeProvider')
  return c
}
