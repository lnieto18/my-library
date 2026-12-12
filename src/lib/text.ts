/** Minúsculas y sin acentos, para buscar sin preocuparse por tildes. */
export function norm(s: string): string {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

export const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true })

export function initial(titulo: string): string {
  const m = titulo.replace(/^[^\p{L}\p{N}]+/u, '')
  return (m.charAt(0) || '?').toUpperCase()
}
