import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Book, BookDraft } from '../types'
import { localRepo, type BookRepo } from './repo'

interface Ctx {
  books: Book[]
  ready: boolean
  add: (draft: BookDraft) => Book
  update: (id: string, patch: Partial<BookDraft>) => void
  remove: (id: string) => void
  addMany: (drafts: BookDraft[]) => void
  replaceAll: (drafts: BookDraft[]) => void
}

const BooksCtx = createContext<Ctx | null>(null)
const newId = () => crypto.randomUUID()

export function BooksProvider({ children, repo = localRepo }: { children: ReactNode; repo?: BookRepo }) {
  const [books, setBooks] = useState<Book[]>([])
  const [ready, setReady] = useState(false)
  const loaded = useRef(false)

  useEffect(() => {
    let alive = true
    repo.load().then((b) => {
      if (!alive) return
      setBooks(b)
      loaded.current = true
      setReady(true)
    })
    return () => {
      alive = false
    }
  }, [repo])

  useEffect(() => {
    if (loaded.current) void repo.save(books)
  }, [books, repo])

  const add = useCallback((draft: BookDraft) => {
    const b: Book = { ...draft, id: newId() }
    setBooks((prev) => [...prev, b])
    return b
  }, [])
  const update = useCallback((id: string, patch: Partial<BookDraft>) => {
    setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  }, [])
  const remove = useCallback((id: string) => setBooks((prev) => prev.filter((b) => b.id !== id)), [])
  const addMany = useCallback(
    (drafts: BookDraft[]) => setBooks((prev) => [...prev, ...drafts.map((d) => ({ ...d, id: newId() }))]),
    [],
  )
  const replaceAll = useCallback((drafts: BookDraft[]) => setBooks(drafts.map((d) => ({ ...d, id: newId() }))), [])

  const value = useMemo(
    () => ({ books, ready, add, update, remove, addMany, replaceAll }),
    [books, ready, add, update, remove, addMany, replaceAll],
  )
  return <BooksCtx value={value}>{children}</BooksCtx>
}

export function useBooks(): Ctx {
  const c = use(BooksCtx)
  if (!c) throw new Error('useBooks debe usarse dentro de BooksProvider')
  return c
}
