# Mi librería

Aplicación web (PWA) para llevar el control de mis libros: búsqueda, filtros, ficha, estadísticas, importar/exportar Excel, modo claro y noche.

**Stack:** React 19 · Tailwind CSS 4 · Vite · TypeScript · pnpm 10.11.0 · PWA (vite-plugin-pwa)

## Desarrollo

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm test       # pruebas de filtros e importación
pnpm build      # compila a dist/
pnpm icons      # regenera los íconos PWA desde public/favicon.svg
```

## Datos

- Los 245 libros iniciales salen de `src/data/libros.json` (extraídos del Excel original).
- Se guardan en el dispositivo (IndexedDB) y funcionan sin conexión.
- `src/lib/repo.ts` define la interfaz `BookRepo`; para sincronizar móvil y computador se añadirá una implementación en la nube (Supabase) sin tocar la interfaz.

## Despliegue en Vercel

Importar este repositorio en Vercel (framework: Vite, comando `pnpm build`, salida `dist`). No requiere variables de entorno por ahora.

## Siguientes pasos

- Sincronización en la nube (Supabase) con inicio de sesión.
- App móvil nativa con Capacitor y de escritorio con Tauri, reutilizando este mismo código.
