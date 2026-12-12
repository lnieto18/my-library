import type { Book, BookDraft } from '../types'
import { norm } from './text'

export interface ParseResult {
  books: BookDraft[]
  warnings: string[]
}

const HEADERS = ['Título', 'Autor', 'Género', 'País', 'Editorial', 'Año de adquisición', 'Estado de adquisición', '¿Leído?', 'Anotaciones']

type Col = 'titulo' | 'autor' | 'genero' | 'pais' | 'editorial' | 'anio' | 'estado' | 'leido' | 'notas'

function colOf(h: string): Col | null {
  const n = norm(h).replace(/[¿?]/g, '')
  if (n === 'titulo') return 'titulo'
  if (n === 'autor') return 'autor'
  if (n === 'genero') return 'genero'
  if (n === 'pais') return 'pais'
  if (n === 'editorial') return 'editorial'
  if (n.startsWith('ano de adq') || n === 'ano') return 'anio'
  if (n.startsWith('estado')) return 'estado'
  if (n === 'leido') return 'leido'
  if (n.startsWith('anotacion') || n === 'notas') return 'notas'
  return null
}

const str = (v: unknown): string => String(v ?? '').replace(/\s+/g, ' ').trim()
const orNull = (s: string): string | null => (s === '' || s === '-' ? null : s)

/** Convierte filas (primera fila = encabezados) en libros. Acepta el formato del Excel original. */
export function parseRows(rows: unknown[][]): ParseResult {
  const warnings: string[] = []
  const hi = rows.findIndex((r) => r.some((c) => colOf(str(c)) === 'titulo'))
  if (hi < 0) return { books: [], warnings: ['No encontré la columna "Título" en el archivo.'] }
  const map = new Map<number, Col>()
  rows[hi].forEach((c, i) => {
    const k = colOf(str(c))
    if (k) map.set(i, k)
  })
  const books: BookDraft[] = []
  rows.slice(hi + 1).forEach((r, n) => {
    const get = (k: Col) => {
      for (const [i, col] of map) if (col === k) return str(r[i])
      return ''
    }
    const titulo = get('titulo')
    if (!titulo) return
    const line = hi + n + 2
    const autor = get('autor')
    if (!autor) warnings.push(`Fila ${line}: "${titulo}" no tiene autor.`)
    const e = norm(get('estado'))
    if (e && !['n', 'u', 'nuevo', 'usado'].includes(e)) warnings.push(`Fila ${line}: estado "${get('estado')}" no reconocido; se guardó como Nuevo.`)
    const l = norm(get('leido'))
    const y = /^\d{4}$/.test(get('anio')) ? Number(get('anio')) : null
    books.push({
      titulo,
      autor,
      genero: orNull(get('genero')),
      pais: orNull(get('pais')),
      editorial: orNull(get('editorial')),
      anio: y,
      estado: e === 'u' || e === 'usado' ? 'usado' : 'nuevo',
      leido: ['s', 'si', 'sí', 'x', 'true', '1'].includes(l),
      notas: orNull(get('notas')),
    })
  })
  return { books, warnings }
}

const sig = (b: BookDraft) => norm([b.titulo, b.autor, b.editorial ?? '', b.anio ?? ''].join('|'))

/** Separa los libros que ya existen (mismo título, autor, editorial y año) de los nuevos. */
export function splitDuplicates(existing: Book[], incoming: BookDraft[]) {
  const seen = new Set(existing.map(sig))
  const fresh: BookDraft[] = []
  let duplicates = 0
  for (const b of incoming) {
    const s = sig(b)
    if (seen.has(s)) duplicates++
    else {
      seen.add(s)
      fresh.push(b)
    }
  }
  return { fresh, duplicates }
}

export function toRows(books: Book[]): (string | number)[][] {
  return [
    HEADERS,
    ...books.map((b) => [
      b.titulo,
      b.autor,
      b.genero ?? '',
      b.pais ?? '',
      b.editorial ?? '',
      b.anio ?? '',
      b.estado === 'usado' ? 'U' : 'N',
      b.leido ? 'S' : 'N',
      b.notas ?? '',
    ]),
  ]
}

export async function parseFile(file: File): Promise<ParseResult> {
  const XLSX = await import('xlsx')
  const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' })
  const sheet = wb.Sheets[wb.SheetNames[0]]
  if (!sheet) return { books: [], warnings: ['El archivo no tiene hojas.'] }
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: false, defval: '' })
  return parseRows(rows)
}

function download(blob: Blob, name: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export async function exportXlsx(books: Book[]) {
  const XLSX = await import('xlsx')
  const ws = XLSX.utils.aoa_to_sheet(toRows(books))
  ws['!cols'] = [46, 28, 18, 16, 24, 12, 12, 10, 28].map((wch) => ({ wch }))
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Libros')
  const out = XLSX.write(wb, { type: 'array', bookType: 'xlsx' })
  download(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), 'mi-libreria.xlsx')
}

export async function exportCsv(books: Book[]) {
  const XLSX = await import('xlsx')
  const csv = XLSX.utils.sheet_to_csv(XLSX.utils.aoa_to_sheet(toRows(books)))
  download(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }), 'mi-libreria.csv')
}
