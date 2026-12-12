import type { Book } from '../types'

const COVERS: [string, string][] = [
  ['#2E4A43', '#F1E9D6'],
  ['#8A3B2A', '#F6E7D4'],
  ['#E3C77A', '#2B2416'],
  ['#1F2A44', '#E8E2D2'],
  ['#C9D6CF', '#1F3A33'],
  ['#B76E4B', '#FFF4E6'],
  ['#3B2F2F', '#E9D8B8'],
  ['#D9CBB0', '#3B2A1A'],
]
const TINTS = ['bg-sage', 'bg-peach', 'bg-lilac', 'bg-butter', 'bg-mint'] as const

function hash(s: string): number {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function coverOf(b: Pick<Book, 'titulo' | 'autor'>) {
  const [bg, fg] = COVERS[hash(b.titulo + b.autor) % COVERS.length]
  return { bg, fg }
}
export function tintOf(b: Pick<Book, 'titulo' | 'autor'>): string {
  return TINTS[hash(b.autor + b.titulo) % TINTS.length]
}
