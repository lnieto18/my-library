import { describe, expect, it } from 'vitest'
import { progressOf, withLectura, withPagina, withPaginas, withPorcentaje } from './progress'

const base = { lectura: 'porleer' as const, paginas: null, pagina: null, porcentaje: 0 }

describe('progreso de lectura', () => {
  it('por leer = 0% y leído = 100%', () => {
    expect(progressOf(base)).toBe(0)
    expect(progressOf({ ...base, lectura: 'leido' })).toBe(100)
  })
  it('calcula el % a partir de las páginas', () => {
    expect(progressOf({ lectura: 'leyendo', paginas: 200, pagina: 50, porcentaje: 0 })).toBe(25)
  })
  it('empezar a leer deja el avance en 0', () => {
    const r = withLectura({ ...base, paginas: 300 }, 'leyendo')
    expect(r).toMatchObject({ lectura: 'leyendo', pagina: 0, porcentaje: 0 })
  })
  it('actualizar página y marcar leído al llegar al final', () => {
    const r1 = withPagina({ ...base, lectura: 'leyendo', paginas: 200, pagina: 0 }, 100)
    expect(r1).toMatchObject({ lectura: 'leyendo', pagina: 100, porcentaje: 50 })
    const r2 = withPagina(r1, 200)
    expect(r2).toMatchObject({ lectura: 'leido', pagina: 200, porcentaje: 100 })
  })
  it('no deja pasar de las páginas totales ni bajar de 0', () => {
    expect(withPagina({ ...base, lectura: 'leyendo', paginas: 100, pagina: 10 }, -5).pagina).toBe(0)
    expect(withPagina({ ...base, lectura: 'leyendo', paginas: 100, pagina: 10 }, 999).lectura).toBe('leido')
  })
  it('porcentaje sin páginas y con páginas', () => {
    expect(withPorcentaje(base, 40)).toMatchObject({ lectura: 'leyendo', porcentaje: 40, pagina: null })
    expect(withPorcentaje({ ...base, paginas: 250 }, 40)).toMatchObject({ pagina: 100, porcentaje: 40 })
    expect(withPorcentaje(base, 100).lectura).toBe('leido')
  })
  it('definir páginas totales conserva el avance', () => {
    const r = withPaginas({ lectura: 'leyendo', paginas: null, pagina: null, porcentaje: 50 }, 300)
    expect(r).toMatchObject({ paginas: 300, pagina: 150 })
    expect(withPaginas(r, null)).toMatchObject({ paginas: null, pagina: null })
  })
  it('volver a por leer reinicia el avance', () => {
    expect(withLectura({ lectura: 'leyendo', paginas: 100, pagina: 30, porcentaje: 30 }, 'porleer')).toMatchObject({ pagina: null, porcentaje: 0 })
  })
})
