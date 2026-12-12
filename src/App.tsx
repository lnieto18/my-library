import { useMemo, useState } from 'react'
import type { Book } from './types'
import { applyFilters, countActive, emptyFilters, facets, type Filters } from './lib/filters'
import { useBooks } from './lib/store'
import { useTheme } from './lib/theme'
import { BookDialog } from './components/BookDialog'
import { BookForm } from './components/BookForm'
import { Catalog } from './components/Catalog'
import { FilterPanel } from './components/FilterPanel'
import { Hero } from './components/Hero'
import { Icon, type IconName } from './components/Icon'
import { ImportExport } from './components/ImportExport'
import { Logo } from './components/Logo'
import { Stats } from './components/Stats'
import { Button, IconButton, Modal } from './components/ui'

const OWNER = 'Lina'
type View = 'catalogo' | 'stats' | 'io'

const NAV: [View, string, IconName][] = [
  ['catalogo', 'Catálogo', 'home'],
  ['stats', 'Estadísticas', 'chart'],
  ['io', 'Importar y exportar', 'down'],
]

const TITLES: Record<View, [string, string]> = {
  catalogo: ['Mi librería', 'libros que ya son tuyos'],
  stats: ['Tu estante en cifras', 'cada libro con su historia'],
  io: ['Importar y exportar', 'tus libros siempre contigo'],
}

export default function App() {
  const { books, ready, add, update, remove, addMany, replaceAll } = useBooks()
  const { dark, toggle: toggleTheme } = useTheme()
  const toggle = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 })
  }
  const [view, setView] = useState<View>('catalogo')
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [openId, setOpenId] = useState<string | null>(null)
  const [form, setForm] = useState<Book | 'new' | null>(null)
  const [sheet, setSheet] = useState(false)

  const fac = useMemo(() => facets(books), [books])
  const shown = useMemo(() => applyFilters(books, filters), [books, filters])
  const counts = useMemo(() => {
    const leidos = books.filter((b) => b.lectura === 'leido').length
    const leyendo = books.filter((b) => b.lectura === 'leyendo').length
    const usados = books.filter((b) => b.estado === 'usado').length
    return { leidos, leyendo, porLeer: books.length - leidos - leyendo, usados, nuevos: books.length - usados }
  }, [books])
  const reading = useMemo(() => (filters.q || filters.lectura !== 'todos' ? [] : books.filter((b) => b.lectura === 'leyendo')), [books, filters.q, filters.lectura])
  const active = countActive(filters)
  const open = books.find((b) => b.id === openId) ?? null
  const clear = () => setFilters({ ...emptyFilters, orden: filters.orden })
  const [title, sub] = TITLES[view]

  if (!ready) return <div className="grid min-h-dvh place-items-center text-muted">Abriendo tu librería…</div>

  const pct = books.length ? Math.round((counts.leidos / books.length) * 100) : 0

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[300px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto bg-surface p-6 md:flex" aria-label="Menú">
        <div className="flex items-center gap-3">
          <Logo size={44} />
          <span className="font-display text-2xl font-medium tracking-tight">Mi librería</span>
        </div>
        <nav className="flex flex-col gap-1" aria-label="Secciones">
          {NAV.map(([v, label, icon]) => (
            <button key={v} type="button" aria-current={view === v ? 'page' : undefined} onClick={() => setView(v)} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-3.5 text-[14px] ${view === v ? 'bg-peach font-semibold text-peach-fg' : 'font-medium text-muted hover:bg-bg'}`}>
              <Icon name={icon} size={20} />
              {label}
            </button>
          ))}
        </nav>
        {view === 'catalogo' && <FilterPanel filters={filters} onChange={setFilters} facets={fac} counts={counts} />}
        <button type="button" onClick={toggle} className="mt-auto flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl px-3.5 text-[14px] font-medium text-muted hover:bg-bg">
          <Icon name={dark ? 'sun' : 'moon'} size={20} />
          {dark ? 'Modo claro' : 'Modo noche'}
        </button>
      </aside>

      <div className="min-w-0 pb-28 md:pb-10">
        <Hero>
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <p className="text-[15px] text-muted">Hola, {OWNER}</p>
              <h1 className="font-display text-[46px] leading-[0.98] font-medium tracking-[-0.045em] text-balance md:text-[64px]">{title}</h1>
              <p className="mt-1.5 text-lg font-medium text-accent-ink italic md:text-[22px]">
                {view === 'catalogo' ? `${books.length} ${sub}` : sub}
              </p>
            </div>
            <IconButton label={dark ? 'Cambiar a modo claro' : 'Cambiar a modo noche'} onClick={toggle} className="md:hidden">
              <Icon name={dark ? 'sun' : 'moon'} size={18} />
            </IconButton>
          </div>
        </Hero>

        <main className="relative z-10 -mt-14 flex flex-col gap-5 px-5 md:px-10">
          {view === 'catalogo' && (
            <>
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
                  <label htmlFor="q" className="sr-only">
                    Buscar libros
                  </label>
                  <input
                    id="q"
                    type="search"
                    value={filters.q}
                    onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                    placeholder="Buscar título, autor, editorial…"
                    className="min-h-13 w-full rounded-full border-0 bg-surface pr-12 pl-11 text-[15px] shadow-[0_6px_18px_rgb(31_58_46/0.1)] placeholder:text-muted md:pr-5"
                  />
                  <button type="button" aria-label={`Filtros${active ? `, ${active} activos` : ''}`} onClick={() => setSheet(true)} className="absolute top-1/2 right-2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-brand text-white md:hidden">
                    <Icon name="sliders" size={16} />
                    {active > 0 && <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] font-bold">{active}</span>}
                  </button>
                </div>
                <Button variant="accent" className="max-md:hidden min-h-13" onClick={() => setForm('new')}>
                  <Icon name="plus" size={18} strokeWidth={2.4} />
                  Añadir libro
                </Button>
              </div>

              <div className="rounded-3xl bg-surface p-4 shadow-[0_6px_18px_rgb(31_58_46/0.08)] md:hidden">
                <div className="flex items-center justify-between">
                  <p className="text-[15px] font-semibold">Lo que ya has leído</p>
                  <p className="font-display text-2xl font-medium text-accent-ink">
                    {counts.leidos}
                    <span className="ml-1 text-sm font-normal text-muted">/ {books.length}</span>
                  </p>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-track" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Libros leídos">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                </div>
                <p className="mt-2 text-[13px] text-muted">{counts.leyendo > 0 ? `${counts.leyendo} leyendo · ` : ''}{counts.porLeer} por leer</p>
              </div>

              <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:hidden [scrollbar-width:none]" role="group" aria-label="Atajos">
                {([
                  ['Por leer', filters.lectura === 'porleer', () => setFilters({ ...filters, lectura: filters.lectura === 'porleer' ? 'todos' : 'porleer' }), 'peach'],
                  ['Leyendo', filters.lectura === 'leyendo', () => setFilters({ ...filters, lectura: filters.lectura === 'leyendo' ? 'todos' : 'leyendo' }), 'lilac'],
                  ['Leídos', filters.lectura === 'leido', () => setFilters({ ...filters, lectura: filters.lectura === 'leido' ? 'todos' : 'leido' }), 'mint'],
                  ['Nuevos', filters.estados.includes('nuevo'), () => setFilters({ ...filters, estados: filters.estados.includes('nuevo') ? [] : ['nuevo'] }), 'lilac'],
                  ['Usados', filters.estados.includes('usado'), () => setFilters({ ...filters, estados: filters.estados.includes('usado') ? [] : ['usado'] }), 'butter'],
                ] as const).map(([l, on, fn, t]) => (
                  <button key={l} type="button" aria-pressed={on} onClick={fn} className={`min-h-10 shrink-0 cursor-pointer rounded-xl px-4 text-[13px] font-semibold ${t === 'peach' ? 'bg-peach text-peach-fg' : t === 'mint' ? 'bg-mint text-mint-fg' : t === 'lilac' ? 'bg-lilac text-lilac-fg' : 'bg-butter text-butter-fg'} ${on ? 'ring-2 ring-current' : ''}`}>
                    {l}
                  </button>
                ))}
              </div>

              <Catalog books={shown} reading={reading} total={books.length} filters={filters} setFilters={setFilters} activeCount={active + (filters.q ? 1 : 0)} onOpen={(b) => setOpenId(b.id)} onAdd={() => setForm('new')} onClear={() => setFilters({ ...emptyFilters, orden: filters.orden })} />
            </>
          )}
          {view === 'stats' && <Stats books={books} />}
          {view === 'io' && <ImportExport books={books} onAdd={addMany} onReplace={replaceAll} />}
        </main>
      </div>

      <nav className="fixed inset-x-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 flex items-center justify-between rounded-full bg-brand px-4 py-2 text-white shadow-[0_10px_24px_rgb(18_26_43/0.35)] md:hidden" aria-label="Navegación">
        {(
          [
            ['catalogo', 'Catálogo', 'home'],
            ['stats', 'Estadísticas', 'chart'],
          ] as [View, string, IconName][]
        ).map(([v, l, i]) => (
          <button key={v} type="button" aria-label={l} aria-current={view === v ? 'page' : undefined} onClick={() => setView(v)} className={`flex size-11 cursor-pointer items-center justify-center rounded-full ${view === v ? 'bg-surface text-ink' : 'text-white/80'}`}>
            <Icon name={i} size={22} />
          </button>
        ))}
        <button type="button" aria-label="Añadir libro" onClick={() => setForm('new')} className="flex size-13 cursor-pointer items-center justify-center rounded-full bg-accent text-white">
          <Icon name="plus" size={24} strokeWidth={2.4} />
        </button>
        <button type="button" aria-label="Importar y exportar" aria-current={view === 'io' ? 'page' : undefined} onClick={() => setView('io')} className={`flex size-11 cursor-pointer items-center justify-center rounded-full ${view === 'io' ? 'bg-surface text-ink' : 'text-white/80'}`}>
          <Icon name="down" size={22} />
        </button>
        <button type="button" aria-label={dark ? 'Modo claro' : 'Modo noche'} onClick={toggle} className="flex size-11 cursor-pointer items-center justify-center rounded-full text-white/80">
          <Icon name={dark ? 'sun' : 'moon'} size={22} />
        </button>
      </nav>

      {sheet && (
        <Modal title="Filtros" onClose={() => setSheet(false)}>
          <FilterPanel filters={filters} onChange={setFilters} facets={fac} counts={counts} layout="sheet" />
          <div className="mt-6 flex gap-2.5">
            <Button variant="soft" className="bg-track" onClick={clear}>
              Limpiar
            </Button>
            <Button variant="brand" className="flex-1" onClick={() => setSheet(false)}>
              Ver {shown.length} libros
            </Button>
          </div>
        </Modal>
      )}

      {open && !form && (
        <BookDialog
          book={open}
          onClose={() => setOpenId(null)}
          onChange={(patch) => update(open.id, patch)}
          onEdit={() => setForm(open)}
          onDelete={() => {
            remove(open.id)
            setOpenId(null)
          }}
        />
      )}

      {form && (
        <BookForm
          book={form === 'new' ? undefined : form}
          books={books}
          onClose={() => setForm(null)}
          onSave={(d) => {
            if (form === 'new') {
              const b = add(d)
              setFilters({ ...emptyFilters, orden: filters.orden })
              setView('catalogo')
              setOpenId(b.id)
            } else update(form.id, d)
            setForm(null)
          }}
        />
      )}
    </div>
  )
}
