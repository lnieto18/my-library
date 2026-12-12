import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Icon } from './Icon'

export type Tone = 'peach' | 'mint' | 'lilac' | 'butter'
export const toneClass: Record<Tone, string> = {
  peach: 'bg-peach text-peach-fg',
  mint: 'bg-mint text-mint-fg',
  lilac: 'bg-lilac text-lilac-fg',
  butter: 'bg-butter text-butter-fg',
}
export const toneRing: Record<Tone, string> = {
  peach: 'ring-peach-fg',
  mint: 'ring-mint-fg',
  lilac: 'ring-lilac-fg',
  butter: 'ring-butter-fg',
}

export function Chip({ tone, children, className = '' }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tone ? toneClass[tone] : 'bg-surface text-ink'} ${className}`}>
      {children}
    </span>
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'accent' | 'brand' | 'soft' | 'ghost' | 'danger' }
const variants = {
  accent: 'bg-accent text-white',
  brand: 'bg-brand text-white',
  soft: 'bg-surface text-ink',
  ghost: 'text-muted',
  danger: 'text-[#a63a2b] dark:text-[#f2a193]',
}
export function Button({ variant = 'brand', className = '', ...p }: BtnProps) {
  return (
    <button
      type="button"
      {...p}
      className={`inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    />
  )
}

export function IconButton({ label, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...p}
      className={`inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface text-ink transition active:scale-95 ${className}`}
    />
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const titleId = useId()
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])
  return (
    <div className="fade-in fixed inset-0 z-50 flex items-end justify-center bg-[#0b1230]/55 md:items-center md:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="sheet-in flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-[28px] bg-bg shadow-2xl outline-none md:max-h-[88dvh] md:max-w-xl md:rounded-[28px]"
      >
        <div className="flex items-center justify-between gap-3 px-5 pt-4 pb-2 md:px-7 md:pt-6">
          <h2 id={titleId} className="font-display text-2xl font-medium tracking-tight">
            {title}
          </h2>
          <IconButton label="Cerrar" onClick={onClose}>
            <Icon name="x" size={18} />
          </IconButton>
        </div>
        <div className="overflow-y-auto px-5 pt-2 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:px-7 md:pb-7">{children}</div>
      </div>
    </div>
  )
}
