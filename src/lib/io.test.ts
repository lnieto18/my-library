import { describe, expect, it } from 'vitest'
import { parseRows, splitDuplicates, toRows } from './io'
import type { Book } from '../types'

describe('parseRows', () => {
  const rows = [
    ['Título', 'Autor', 'Género', 'País', 'Editorial', 'Año de adquisisión', 'Estado de adquisisión', '¿Leído?', 'Anotaciones'],
    ['Drácula', 'Bram Stoker', '', 'Irlanda', 'Panamericana', '2017', 'N', 'N', 'Nanito <3'],
    ['Carrie', 'Stephen King', '', 'Estados Unidos', 'PRH', '-', 'M', 'S', ''],
    ['', '', '', '', '', '', '', '', ''],
  ]
  it('lee el formato del Excel original', () => {
    const { books, warnings } = parseRows(rows)
    expect(books).toHaveLength(2)
    expect(books[0]).toMatchObject({ titulo: 'Drácula', anio: 2017, estado: 'nuevo', leido: false, notas: 'Nanito <3', genero: null })
    expect(books[1]).toMatchObject({ anio: null, leido: true, estado: 'nuevo' })
    expect(warnings.join(' ')).toContain('"M"')
  })
  it('avisa si falta la columna Título', () => {
    expect(parseRows([['a', 'b']]).warnings[0]).toMatch(/Título/)
  })
})

describe('splitDuplicates y toRows', () => {
  const b = (o: Partial<Book> = {}): Book => ({
    id: '1', titulo: 'Drácula', autor: 'Bram Stoker', genero: null, pais: null, editorial: null, anio: 2017,
    estado: 'nuevo', leido: false, notas: null, ...o,
  })
  it('detecta repetidos', () => {
    const { id: _id, ...draft } = b()
    const r = splitDuplicates([b()], [draft, { ...draft, titulo: 'Otro' }, { ...draft, titulo: 'Otro' }])
    expect(r.duplicates).toBe(2)
    expect(r.fresh).toHaveLength(1)
  })
  it('exporta con el mismo formato que se importa', () => {
    const out = toRows([b({ leido: true, estado: 'usado' })])
    expect(out[1]).toEqual(['Drácula', 'Bram Stoker', '', '', '', 2017, 'U', 'S', ''])
    expect(parseRows(out).books[0]).toMatchObject({ titulo: 'Drácula', leido: true, estado: 'usado' })
  })
})
