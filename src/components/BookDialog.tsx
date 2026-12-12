import { useState } from 'react'
import type { Book } from '../types'
import { tintOf } from '../lib/palette'
import { Cover } from './Cover'
import { Icon } from './Icon'
import { withLectura } from '../lib/progress'
import { LECTURA_LABEL } from '../types'
import { LecturaSelector, ProgressEditor } from './Progress'
import { Button, Chip, IconButton, Modal } from './ui'

export function BookDialog({ book, onClose, onChange, onEdit, onDelete }: { book: Book; onClose: () => void; onChange: (patch: Partial<Book>) => void; onEdit: () => void; onDelete: () => void }) {
  const [confirm, setConfirm] = useState(false)
  const tiles: [string, string | null, string][] = [
    ['País', book.pais, 'bg-mint'],
    ['Editorial', book.editorial, 'bg-lilac'],
    ['Adquirido', book.anio ? String(book.anio) : null, 'bg-butter'],
  ]
  return (
    <Modal title="Ficha del libro" onClose={onClose}>
      <div className="flex flex-col items-center gap-4 text-center">
        <Cover book={book} className="h-52 w-36 rounded-xl shadow-xl" letter="text-8xl" />
        <div className="flex flex-col gap-1">
          <h3 className="font-display text-3xl leading-tight font-medium tracking-tight text-balance">{book.titulo}</h3>
          <p className="text-lg text-accent-ink">{book.autor || 'Autor desconocido'}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Chip tone={book.estado === 'usado' ? 'butter' : 'lilac'}>{book.estado === 'usado' ? 'Usado' : 'Nuevo'}</Chip>
          <Chip tone={book.lectura === 'leido' ? 'mint' : book.lectura === 'leyendo' ? 'lilac' : 'peach'}>{LECTURA_LABEL[book.lectura]}</Chip>
          {book.genero && <Chip tone="lilac">{book.genero}</Chip>}
        </div>
        <LecturaSelector
          value={book.lectura}
          onChange={(l) => {
            const n = withLectura(book, l)
            onChange({ lectura: n.lectura, pagina: n.pagina, porcentaje: n.porcentaje })
          }}
        />
        {book.lectura === 'leyendo' && <ProgressEditor book={book} onChange={onChange} />}
        <dl className="grid w-full grid-cols-2 gap-2.5 text-left">
          {tiles.map(([k, v, bg]) => (
            <div key={k} className={`rounded-2xl px-3.5 py-3 ${bg} ${k === 'Editorial' ? 'col-span-2' : ''}`}>
              <dt className="text-xs text-muted">{k}</dt>
              <dd className="m-0 font-display text-[17px] leading-snug font-semibold break-words text-ink">{v ?? '—'}</dd>
            </div>
          ))}
        </dl>
        <div className={`w-full rounded-2xl px-4 py-3 text-left ${tintOf(book)}`}>
          <p className="text-[13px] font-semibold">Anotaciones</p>
          <p className="mt-1 text-[14px] leading-relaxed text-muted">{book.notas ?? 'Sin anotaciones. Toca el lápiz para añadir una nota, quién te lo regaló o si quieres venderlo.'}</p>
        </div>
        {confirm ? (
          <div role="alertdialog" aria-label="Confirmar eliminación" className="flex w-full flex-col gap-2 rounded-2xl bg-surface p-4">
            <p className="text-[15px] font-medium">¿Eliminar “{book.titulo}” de tu librería?</p>
            <div className="flex gap-2">
              <Button variant="soft" className="flex-1 bg-track" onClick={() => setConfirm(false)}>
                Cancelar
              </Button>
              <Button variant="accent" className="flex-1" onClick={onDelete}>
                Sí, eliminar
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex w-full items-center gap-2.5">
            <Button variant="soft" className="flex-1" onClick={onEdit}>
              <Icon name="edit" size={18} />
              Editar datos
            </Button>
            <IconButton label="Eliminar" className="size-12 text-[#a63a2b] dark:text-[#f2a193]" onClick={() => setConfirm(true)}>
              <Icon name="trash" size={20} />
            </IconButton>
          </div>
        )}
      </div>
    </Modal>
  )
}
