import { useRef, useState } from 'react'
import type { Book, BookDraft } from '../types'
import { exportCsv, exportXlsx, parseFile, splitDuplicates } from '../lib/io'
import { Icon } from './Icon'
import { Button } from './ui'

interface Preview {
  name: string
  books: BookDraft[]
  warnings: string[]
  fresh: BookDraft[]
  duplicates: number
}

export function ImportExport({ books, onAdd, onReplace }: { books: Book[]; onAdd: (d: BookDraft[]) => void; onReplace: (d: BookDraft[]) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<Preview | null>(null)
  const [msg, setMsg] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmReplace, setConfirmReplace] = useState(false)

  const pick = async (file?: File) => {
    if (!file) return
    setMsg(null)
    setConfirmReplace(false)
    setBusy(true)
    try {
      const r = await parseFile(file)
      const { fresh, duplicates } = splitDuplicates(books, r.books)
      setPreview({ name: file.name, ...r, fresh, duplicates })
    } catch {
      setPreview(null)
      setMsg('No pude leer ese archivo. Prueba con un .xlsx o .csv.')
    } finally {
      setBusy(false)
      if (input.current) input.current.value = ''
    }
  }

  const card = 'rounded-3xl bg-surface p-5'
  return (
    <div className="mx-auto grid max-w-3xl gap-4">
      <section className={`${card} flex flex-col items-center gap-3 border-2 border-dashed border-peach-fg/40 text-center`}>
        <span className="flex size-16 items-center justify-center rounded-full bg-peach text-peach-fg">
          <Icon name="down" size={28} />
        </span>
        <h3 className="font-display text-2xl font-medium">Trae tu Excel</h3>
        <p className="max-w-md text-[14px] text-muted">Sube un archivo .xlsx o .csv con las columnas Título, Autor, Género, País, Editorial, Año de adquisición, Estado de adquisición, ¿Leído? y Anotaciones.</p>
        <input ref={input} type="file" accept=".xlsx,.xls,.csv,text/csv" className="sr-only" id="file" onChange={(e) => pick(e.target.files?.[0])} />
        <Button variant="brand" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? 'Leyendo…' : 'Elegir archivo'}
        </Button>
        {msg && <p role="alert" className="text-[14px] text-accent-ink">{msg}</p>}
      </section>

      {preview && (
        <section className={`${card} flex flex-col gap-3 bg-mint text-mint-fg`} aria-live="polite">
          <div className="flex items-start gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-mint-fg text-bg">
              <Icon name="check" size={16} strokeWidth={3} />
            </span>
            <div>
              <p className="font-semibold">
                {preview.name} · {preview.books.length} libros detectados
              </p>
              <p className="text-[13px]">
                {preview.fresh.length} nuevos para tu librería
                {preview.duplicates > 0 && ` · ${preview.duplicates} ya existen y se omiten`}
              </p>
            </div>
          </div>
          {preview.warnings.length > 0 && (
            <details className="rounded-xl bg-surface/60 px-3 py-2 text-[13px]">
              <summary className="cursor-pointer font-semibold">{preview.warnings.length} avisos para revisar</summary>
              <ul className="mt-2 list-disc pl-5">
                {preview.warnings.slice(0, 20).map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </details>
          )}
          {preview.books.length > 0 && (
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                variant="accent"
                className="flex-1"
                disabled={preview.fresh.length === 0}
                onClick={() => {
                  onAdd(preview.fresh)
                  setMsg(`Se añadieron ${preview.fresh.length} libros.`)
                  setPreview(null)
                }}
              >
                Añadir {preview.fresh.length} libros
              </Button>
              {confirmReplace ? (
                <Button
                  variant="danger"
                  className="flex-1 bg-surface"
                  onClick={() => {
                    onReplace(preview.books)
                    setMsg(`Tu librería ahora tiene ${preview.books.length} libros.`)
                    setPreview(null)
                    setConfirmReplace(false)
                  }}
                >
                  Sí, reemplazar todo
                </Button>
              ) : (
                <Button variant="soft" className="flex-1" onClick={() => setConfirmReplace(true)}>
                  Reemplazar mi librería
                </Button>
              )}
            </div>
          )}
          {confirmReplace && <p className="text-[13px]">Esto borra los {books.length} libros actuales y deja solo los del archivo. Exporta una copia antes si lo dudas.</p>}
        </section>
      )}
      {!preview && msg && !msg.startsWith('No pude') && <p role="status" className="rounded-2xl bg-mint px-4 py-3 text-[14px] font-medium text-mint-fg">{msg}</p>}

      <section className={card}>
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-full bg-lilac text-lilac-fg">
            <Icon name="up" size={20} />
          </span>
          <div>
            <h3 className="text-[15px] font-semibold">Exportar mi librería</h3>
            <p className="text-[13px] text-muted">Descarga una copia con tus {books.length} libros en Excel o CSV.</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2.5">
          <Button variant="soft" className="flex-1 bg-track" onClick={() => exportXlsx(books)}>
            .xlsx
          </Button>
          <Button variant="soft" className="flex-1 bg-track" onClick={() => exportCsv(books)}>
            .csv
          </Button>
        </div>
      </section>
    </div>
  )
}
