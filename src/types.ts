export type Estado = 'nuevo' | 'usado'

export interface Book {
  id: string
  titulo: string
  autor: string
  genero: string | null
  pais: string | null
  editorial: string | null
  anio: number | null
  estado: Estado
  leido: boolean
  notas: string | null
}

export type BookDraft = Omit<Book, 'id'>
