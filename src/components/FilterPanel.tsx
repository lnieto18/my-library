import { useId } from 'react'
import type { Estado } from '../types'
import type { Facets, Filters, Lectura } from '../lib/filters'
import { Icon } from './Icon'
import { toneClass, toneRing, type Tone } from './ui'

const TONES: Tone[] = ['peach', 'mint', 'lilac', 'butter']

export function Pill({ on, tone = 'peach', children, onClick }: { on: boolean; tone?: Tone; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-[13px] font-semibold transition ${toneClass[tone]} ${on ? `ring-2 ${toneRing[tone]}` : 'opacity-85 hover:opacity-100'}`}
    >
      {on && <Icon name="check" size={13} strokeWidth={3} />}
      {children}
    </button>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2.5 border-0 p-0">
      <legend className="mb-2.5 p-0 text-[13px] font-semibold">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}

function Select({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-11 w-full cursor-pointer appearance-none rounded-xl border-0 bg-surface py-0 pr-9 pl-3.5 text-[15px] text-ink"
        >
          <option value="">Todos</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
        <Icon name="chev" size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" />
      </div>
    </div>
  )
}

interface Props {
  filters: Filters
  onChange: (f: Filters) => void
  facets: Facets
  counts: { leidos: number; leyendo: number; porLeer: number; nuevos: number; usados: number }
  layout?: 'side' | 'sheet'
}

export function FilterPanel({ filters: f, onChange, facets, counts, layout = 'side' }: Props) {
  const set = (p: Partial<Filters>) => onChange({ ...f, ...p })
  const lect = (l: Lectura) => set({ lectura: f.lectura === l ? 'todos' : l })
  const est = (e: Estado) => set({ estados: f.estados.includes(e) ? f.estados.filter((x) => x !== e) : [...f.estados, e] })
  const gen = (g: string) => set({ generos: f.generos.includes(g) ? f.generos.filter((x) => x !== g) : [...f.generos, g] })
  const [min, max] = facets.anios
  const desde = f.desde ?? min
  const hasta = f.hasta ?? max
  const yearActive = f.desde !== null || f.hasta !== null
  const idAutor = useId()
  const idFrom = useId()
  const idTo = useId()
  return (
    <div className={`flex flex-col gap-5 ${layout === 'sheet' ? '' : 'text-[15px]'}`}>
      <Group title="Lectura">
        <Pill on={f.lectura === 'porleer'} tone="peach" onClick={() => lect('porleer')}>
          Por leer · {counts.porLeer}
        </Pill>
        <Pill on={f.lectura === 'leyendo'} tone="lilac" onClick={() => lect('leyendo')}>
          Leyendo · {counts.leyendo}
        </Pill>
        <Pill on={f.lectura === 'leido'} tone="mint" onClick={() => lect('leido')}>
          Leídos · {counts.leidos}
        </Pill>
      </Group>
      <Group title="Estado del ejemplar">
        <Pill on={f.estados.includes('nuevo')} tone="lilac" onClick={() => est('nuevo')}>
          Nuevo · {counts.nuevos}
        </Pill>
        <Pill on={f.estados.includes('usado')} tone="butter" onClick={() => est('usado')}>
          Usado · {counts.usados}
        </Pill>
      </Group>
      {facets.generos.length > 0 && (
        <Group title="Género">
          {facets.generos.map(([g, n], i) => (
            <Pill key={g} on={f.generos.includes(g)} tone={TONES[i % 4]} onClick={() => gen(g)}>
              {g} · {n}
            </Pill>
          ))}
        </Group>
      )}
      <div className="flex flex-col gap-2">
        <label htmlFor={idAutor} className="text-[13px] font-semibold">
          Autor
        </label>
        <div className="relative">
          <input
            id={idAutor}
            type="search"
            list={`${idAutor}-list`}
            value={f.autor}
            onChange={(e) => set({ autor: e.target.value })}
            placeholder="Escribe un autor…"
            className="min-h-11 w-full rounded-xl border-0 bg-surface px-3.5 text-[15px] placeholder:text-muted"
          />
          <datalist id={`${idAutor}-list`}>
            {facets.autores.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </div>
        <label className="flex min-h-10 cursor-pointer items-center justify-between rounded-xl bg-surface px-3.5 text-[14px] font-medium">
          Agrupar libros por autor
          <input type="checkbox" role="switch" checked={f.agrupar} onChange={(e) => set({ agrupar: e.target.checked })} className="peer sr-only" />
          <span aria-hidden className="relative h-6 w-11 rounded-full bg-track transition peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
        </label>
      </div>
      <div className="flex gap-3">
        <Select label="País" value={f.pais} options={facets.paises} onChange={(pais) => set({ pais })} />
        <Select label="Editorial" value={f.editorial} options={facets.editoriales} onChange={(editorial) => set({ editorial })} />
      </div>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 flex w-full justify-between p-0 text-[13px] font-semibold">
          <span>Año de adquisición</span>
          <span className="text-accent-ink">{yearActive ? `${desde} – ${hasta}` : 'Todos'}</span>
        </legend>
        <div className="flex items-center gap-3">
          <label htmlFor={idFrom} className="sr-only">
            Desde
          </label>
          <input
            id={idFrom}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            placeholder={String(min)}
            value={f.desde ?? ''}
            onChange={(e) => set({ desde: e.target.value ? Number(e.target.value) : null })}
            className="min-h-11 w-full rounded-xl border-0 bg-surface px-3.5"
          />
          <span className="text-muted">a</span>
          <label htmlFor={idTo} className="sr-only">
            Hasta
          </label>
          <input
            id={idTo}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            placeholder={String(max)}
            value={f.hasta ?? ''}
            onChange={(e) => set({ hasta: e.target.value ? Number(e.target.value) : null })}
            className="min-h-11 w-full rounded-xl border-0 bg-surface px-3.5"
          />
        </div>
      </fieldset>
    </div>
  )
}
