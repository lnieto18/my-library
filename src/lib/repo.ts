import { get, set } from 'idb-keyval'
import seed from '../data/libros.json'
import type { Book } from '../types'
import { normalizeBook } from './normalize'

/**
 * Capa de datos. Hoy guarda en el dispositivo (IndexedDB, funciona sin conexión).
 * Para sincronizar móvil y computador basta con otra implementación de BookRepo
 * (por ejemplo Supabase) sin tocar la interfaz.
 */
export interface BookRepo {
  load(): Promise<Book[]>
  save(books: Book[]): Promise<void>
}

const KEY = 'libreria:v1:books'

export const localRepo: BookRepo = {
  async load() {
    const stored = await get<unknown[]>(KEY)
    if (stored) return stored.map(normalizeBook)
    const initial = (seed as unknown[]).map(normalizeBook)
    await set(KEY, initial)
    return initial
  },
  async save(books) {
    await set(KEY, books)
  },
}
