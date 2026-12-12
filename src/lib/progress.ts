import type { Book, Lectura } from '../types'

type P = Pick<Book, 'lectura' | 'paginas' | 'pagina' | 'porcentaje'>

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/** Avance (0–100) de un libro, según su estado. */
export function progressOf(b: P): number {
  if (b.lectura === 'leido') return 100
  if (b.lectura === 'porleer') return 0
  if (b.paginas && b.pagina !== null) return clamp(Math.round((b.pagina / b.paginas) * 100), 0, 100)
  return clamp(Math.round(b.porcentaje), 0, 100)
}

/** Cambio de estado: ajusta el avance de forma coherente. */
export function withLectura(b: P, lectura: Lectura): P {
  if (lectura === 'leido') return { ...b, lectura, pagina: b.paginas, porcentaje: 100 }
  if (lectura === 'porleer') return { ...b, lectura, pagina: null, porcentaje: 0 }
  // leyendo: si venía de "leído" arranca de nuevo; si venía de "por leer" también
  const started = b.lectura === 'leyendo'
  return { ...b, lectura, pagina: started ? b.pagina : b.paginas ? 0 : null, porcentaje: started ? b.porcentaje : 0 }
}

/** Actualiza la página actual. Al llegar al final se marca como leído. */
export function withPagina(b: P, pagina: number): P {
  const total = b.paginas ?? 0
  const p = clamp(Math.round(pagina), 0, total || Math.max(0, Math.round(pagina)))
  const pct = total ? clamp(Math.round((p / total) * 100), 0, 100) : b.porcentaje
  const next = { ...b, pagina: p, porcentaje: pct }
  if (total && p >= total) return withLectura(next, 'leido')
  return { ...next, lectura: p > 0 || b.lectura === 'leyendo' ? 'leyendo' : b.lectura }
}

/** Actualiza el porcentaje. Con páginas totales, también calcula la página. */
export function withPorcentaje(b: P, porcentaje: number): P {
  const pct = clamp(Math.round(porcentaje), 0, 100)
  const next = { ...b, porcentaje: pct, pagina: b.paginas ? Math.round((pct / 100) * b.paginas) : b.pagina }
  if (pct >= 100) return withLectura(next, 'leido')
  return { ...next, lectura: 'leyendo' }
}

/** Define las páginas totales y conserva el avance actual. */
export function withPaginas(b: P, paginas: number | null): P {
  if (!paginas || paginas <= 0) return { ...b, paginas: null, pagina: null }
  const pagina = b.lectura === 'leido' ? paginas : b.lectura === 'leyendo' ? Math.round((progressOf(b) / 100) * paginas) : null
  return { ...b, paginas: Math.round(paginas), pagina }
}
