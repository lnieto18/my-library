import { describe, expect, it } from 'vitest'
import { normalizeBook } from './normalize'

describe('normalizeBook', () => {
  it('migra el formato anterior (leido: boolean)', () => {
    const old = { id: 'a', titulo: 'T', autor: 'A', genero: null, pais: null, editorial: null, anio: 2020, estado: 'usado', leido: true, notas: null }
    expect(normalizeBook(old)).toMatchObject({ lectura: 'leido', porcentaje: 100, paginas: null, estado: 'usado' })
    expect(normalizeBook({ ...old, leido: false })).toMatchObject({ lectura: 'porleer', porcentaje: 0 })
  })
  it('respeta el formato actual', () => {
    expect(normalizeBook({ id: 'b', titulo: 'T', autor: 'A', lectura: 'leyendo', paginas: 300, pagina: 30, porcentaje: 10 })).toMatchObject({ lectura: 'leyendo', paginas: 300, pagina: 30, porcentaje: 10 })
  })
})
