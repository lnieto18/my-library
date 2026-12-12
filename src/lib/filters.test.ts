import { describe, expect, it } from 'vitest'
import { applyFilters, countActive, emptyFilters, facets, groupByAutor } from './filters'
import type { Book } from '../types'

const mk = (o: Partial<Book>): Book => ({
  id: Math.random().toString(36),
  titulo: 'T', autor: 'A', genero: null, pais: null, editorial: null, anio: null,
  estado: 'nuevo', lectura: 'porleer', paginas: null, pagina: null, porcentaje: 0, notas: null, ...o,
})

const books = [
  mk({ titulo: 'El extranjero', autor: 'Albert Camus', pais: 'Argelia', editorial: 'Planeta', anio: 2019, estado: 'usado' }),
  mk({ titulo: 'Drácula', autor: 'Bram Stoker', pais: 'Irlanda', anio: 2017, lectura: 'leido', genero: 'Terror' }),
  mk({ titulo: 'Crimen y castigo', autor: 'Fedor Dostoyevski', pais: 'Rusia', editorial: 'Panamericana', anio: null }),
]

describe('applyFilters', () => {
  it('busca sin importar tildes ni mayúsculas', () => {
    expect(applyFilters(books, { ...emptyFilters, q: 'dracula' }).map((b) => b.titulo)).toEqual(['Drácula'])
    expect(applyFilters(books, { ...emptyFilters, q: 'CAMUS planeta' })).toHaveLength(1)
  })
  it('filtra por lectura, estado y género', () => {
    expect(applyFilters(books, { ...emptyFilters, lectura: 'leido' })).toHaveLength(1)
    expect(applyFilters(books, { ...emptyFilters, lectura: 'porleer' })).toHaveLength(2)
    expect(applyFilters(books, { ...emptyFilters, lectura: 'leyendo' })).toHaveLength(0)
    expect(applyFilters(books, { ...emptyFilters, estados: ['usado'] })).toHaveLength(1)
    expect(applyFilters(books, { ...emptyFilters, generos: ['Terror'] })).toHaveLength(1)
  })
  it('filtra y agrupa por autor', () => {
    expect(applyFilters(books, { ...emptyFilters, autor: 'stoker' }).map((b) => b.titulo)).toEqual(['Drácula'])
    const two = [...books, mk({ titulo: 'Otro', autor: 'Bram Stoker' })]
    const g = groupByAutor(applyFilters(two, { ...emptyFilters, agrupar: true }))
    expect(g.map((x) => [x.autor, x.books.length])).toEqual([['Albert Camus', 1], ['Bram Stoker', 2], ['Fedor Dostoyevski', 1]])
  })
  it('filtra por rango de años y excluye los libros sin año', () => {
    expect(applyFilters(books, { ...emptyFilters, desde: 2018 })).toHaveLength(1)
    expect(applyFilters(books, { ...emptyFilters, hasta: 2020 })).toHaveLength(2)
  })
  it('ordena por título con acentos y por año', () => {
    expect(applyFilters(books, emptyFilters).map((b) => b.titulo)).toEqual(['Crimen y castigo', 'Drácula', 'El extranjero'])
    expect(applyFilters(books, { ...emptyFilters, orden: 'anio-desc' })[0].titulo).toBe('El extranjero')
  })
  it('cuenta filtros activos y calcula facetas', () => {
    expect(countActive({ ...emptyFilters, lectura: 'porleer', estados: ['nuevo'], pais: 'Rusia' })).toBe(3)
    const f = facets(books)
    expect(f.paises).toEqual(['Argelia', 'Irlanda', 'Rusia'])
    expect(f.anios[0]).toBe(2017)
  })
})
