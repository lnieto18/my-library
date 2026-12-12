import { useMemo } from 'react'
import type { Book } from '../types'

function top(books: Book[], k: 'autor' | 'pais' | 'editorial', n = 5): [string, number][] {
  const m = new Map<string, number>()
  for (const b of books) {
    const v = b[k]
    if (v) m.set(v, (m.get(v) ?? 0) + 1)
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'es')).slice(0, n)
}

function Ring({ value, total }: { value: number; total: number }) {
  const r = 50
  const c = 2 * Math.PI * r
  const pct = total ? value / total : 0
  return (
    <svg viewBox="0 0 120 120" className="size-28 shrink-0 -rotate-90" role="img" aria-label={`${value} de ${total} leídos`}>
      <circle cx="60" cy="60" r={r} fill="none" strokeWidth="14" className="stroke-track" />
      <circle cx="60" cy="60" r={r} fill="none" strokeWidth="14" strokeLinecap="round" className="stroke-accent" strokeDasharray={`${Math.max(pct * c, pct > 0 ? 0.1 : 0)} ${c}`} />
    </svg>
  )
}

function Bars({ rows, color }: { rows: [string, number][]; color: string }) {
  const max = Math.max(1, ...rows.map((r) => r[1]))
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      {rows.map(([name, n]) => (
        <li key={name} className="flex items-center gap-3 text-[14px]">
          <span className="w-32 shrink-0 truncate">{name}</span>
          <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-track">
            <span className={`block h-full rounded-full ${color}`} style={{ width: `${(n / max) * 100}%` }} />
          </span>
          <span className="w-6 text-right font-semibold">{n}</span>
        </li>
      ))}
    </ul>
  )
}

export function Stats({ books }: { books: Book[] }) {
  const s = useMemo(() => {
    const leidos = books.filter((b) => b.lectura === 'leido').length
    const leyendo = books.filter((b) => b.lectura === 'leyendo').length
    const usados = books.filter((b) => b.estado === 'usado').length
    const years = new Map<number, number>()
    for (const b of books) if (b.anio !== null) years.set(b.anio, (years.get(b.anio) ?? 0) + 1)
    const ys = [...years.keys()]
    const rows: [number, number][] = []
    if (ys.length) for (let y = Math.max(Math.min(...ys), Math.max(...ys) - 11); y <= Math.max(...ys); y++) rows.push([y, years.get(y) ?? 0])
    return { leidos, leyendo, usados, nuevos: books.length - usados, rows, sinAnio: books.filter((b) => b.anio === null).length }
  }, [books])
  const maxY = Math.max(1, ...s.rows.map((r) => r[1]))
  const card = 'rounded-3xl bg-surface p-5'
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className={`${card} flex items-center gap-5 lg:col-span-2`} aria-label="Lectura">
        <Ring value={s.leidos} total={books.length} />
        <div>
          <p className="text-[13px] text-muted">Leídos</p>
          <p className="font-display text-5xl leading-none font-medium text-accent-ink">
            {s.leidos}
            <span className="ml-1.5 text-base font-normal text-muted">de {books.length}</span>
          </p>
          <p className="mt-2 text-[13px] text-muted">{s.leyendo > 0 ? `${s.leyendo} leyendo ahora · ` : ''}Te faltan {books.length - s.leidos - s.leyendo} por empezar. ¡Vas a tu ritmo!</p>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-4 lg:col-span-2">
        <div className="rounded-3xl bg-mint p-4 text-mint-fg">
          <p className="text-[13px] opacity-80">Nuevos</p>
          <p className="font-display text-4xl font-medium">{s.nuevos}</p>
        </div>
        <div className="rounded-3xl bg-butter p-4 text-butter-fg">
          <p className="text-[13px] opacity-80">Usados</p>
          <p className="font-display text-4xl font-medium">{s.usados}</p>
        </div>
      </div>
      <section className={card}>
        <h3 className="mb-4 text-[15px] font-semibold">Libros que adquiriste por año</h3>
        {s.rows.length ? (
          <>
            <div className="flex h-32 items-end gap-1.5" role="img" aria-label="Gráfico de libros por año">
              {s.rows.map(([y, n]) => (
                <div key={y} className="flex h-full flex-1 flex-col items-center justify-end" title={`${y}: ${n}`}>
                  <span className="mb-1 text-[10px] text-muted">{n || ''}</span>
                  <span className={`block w-full max-w-5 rounded-md ${n / maxY > 0.7 ? 'bg-accent' : 'bg-accent/45'}`} style={{ height: `${Math.max(n ? 4 : 2, (n / maxY) * 100)}%` }} />
                </div>
              ))}
            </div>
            <div className="mt-1.5 flex gap-1.5 text-[10px] text-muted">
              {s.rows.map(([y]) => (
                <span key={y} className="flex-1 text-center">
                  {String(y).slice(2)}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="text-muted">Aún no hay años registrados.</p>
        )}
        {s.sinAnio > 0 && <p className="mt-3 text-xs text-muted">{s.sinAnio} libros sin año de adquisición.</p>}
      </section>
      <section className={card}>
        <h3 className="mb-4 text-[15px] font-semibold">Autores con más libros</h3>
        <Bars rows={top(books, 'autor')} color="bg-accent" />
      </section>
      <section className={card}>
        <h3 className="mb-4 text-[15px] font-semibold">Países</h3>
        <Bars rows={top(books, 'pais')} color="bg-[#9db9a5]" />
      </section>
      <section className={card}>
        <h3 className="mb-4 text-[15px] font-semibold">Editoriales</h3>
        <Bars rows={top(books, 'editorial')} color="bg-[#9b93d4]" />
      </section>
    </div>
  )
}
