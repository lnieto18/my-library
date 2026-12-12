import type { Book, Estado, Lectura as EstadoLectura } from '../types'
import { collator, norm } from './text'

export type Lectura = 'todos' | EstadoLectura
export type Orden = 'titulo' | 'autor' | 'anio-desc' | 'anio-asc' | 'reciente'

export interface Filters {
  q: string
  lectura: Lectura
  autor: string
  agrupar: boolean
  estados: Estado[]
  generos: string[]
  pais: string
  editorial: string
  desde: number | null
  hasta: number | null
  orden: Orden
}

export const emptyFilters: Filters = {
  q: '',
  lectura: 'todos',
  autor: '',
  agrupar: false,
  estados: [],
  generos: [],
  pais: '',
  editorial: '',
  desde: null,
  hasta: null,
  orden: 'titulo',
}

export function countActive(f: Filters): number {
  return (
    (f.lectura !== 'todos' ? 1 : 0) +
    f.estados.length +
    f.generos.length +
    (f.autor ? 1 : 0) +
    (f.pais ? 1 : 0) +
    (f.editorial ? 1 : 0) +
    (f.desde !== null || f.hasta !== null ? 1 : 0)
  )
}

function haystack(b: Book): string {
  return norm([b.titulo, b.autor, b.editorial ?? '', b.genero ?? '', b.pais ?? '', b.notas ?? ''].join(' '))
}

export function applyFilters(books: Book[], f: Filters): Book[] {
  const terms = norm(f.q).split(/\s+/).filter(Boolean)
  const out = books.filter((b) => {
    if (f.lectura !== 'todos' && b.lectura !== f.lectura) return false
    if (f.autor && !norm(b.autor).includes(norm(f.autor))) return false
    if (f.estados.length && !f.estados.includes(b.estado)) return false
    if (f.generos.length && !(b.genero && f.generos.includes(b.genero))) return false
    if (f.pais && b.pais !== f.pais) return false
    if (f.editorial && b.editorial !== f.editorial) return false
    if (f.desde !== null && (b.anio === null || b.anio < f.desde)) return false
    if (f.hasta !== null && (b.anio === null || b.anio > f.hasta)) return false
    if (terms.length) {
      const h = haystack(b)
      if (!terms.every((t) => h.includes(t))) return false
    }
    return true
  })
  const idx = new Map(books.map((b, i) => [b.id, i]))
  const byTitle = (a: Book, b: Book) => collator.compare(a.titulo, b.titulo)
  switch (f.agrupar ? 'autor' : f.orden) {
    case 'autor':
      return out.sort((a, b) => collator.compare(a.autor, b.autor) || byTitle(a, b))
    case 'anio-desc':
      return out.sort((a, b) => (b.anio ?? -1) - (a.anio ?? -1) || byTitle(a, b))
    case 'anio-asc':
      return out.sort((a, b) => (a.anio ?? 9999) - (b.anio ?? 9999) || byTitle(a, b))
    case 'reciente':
      return out.sort((a, b) => (idx.get(b.id) ?? 0) - (idx.get(a.id) ?? 0))
    default:
      return out.sort(byTitle)
  }
}

export interface Facets {
  generos: [string, number][]
  autores: string[]
  paises: string[]
  editoriales: string[]
  anios: [number, number]
}

export function facets(books: Book[]): Facets {
  const g = new Map<string, number>()
  const a = new Set<string>()
  const p = new Set<string>()
  const e = new Set<string>()
  let min = Infinity
  let max = -Infinity
  for (const b of books) {
    if (b.genero) g.set(b.genero, (g.get(b.genero) ?? 0) + 1)
    if (b.autor) a.add(b.autor)
    if (b.pais) p.add(b.pais)
    if (b.editorial) e.add(b.editorial)
    if (b.anio !== null) {
      min = Math.min(min, b.anio)
      max = Math.max(max, b.anio)
    }
  }
  const now = new Date().getFullYear()
  return {
    generos: [...g.entries()].sort((a, b) => b[1] - a[1] || collator.compare(a[0], b[0])),
    autores: [...a].sort(collator.compare),
    paises: [...p].sort(collator.compare),
    editoriales: [...e].sort(collator.compare),
    anios: Number.isFinite(min) ? [min, Math.max(max, now)] : [now, now],
  }
}

export interface Group {
  autor: string
  books: Book[]
}

/** Agrupa libros (ya ordenados por autor) en bloques por autor. */
export function groupByAutor(books: Book[]): Group[] {
  const out: Group[] = []
  for (const b of books) {
    const key = b.autor || 'Autor desconocido'
    const last = out[out.length - 1]
    if (last && norm(last.autor) === norm(key)) last.books.push(b)
    else out.push({ autor: key, books: [b] })
  }
  return out
}
