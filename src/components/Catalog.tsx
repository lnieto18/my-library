import type { Book } from '../types'
import { groupByAutor, type Filters, type Orden } from '../lib/filters'
import { BookItem } from './BookItem'
import { Icon } from './Icon'
import { progressOf } from '../lib/progress'
import { ProgressBar } from './Progress'
import { Cover } from './Cover'
import { Button } from './ui'

const ORDENES: [Orden, string][] = [
  ['titulo', 'Título A–Z'],
  ['autor', 'Autor A–Z'],
  ['anio-desc', 'Más recientes primero'],
  ['anio-asc', 'Más antiguos primero'],
  ['reciente', 'Añadidos últimamente'],
]

const heading = (f: Filters) => (f.lectura === 'porleer' ? 'Por leer' : f.lectura === 'leyendo' ? 'Leyendo' : f.lectura === 'leido' ? 'Leídos' : 'Todos mis libros')

export function Catalog({
  books,
  reading,
  total,
  filters,
  setFilters,
  activeCount,
  onOpen,
  onAdd,
  onClear,
}: {
  books: Book[]
  reading: Book[]
  total: number
  filters: Filters
  setFilters: (f: Filters) => void
  activeCount: number
  onOpen: (b: Book) => void
  onAdd: () => void
  onClear: () => void
}) {
  const f = filters
  const groups = f.agrupar ? groupByAutor(books) : null
  return (
    <section aria-label="Catálogo" className="flex flex-col gap-4">
      {reading.length > 0 && (
        <section aria-label="Leyendo ahora" className="flex flex-col gap-2.5">
          <h2 className="font-display text-[22px] font-medium tracking-tight">Leyendo ahora</h2>
          <ul className="-mx-5 m-0 flex list-none gap-3 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0 [scrollbar-width:none]">
            {reading.map((b) => (
              <li key={b.id} className="w-[270px] shrink-0">
                <button type="button" onClick={() => onOpen(b)} className="flex w-full cursor-pointer items-center gap-3 rounded-[20px] bg-lilac p-2.5 pr-4 text-left">
                  <Cover book={b} className="h-20 w-14" letter="text-4xl" />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="line-clamp-2 font-display text-[16px] leading-snug font-semibold">{b.titulo}</span>
                    <span className="truncate text-[12px] text-muted">{b.autor}</span>
                    <ProgressBar value={progressOf(b)} className="bg-bg/60" />
                    <span className="text-[12px] font-semibold text-lilac-fg">
                      {progressOf(b)}%{b.paginas ? ` · pág. ${b.pagina ?? 0} de ${b.paginas}` : ''}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-baseline gap-3">
          <h2 className="font-display text-[26px] font-medium tracking-tight md:text-3xl">{heading(f)}</h2>
          <p className="text-[13px] text-muted" role="status" aria-live="polite">
            {books.length === total ? `${total} libros` : `${books.length} de ${total} libros`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeCount > 0 && (
            <button type="button" onClick={onClear} className="min-h-10 cursor-pointer rounded-full px-3 text-[13px] font-semibold text-accent-ink">
              Limpiar filtros
            </button>
          )}
          <button type="button" aria-pressed={f.agrupar} onClick={() => setFilters({ ...f, agrupar: !f.agrupar })} className={`min-h-10 cursor-pointer rounded-full px-4 text-[13px] font-semibold ${f.agrupar ? 'bg-brand text-white' : 'bg-surface'}`}>
            Por autor
          </button>
          <div className="relative">
            <label htmlFor="orden" className="sr-only">
              Ordenar por
            </label>
            <select id="orden" value={f.orden} onChange={(e) => setFilters({ ...f, orden: e.target.value as Orden })} className="min-h-10 cursor-pointer appearance-none rounded-full border-0 bg-surface py-0 pr-9 pl-4 text-[13px] font-medium">
              {ORDENES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
            <Icon name="chev" size={14} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-muted" />
          </div>
        </div>
      </div>

      {books.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-12 text-center">
          <svg width="200" height="150" viewBox="0 0 220 170" fill="none" aria-hidden>
            <circle cx="110" cy="80" r="62" className="fill-peach" />
            <rect x="40" y="128" width="140" height="8" rx="4" className="fill-brand" />
            <rect x="62" y="84" width="22" height="44" rx="3" fill="#E8642C" />
            <rect x="88" y="72" width="20" height="56" rx="3" fill="#C9D6CF" />
            <rect x="112" y="90" width="24" height="38" rx="3" fill="#F2C6D0" />
            <circle cx="146" cy="52" r="20" strokeWidth="5" className="stroke-ink" />
            <path d="M160 66l16 16" strokeWidth="6" strokeLinecap="round" className="stroke-ink" />
          </svg>
          <h3 className="font-display text-2xl font-medium">Ese libro no está en tu estante</h3>
          <p className="text-muted">{f.q ? `No encontré nada con “${f.q}”.` : 'Ningún libro cumple esos filtros.'} Revisa la ortografía, quita filtros o añádelo si acabas de comprarlo.</p>
          <Button variant="brand" className="mt-2 w-full max-w-xs" onClick={onAdd}>
            <Icon name="plus" size={18} strokeWidth={2.4} />
            Añadir este libro
          </Button>
          {(f.q || activeCount > 0) && (
            <button type="button" onClick={onClear} className="min-h-10 cursor-pointer text-[14px] font-semibold text-accent-ink">
              Limpiar búsqueda y filtros
            </button>
          )}
        </div>
      ) : groups ? (
        <div className="flex flex-col gap-5">
          {groups.map((g) => (
            <section key={g.autor} aria-label={g.autor} className="flex flex-col gap-2.5">
              <h3 className="flex flex-wrap items-baseline gap-x-2 font-display text-lg font-medium">
                {g.autor}
                <span className="text-[13px] font-normal whitespace-nowrap text-muted">{g.books.length} {g.books.length === 1 ? 'libro' : 'libros'}</span>
              </h3>
              <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2 2xl:grid-cols-3">
                {g.books.map((b) => (
                  <li key={b.id}>
                    <BookItem book={b} onOpen={onOpen} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2 2xl:grid-cols-3">
          {books.map((b) => (
            <li key={b.id} className="[content-visibility:auto] [contain-intrinsic-size:auto_96px]">
              <BookItem book={b} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
