import type { Book } from '../types'
import { tintOf } from '../lib/palette'
import { Cover } from './Cover'
import { progressOf } from '../lib/progress'
import { Icon } from './Icon'
import { ProgressBar } from './Progress'
import { Chip } from './ui'

export function BookItem({ book, onOpen }: { book: Book; onOpen: (b: Book) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(book)}
      className={`flex w-full cursor-pointer items-center gap-3.5 rounded-[20px] p-2.5 pr-4 text-left transition active:scale-[0.99] md:gap-4 md:p-3 ${tintOf(book)}`}
    >
      <Cover book={book} className="h-20 w-14 md:h-27 md:w-19" letter="text-4xl md:text-5xl" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-display text-[17px] leading-snug font-semibold text-pretty md:text-[19px]">{book.titulo}</span>
        <span className="truncate text-[13px] text-muted">{book.autor || 'Autor desconocido'}</span>
        <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
          <Chip className={book.estado === 'usado' ? 'bg-butter text-butter-fg' : ''}>{book.estado === 'usado' ? 'Usado' : 'Nuevo'}</Chip>
          {book.lectura === 'leido' && (
            <Chip tone="mint">
              <Icon name="check" size={12} strokeWidth={3} className="mr-1" />
              Leído
            </Chip>
          )}
          {book.lectura === 'leyendo' && <Chip tone="lilac">Leyendo · {progressOf(book)}%</Chip>}
          <span>{[book.anio, book.editorial].filter(Boolean).join(' · ')}</span>
        </span>
        {book.lectura === 'leyendo' && <ProgressBar value={progressOf(book)} className="mt-1.5" />}
      </span>
    </button>
  )
}
