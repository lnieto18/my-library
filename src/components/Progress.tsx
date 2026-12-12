import { useId, useState } from 'react'
import type { Book, Lectura } from '../types'
import { LECTURA_LABEL } from '../types'
import { progressOf, withLectura, withPagina, withPaginas, withPorcentaje } from '../lib/progress'
import { Icon } from './Icon'

export function ProgressBar({ value, className = '' }: { value: number; className?: string }) {
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-track ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label="Avance de lectura">
      <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${value}%` }} />
    </div>
  )
}

const TONE: Record<Lectura, string> = {
  porleer: 'bg-peach text-peach-fg ring-peach-fg',
  leyendo: 'bg-lilac text-lilac-fg ring-lilac-fg',
  leido: 'bg-mint text-mint-fg ring-mint-fg',
}

export function LecturaSelector({ value, onChange }: { value: Lectura; onChange: (l: Lectura) => void }) {
  return (
    <div role="group" aria-label="Estado de lectura" className="grid w-full grid-cols-3 gap-2">
      {(['porleer', 'leyendo', 'leido'] as Lectura[]).map((l) => {
        const on = value === l
        return (
          <button key={l} type="button" aria-pressed={on} onClick={() => onChange(l)} className={`flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-2 text-[14px] font-semibold transition ${on ? `${TONE[l]} ring-2` : 'bg-surface text-muted'}`}>
            {on && <Icon name="check" size={14} strokeWidth={3} />}
            {LECTURA_LABEL[l]}
          </button>
        )
      })}
    </div>
  )
}

const num = (v: string): number | null => (v.trim() === '' ? null : Number(v))
const field = 'min-h-11 w-full rounded-xl border-0 bg-bg px-3 text-[15px]'

/** Editor del avance: en páginas (con el total) o en porcentaje. */
export function ProgressEditor({ book, onChange }: { book: Book; onChange: (patch: Partial<Book>) => void }) {
  const [mode, setMode] = useState<'paginas' | 'porcentaje'>('paginas')
  const id = useId()
  const pct = progressOf(book)
  const apply = (next: ReturnType<typeof withPagina>) => onChange({ lectura: next.lectura, paginas: next.paginas, pagina: next.pagina, porcentaje: next.porcentaje })
  const usePages = mode === 'paginas' && book.paginas

  return (
    <section className="flex w-full flex-col gap-3 rounded-2xl bg-lilac p-4 text-left text-lilac-fg" aria-label="Progreso de lectura">
      <div className="flex items-center justify-between">
        <h4 className="text-[15px] font-semibold">Tu avance</h4>
        <p className="font-display text-2xl font-medium">{pct}%</p>
      </div>
      <ProgressBar value={pct} className="bg-bg/60" />

      <div className="grid grid-cols-2 gap-1 rounded-xl bg-bg/50 p-1" role="group" aria-label="Medir avance en">
        {(['paginas', 'porcentaje'] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`min-h-9 cursor-pointer rounded-lg text-[13px] font-semibold ${mode === m ? 'bg-surface text-ink' : 'opacity-80'}`}>
            {m === 'paginas' ? 'Páginas' : 'Porcentaje'}
          </button>
        ))}
      </div>

      {mode === 'paginas' ? (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-t`} className="text-[12px] font-semibold">Páginas totales</label>
              <input id={`${id}-t`} className={`${field} text-ink`} type="number" inputMode="numeric" min={1} placeholder="Ej. 320" value={book.paginas ?? ''} onChange={(e) => apply(withPaginas(book, num(e.target.value)))} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-p`} className="text-[12px] font-semibold">Página actual</label>
              <input id={`${id}-p`} className={`${field} text-ink disabled:opacity-50`} type="number" inputMode="numeric" min={0} max={book.paginas ?? undefined} disabled={!book.paginas} placeholder="0" value={book.pagina ?? ''} onChange={(e) => apply(withPagina(book, num(e.target.value) ?? 0))} />
            </div>
          </div>
          {usePages ? (
            <>
              <label htmlFor={`${id}-r`} className="sr-only">Página actual</label>
              <input id={`${id}-r`} type="range" min={0} max={book.paginas ?? 0} value={book.pagina ?? 0} onChange={(e) => apply(withPagina(book, Number(e.target.value)))} className="w-full accent-[var(--accent)]" />
              <div className="flex gap-2">
                {[10, 25, 50].map((n) => (
                  <button key={n} type="button" onClick={() => apply(withPagina(book, (book.pagina ?? 0) + n))} className="min-h-10 flex-1 cursor-pointer rounded-xl bg-surface text-[13px] font-semibold text-ink">
                    +{n} págs
                  </button>
                ))}
              </div>
              <p className="text-[12px]">{book.pagina ?? 0} de {book.paginas} páginas · te faltan {Math.max(0, (book.paginas ?? 0) - (book.pagina ?? 0))}</p>
            </>
          ) : (
            <p className="text-[12px]">Escribe las páginas totales del libro para ir contando por página.</p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <label htmlFor={`${id}-pc`} className="sr-only">Porcentaje leído</label>
          <input id={`${id}-pc`} type="range" min={0} max={100} step={1} value={pct} onChange={(e) => apply(withPorcentaje(book, Number(e.target.value)))} className="w-full accent-[var(--accent)]" />
          <div className="flex gap-2">
            {[-10, 10, 25].map((n) => (
              <button key={n} type="button" onClick={() => apply(withPorcentaje(book, pct + n))} className="min-h-10 flex-1 cursor-pointer rounded-xl bg-surface text-[13px] font-semibold text-ink">
                {n > 0 ? '+' : ''}{n}%
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export { withLectura }
