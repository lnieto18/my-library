import type { Book } from '../types'
import { coverOf } from '../lib/palette'
import { initial } from '../lib/text'

export function Cover({ book, className = '', letter = 'text-5xl' }: { book: Pick<Book, 'titulo' | 'autor'>; className?: string; letter?: string }) {
  const { bg, fg } = coverOf(book)
  return (
    <div className={`flex shrink-0 items-end overflow-hidden rounded-lg p-2.5 ${className}`} style={{ background: bg, color: fg }} aria-hidden>
      <span className={`font-display font-medium leading-[0.85] opacity-90 ${letter}`}>{initial(book.titulo)}</span>
    </div>
  )
}
