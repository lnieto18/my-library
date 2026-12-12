import type { Book, Lectura } from '../types'

/** Acepta libros guardados con el formato anterior (campo `leido`) y los lleva al actual. */
export function normalizeBook(raw: unknown): Book {
  const r = raw as Record<string, unknown>
  const old = r.leido === true
  const lectura: Lectura = r.lectura === 'leyendo' || r.lectura === 'leido' || r.lectura === 'porleer' ? r.lectura : old ? 'leido' : 'porleer'
  const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null)
  const paginas = num(r.paginas)
  return {
    id: String(r.id),
    titulo: String(r.titulo ?? ''),
    autor: String(r.autor ?? ''),
    genero: (r.genero as string | null) ?? null,
    pais: (r.pais as string | null) ?? null,
    editorial: (r.editorial as string | null) ?? null,
    anio: num(r.anio),
    estado: r.estado === 'usado' ? 'usado' : 'nuevo',
    lectura,
    paginas,
    pagina: num(r.pagina),
    porcentaje: num(r.porcentaje) ?? (lectura === 'leido' ? 100 : 0),
    notas: (r.notas as string | null) ?? null,
  }
}
