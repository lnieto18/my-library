export type Estado = 'nuevo' | 'usado'
export type Lectura = 'porleer' | 'leyendo' | 'leido'

export interface Book {
  id: string
  titulo: string
  autor: string
  genero: string | null
  pais: string | null
  editorial: string | null
  anio: number | null
  estado: Estado
  lectura: Lectura
  /** Páginas totales del libro (si se conocen). */
  paginas: number | null
  /** Página en la que vas (solo si hay páginas totales). */
  pagina: number | null
  /** Avance de 0 a 100. Si hay páginas, se calcula a partir de ellas. */
  porcentaje: number
  notas: string | null
}

export type BookDraft = Omit<Book, 'id'>

export const LECTURA_LABEL: Record<Lectura, string> = {
  porleer: 'Por leer',
  leyendo: 'Leyendo',
  leido: 'Leído',
}
