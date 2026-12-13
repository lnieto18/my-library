import type { ReactNode } from 'react'

/* Paisaje de papel (origami): capas recortadas con bordes curvos, sombra entre capas,
   grano de papel y pliegues. Día y noche son dos juegos de capas que se funden, y el sol
   y la luna se mueven detrás de las montañas (ver `.sun`, `.moon` en index.css). */

type Pt = [number, number]

/** Curva suave (Catmull-Rom) por los puntos, cerrada hacia abajo. */
function ridge(pts: Pt[], bottom = 310): string {
  let d = `M${pts[0][0]} ${pts[0][1]}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`
  }
  const last = pts[pts.length - 1]
  return `${d}L${last[0]} ${bottom}L${pts[0][0]} ${bottom}Z`
}

const BACK: Pt[] = [[-20, 170], [90, 128], [190, 96], [290, 150], [400, 118], [520, 156], [640, 100], [760, 146], [880, 112], [1000, 150], [1090, 124], [1160, 160]]
const MID: Pt[] = [[-20, 200], [110, 176], [230, 190], [360, 168], [500, 196], [640, 178], [780, 198], [920, 172], [1060, 194], [1160, 180]]
const HILL: Pt[] = [[-20, 226], [140, 208], [300, 222], [460, 236], [620, 214], [800, 230], [960, 212], [1160, 224]]
const HILL2: Pt[] = [[-20, 252], [160, 236], [330, 250], [520, 262], [700, 240], [880, 256], [1020, 238], [1160, 250]]
const FRONT: Pt[] = [[-20, 276], [200, 262], [420, 276], [640, 284], [860, 268], [1160, 278]]

/** Pino plegado: cada piso son dos triángulos, uno con luz y otro en sombra. */
function Pine({ x, y, h, c1, c2 }: { x: number; y: number; h: number; c1: string; c2: string }) {
  const w = h * 0.42
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const t = y + i * h * 0.2
        const ww = w * (0.55 + i * 0.24)
        const hh = h * 0.36
        return (
          <g key={i}>
            <path d={`M${x} ${t}L${x - ww / 2} ${t + hh}L${x} ${t + hh * 0.84}Z`} fill={c1} />
            <path d={`M${x} ${t}L${x + ww / 2} ${t + hh}L${x} ${t + hh * 0.84}Z`} fill={c2} />
          </g>
        )
      })}
    </g>
  )
}

interface Palette {
  sky: [string, string, string]
  back: [string, string]
  mid: [string, string]
  hill: [string, string]
  hill2: [string, string]
  front: [string, string]
  crease: string
  pine: [string, string, string]
  fade: string
}

const DAY: Palette = {
  sky: ['#F6C9A8', '#F8DEC9', '#F6EFE3'],
  back: ['#EDBBA0', '#E4A98D'],
  mid: ['#C9A58C', '#B98E75'],
  hill: ['#9DB89B', '#7FA082'],
  hill2: ['#6F9477', '#5A8062'],
  front: ['#3F6650', '#2F5440'],
  crease: '#B8705A',
  pine: ['#4A7A5A', '#355E45', '#244634'],
  fade: '#F6EFE3',
}
const NIGHT: Palette = {
  sky: ['#0B1230', '#1F2756', '#121A2B'],
  back: ['#3A4A86', '#2C3A70'],
  mid: ['#2E3C6C', '#24305A'],
  hill: ['#27425F', '#1E3550'],
  hill2: ['#1E3652', '#172C45'],
  front: ['#14253D', '#0E1A2A'],
  crease: '#101A3C',
  pine: ['#1F4A46', '#163836', '#0F2A2A'],
  fade: '#121A2B',
}

function Land({ p, id, night }: { p: Palette; id: string; night: boolean }) {
  const fill = (k: string) => `url(#${id}-${k})`
  const edge = { stroke: '#fff', strokeOpacity: night ? 0.14 : 0.4, strokeWidth: 0.8 }
  return (
    <g>
      <defs>
        {(['back', 'mid', 'hill', 'hill2', 'front'] as const).map((k) => (
          <linearGradient key={k} id={`${id}-${k}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p[k][0]} />
            <stop offset="1" stopColor={p[k][1]} />
          </linearGradient>
        ))}
        <linearGradient id={`${id}-fold`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={p.crease} stopOpacity="0.4" />
          <stop offset="1" stopColor={p.crease} stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.fade} stopOpacity="0" />
          <stop offset="1" stopColor={p.fade} />
        </linearGradient>
      </defs>
      <path d={ridge(BACK)} fill={fill('back')} filter="url(#paper-shadow)" {...edge} />
      {/* pliegues de las cumbres */}
      <path d="M190 96L236 132L196 204L146 150Z" fill={`url(#${id}-fold)`} />
      <path d="M640 100L690 138L650 206L600 150Z" fill={`url(#${id}-fold)`} />
      <path d="M880 112L926 146L890 206L840 152Z" fill={`url(#${id}-fold)`} />
      <path d="M400 118L446 150L410 204L360 156Z" fill={`url(#${id}-fold)`} />
      <path d={ridge(MID)} fill={fill('mid')} filter="url(#paper-shadow)" {...edge} />
      <path d={ridge(HILL)} fill={fill('hill')} filter="url(#paper-shadow)" {...edge} />
      <path d={ridge(HILL2)} fill={fill('hill2')} filter="url(#paper-shadow)" {...edge} />
      <g filter="url(#paper-shadow-s)">
        <Pine x={60} y={190} h={84} c1={p.pine[0]} c2={p.pine[1]} />
        <Pine x={96} y={214} h={56} c1={p.pine[1]} c2={p.pine[2]} />
        <Pine x={440} y={206} h={62} c1={p.pine[0]} c2={p.pine[1]} />
        <Pine x={720} y={200} h={70} c1={p.pine[0]} c2={p.pine[1]} />
        <Pine x={1000} y={196} h={80} c1={p.pine[0]} c2={p.pine[1]} />
        <Pine x={1040} y={216} h={58} c1={p.pine[1]} c2={p.pine[2]} />
        <Pine x={1096} y={190} h={90} c1={p.pine[0]} c2={p.pine[1]} />
      </g>
      <path d={ridge(FRONT)} fill={fill('front')} filter="url(#paper-shadow)" {...edge} />
      <rect y="250" width="1140" height="60" fill={`url(#${id}-fade)`} />
    </g>
  )
}

/** Pila de libros de papel sobre la colina; de noche se enciende una lamparita. */
function Books() {
  return (
    <g transform="translate(760 226)" filter="url(#paper-shadow-s)">
      <g className="lamp">
        <circle cx="32" cy="18" r="34" fill="#F4B26B" fillOpacity="0.22" />
        <circle cx="32" cy="18" r="4" fill="#FFD58A" />
      </g>
      <rect y="16" width="64" height="12" rx="2" fill="#1F3A2E" className="book-a" />
      <rect x="4" y="4" width="56" height="12" rx="2" fill="#E8642C" />
      <rect x="4" y="9" width="52" height="3" fill="#FFF3E0" opacity="0.85" />
      <rect x="8" y="-8" width="50" height="12" rx="2" fill="#F2C6D0" transform="rotate(-4 33 -2)" className="book-c" />
    </g>
  )
}

/** Sol de papel: discos superpuestos con un pliegue en diagonal. */
function Sun() {
  return (
    <g className="sun" filter="url(#paper-shadow-s)">
      <circle cx="880" cy="104" r="76" fill="#FBD9C0" />
      <circle cx="880" cy="104" r="58" fill="#F6AC7E" />
      <circle cx="880" cy="104" r="42" fill="#EE7A3A" />
      <path d="M850 134L910 74A42 42 0 0 1 850 134Z" fill="#FFB486" opacity="0.85" />
    </g>
  )
}

/** Luna de papel con facetas suaves. */
function Moon() {
  return (
    <g className="moon">
      <circle cx="880" cy="104" r="92" fill="#FFF1C8" fillOpacity="0.1" />
      <circle cx="880" cy="104" r="68" fill="#FFF1C8" fillOpacity="0.12" />
      <g filter="url(#paper-shadow-s)">
        <circle cx="880" cy="104" r="44" fill="#F3EBD3" />
        <path d="M846 120L914 82A44 44 0 0 1 846 120Z" fill="#DCD2B4" opacity="0.7" />
        <path d="M880 60L912 78L880 104L852 80Z" fill="#FFF8E4" opacity="0.7" />
      </g>
    </g>
  )
}

function stars() {
  let s = 11
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const out: { x: number; y: number; r: number; o: number }[] = []
  for (let i = 0; i < 70; i++) out.push({ x: rnd() * 1140, y: rnd() * 170, r: 1.6 + rnd() * 2.6, o: 0.55 + rnd() * 0.45 })
  return out
}
const STARS = stars()

/** Estrella de papel de cuatro puntas. */
const spark = (x: number, y: number, r: number) =>
  `M${x} ${y - r}L${x + r * 0.32} ${y - r * 0.32}L${x + r} ${y}L${x + r * 0.32} ${y + r * 0.32}L${x} ${y + r}L${x - r * 0.32} ${y + r * 0.32}L${x - r} ${y}L${x - r * 0.32} ${y - r * 0.32}Z`

/** Nube de papel: facetas claras y oscuras. */
function Cloud({ x, y, s, night }: { x: number; y: number; s: number; night: boolean }) {
  const [a, b, c] = night ? ['#5E70B8', '#4A5A9E', '#38467F'] : ['#FFF7EC', '#F3E2D0', '#E3CBB6']
  const P = (pts: Pt[]) => pts.map(([px, py]) => `${(x + px * s).toFixed(1)} ${(y + py * s).toFixed(1)}`).join('L')
  return (
    <g filter="url(#paper-shadow-s)">
      <path d={`M${P([[0, 22], [14, 8], [34, 12], [30, 26]])}Z`} fill={b} />
      <path d={`M${P([[14, 8], [34, 0], [54, 8], [34, 12]])}Z`} fill={a} />
      <path d={`M${P([[34, 12], [54, 8], [72, 22], [56, 28]])}Z`} fill={b} />
      <path d={`M${P([[0, 22], [30, 26], [56, 28], [72, 22], [60, 32], [10, 32]])}Z`} fill={c} />
    </g>
  )
}

/** Grulla de origami (solo de día y en pantallas anchas). */
function Crane({ x, y, s }: { x: number; y: number; s: number }) {
  const P = (pts: Pt[]) => `M${pts.map(([px, py]) => `${(x + px * s).toFixed(1)} ${(y + py * s).toFixed(1)}`).join('L')}Z`
  return (
    <g filter="url(#paper-shadow-s)">
      <path d={P([[0, 0], [26, 9], [8, 16]])} fill="#FFF7EC" />
      <path d={P([[0, 0], [-16, -12], [8, 16]])} fill="#F0D6C0" />
      <path d={P([[26, 9], [40, -5], [35, 11]])} fill="#E9B898" />
      <path d={P([[8, 16], [26, 9], [14, 22]])} fill="#E3C0A4" />
    </g>
  )
}

function Scene() {
  return (
    <svg viewBox="0 0 1140 300" preserveAspectRatio="xMidYMax slice" className="absolute top-0 h-[300px] w-[1140px] max-md:-left-[600px] md:left-0 md:h-full md:w-full" aria-hidden>
      <defs>
        {(['d', 'n'] as const).map((k) => {
          const p = k === 'd' ? DAY : NIGHT
          return (
            <linearGradient key={k} id={`sky-${k}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={p.sky[0]} />
              <stop offset="0.65" stopColor={p.sky[1]} />
              <stop offset="1" stopColor={p.sky[2]} />
            </linearGradient>
          )
        })}
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A3F8F" stopOpacity="0.9" />
          <stop offset="0.55" stopColor="#E8683C" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFB45E" stopOpacity="0.9" />
        </linearGradient>
        <filter id="paper-shadow" x="-5%" y="-30%" width="110%" height="160%">
          <feDropShadow dx="0" dy="-3" stdDeviation="4" floodColor="#2a1208" floodOpacity="0.3" />
        </filter>
        <filter id="paper-shadow-s" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2.5" floodColor="#2a1208" floodOpacity="0.28" />
        </filter>
        {/* grano de fibra de papel */}
        <filter id="paper-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0.28  0 0 0 0 0.17  0 0 0 0 0.1  0.9 0 0 0 -0.22" />
        </filter>
      </defs>

      <g className="sc-day">
        <rect width="1140" height="300" fill="url(#sky-d)" />
      </g>
      <g className="sc-night">
        <rect width="1140" height="300" fill="url(#sky-n)" />
      </g>
      <g className="stars">
        {STARS.map((s, i) => (
          <path key={i} d={spark(s.x, s.y, s.r)} fill="#FFF3D0" fillOpacity={s.o} />
        ))}
      </g>
      <rect className="dusk" width="1140" height="300" fill="url(#dusk)" />

      <g className="sc-day">
        <Cloud x={70} y={46} s={1.1} night={false} />
        <Cloud x={560} y={26} s={0.9} night={false} />
        <Cloud x={1010} y={52} s={0.8} night={false} />
        <g className="max-md:hidden">
          <Crane x={640} y={70} s={0.9} />
          <Crane x={690} y={104} s={0.6} />
        </g>
      </g>
      <g className="sc-night">
        <Cloud x={90} y={60} s={1} night />
        <Cloud x={620} y={34} s={0.9} night />
        <Cloud x={1020} y={64} s={0.75} night />
      </g>

      <Sun />
      <Moon />

      {/* la tierra de noche queda siempre debajo: así, al fundirse, el sol nunca se ve a través de las colinas */}
      <g>
        <Land p={NIGHT} id="ln" night />
      </g>
      <g className="sc-day">
        <Land p={DAY} id="ld" night={false} />
      </g>
      <Books />
      <rect width="1140" height="300" filter="url(#paper-grain)" opacity="0.55" style={{ mixBlendMode: 'multiply' }} />
    </svg>
  )
}

export function Hero({ children }: { children: ReactNode }) {
  return (
    <header className="hero relative h-[300px] overflow-hidden" style={{ viewTransitionName: 'hero' }}>
      <div className="absolute inset-0">
        <Scene />
      </div>
      <div className="hero-ui relative z-10 px-5 pt-[max(2.25rem,env(safe-area-inset-top))] md:px-10 md:pt-8">{children}</div>
    </header>
  )
}
