import sharp from 'sharp'
import { readFile } from 'node:fs/promises'
const svg = await readFile(new URL('../public/favicon.svg', import.meta.url))
for (const [name, size] of [['pwa-192.png', 192], ['pwa-512.png', 512], ['apple-touch-icon.png', 180]]) {
  await sharp(svg, { density: 384 }).resize(size, size).png().toFile(new URL(`../public/${name}`, import.meta.url).pathname)
}
console.log('icons ok')
