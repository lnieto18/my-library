import { useId, useMemo, useState, type FormEvent } from 'react'
import type { Book, BookDraft, Estado } from '../types'
import { withLectura, withPaginas } from '../lib/progress'
import { Icon } from './Icon'
import { LecturaSelector, ProgressEditor } from './Progress'
import { Button, Modal } from './ui'

const empty: BookDraft = { titulo: '', autor: '', genero: null, pais: null, editorial: null, anio: null, estado: 'nuevo', lectura: 'porleer', paginas: null, pagina: null, porcentaje: 0, notas: null }

function Field({ label, required, children, id }: { label: string; required?: boolean; children: React.ReactNode; id: string }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold">
        {label}
        {required && <span className="text-accent-ink"> *</span>}
      </label>
      {children}
    </div>
  )
}
const input = 'min-h-12 w-full rounded-[14px] border-0 bg-surface px-4 text-[15px] placeholder:text-muted'

export function BookForm({ book, books, onSave, onClose }: { book?: Book; books: Book[]; onSave: (d: BookDraft) => void; onClose: () => void }) {
  const [d, setD] = useState<BookDraft>(() => (book ? { ...book } : empty))
  const [touched, setTouched] = useState(false)
  const uid = useId()
  const sug = useMemo(() => {
    const u = (k: 'autor' | 'genero' | 'pais' | 'editorial') => [...new Set(books.map((b) => b[k]).filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b, 'es'))
    return { autor: u('autor'), genero: u('genero'), pais: u('pais'), editorial: u('editorial') }
  }, [books])
  const set = (p: Partial<BookDraft>) => setD((x) => ({ ...x, ...p }))
  const clean = (s: string) => (s.trim() === '' ? null : s.trim())
  const invalid = !d.titulo.trim() || !d.autor.trim()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (invalid) return
    onSave({ ...d, titulo: d.titulo.trim(), autor: d.autor.trim() })
  }
  const text = (k: 'genero' | 'pais' | 'editorial' | 'notas', ph: string, list?: string) => (
    <input id={`${uid}-${k}`} className={input} list={list} placeholder={ph} value={d[k] ?? ''} onChange={(e) => set({ [k]: clean(e.target.value) === null ? null : e.target.value })} />
  )
  const estados: [Estado, string][] = [['nuevo', 'Nuevo'], ['usado', 'Usado']]

  return (
    <Modal title={book ? 'Editar libro' : 'Añadir un libro'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field label="Título" required id={`${uid}-t`}>
          <input id={`${uid}-t`} autoFocus={!book} className={`${input} ${touched && !d.titulo.trim() ? 'ring-2 ring-accent' : ''}`} value={d.titulo} onChange={(e) => set({ titulo: e.target.value })} aria-invalid={touched && !d.titulo.trim()} />
          {touched && !d.titulo.trim() && <p className="text-[13px] text-accent-ink">Escribe el título del libro.</p>}
        </Field>
        <Field label="Autor" required id={`${uid}-a`}>
          <input id={`${uid}-a`} className={`${input} ${touched && !d.autor.trim() ? 'ring-2 ring-accent' : ''}`} list={`${uid}-al`} value={d.autor} onChange={(e) => set({ autor: e.target.value })} aria-invalid={touched && !d.autor.trim()} />
          {touched && !d.autor.trim() && <p className="text-[13px] text-accent-ink">Escribe el autor.</p>}
        </Field>
        <div className="flex gap-3">
          <Field label="Género" id={`${uid}-genero`}>{text('genero', 'Ej. Poesía', `${uid}-gl`)}</Field>
          <Field label="País" id={`${uid}-pais`}>{text('pais', 'Ej. Colombia', `${uid}-pl`)}</Field>
        </div>
        <div className="flex gap-3">
          <Field label="Editorial" id={`${uid}-editorial`}>{text('editorial', 'Ej. Planeta', `${uid}-el`)}</Field>
          <Field label="Año de adquisición" id={`${uid}-y`}>
            <input id={`${uid}-y`} type="number" inputMode="numeric" min={1900} max={2100} className={input} value={d.anio ?? ''} onChange={(e) => set({ anio: e.target.value ? Number(e.target.value) : null })} />
          </Field>
        </div>
        <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
          <legend className="mb-1.5 p-0 text-[13px] font-semibold">Estado del ejemplar</legend>
          <div className="flex gap-2">
            {estados.map(([v, l]) => (
              <button key={v} type="button" aria-pressed={d.estado === v} onClick={() => set({ estado: v })} className={`flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[14px] text-[15px] font-semibold ${d.estado === v ? (v === 'nuevo' ? 'bg-mint text-mint-fg ring-2 ring-mint-fg' : 'bg-butter text-butter-fg ring-2 ring-butter-fg') : 'bg-surface text-muted'}`}>
                {d.estado === v && <Icon name="check" size={15} strokeWidth={3} />}
                {l}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="m-0 flex flex-col gap-1.5 border-0 p-0">
          <legend className="mb-1.5 p-0 text-[13px] font-semibold">Estado de lectura</legend>
          <LecturaSelector value={d.lectura} onChange={(l) => setD((x) => ({ ...x, ...withLectura(x, l) }))} />
        </fieldset>
        {d.lectura === 'leyendo' ? (
          <ProgressEditor book={{ ...d, id: 'nuevo' }} onChange={(patch) => setD((x) => ({ ...x, ...patch }))} />
        ) : (
          <Field label="Páginas totales (opcional)" id={`${uid}-pg`}>
            <input id={`${uid}-pg`} type="number" inputMode="numeric" min={1} className={input} placeholder="Ej. 320" value={d.paginas ?? ''} onChange={(e) => setD((x) => ({ ...x, ...withPaginas(x, e.target.value ? Number(e.target.value) : null) }))} />
          </Field>
        )}
        <Field label="Anotaciones" id={`${uid}-notas`}>
          <textarea id={`${uid}-notas`} rows={2} className={`${input} py-3`} placeholder="Regalo de, para vender, leer junto a…" value={d.notas ?? ''} onChange={(e) => set({ notas: e.target.value === '' ? null : e.target.value })} />
        </Field>
        <datalist id={`${uid}-al`}>{sug.autor.map((o) => <option key={o} value={o} />)}</datalist>
        <datalist id={`${uid}-gl`}>{sug.genero.map((o) => <option key={o} value={o} />)}</datalist>
        <datalist id={`${uid}-pl`}>{sug.pais.map((o) => <option key={o} value={o} />)}</datalist>
        <datalist id={`${uid}-el`}>{sug.editorial.map((o) => <option key={o} value={o} />)}</datalist>
        <Button type="submit" variant="brand" className="mt-1 w-full">
          <Icon name="check" size={18} strokeWidth={2.4} />
          {book ? 'Guardar cambios' : 'Guardar libro'}
        </Button>
      </form>
    </Modal>
  )
}
