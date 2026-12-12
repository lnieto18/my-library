import type { ReactNode } from 'react'

const pine = (x: number, y: number, s: number) =>
  `M${x} ${y - 38 * s}L${x - 10 * s} ${y - 14 * s}H${x - 5 * s}L${x - 13 * s} ${y + 6 * s}H${x + 13 * s}L${x + 5 * s} ${y - 14 * s}H${x + 10 * s}Z`

const MID = [60, 90, 130, 420, 455, 700, 740, 1000, 1040, 1085].map((x) => pine(x, 214 + (x % 3) * 4, 0.9 + (x % 4) * 0.08)).join('')
const NEAR = [30, 70, 980, 1030, 1100].map((x) => pine(x, 258, 1.25)).join('')

function stars() {
  let s = 11
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const out: { x: number; y: number; r: number; o: number }[] = []
  for (let i = 0; i < 150; i++) out.push({ x: rnd() * 1140, y: rnd() * 186, r: 0.6 + rnd() * 1.4, o: 0.5 + rnd() * 0.5 })
  return out
}
const STARS = stars()

function Books({ night }: { night: boolean }) {
  return (
    <g transform="translate(760 226)">
      {night && (
        <>
          <circle cx="32" cy="20" r="30" fill="#F4B26B" fillOpacity="0.18" />
          <circle cx="32" cy="20" r="3" fill="#FFD58A" />
        </>
      )}
      <rect y="16" width="64" height="12" rx="2" fill={night ? '#0E1A2A' : '#1F3A2E'} />
      <rect x="4" y="4" width="56" height="12" rx="2" fill="#E8642C" />
      <rect x="8" y="-8" width="50" height="12" rx="2" fill={night ? '#C98BA0' : '#F2C6D0'} transform="rotate(-4 33 -2)" />
    </g>
  )
}

function Scene({ night }: { night: boolean }) {
  const id = night ? 'n' : 'd'
  return (
    <svg viewBox="0 0 1140 300" preserveAspectRatio="xMidYMax slice" className={`absolute top-0 h-[300px] w-[1140px] max-md:-left-[600px] md:left-0 md:h-full md:w-full ${night ? 'hidden dark:block' : 'dark:hidden'}`} aria-hidden>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          {night ? (
            <>
              <stop offset="0" stopColor="#0B1230" />
              <stop offset="0.6" stopColor="#1F2756" />
              <stop offset="1" stopColor="#121A2B" />
            </>
          ) : (
            <>
              <stop offset="0" stopColor="#F6C9A8" />
              <stop offset="0.65" stopColor="#F8DEC9" />
              <stop offset="1" stopColor="#F6EFE3" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`fade${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={night ? '#121A2B' : '#F6EFE3'} stopOpacity="0" />
          <stop offset="1" stopColor={night ? '#121A2B' : '#F6EFE3'} />
        </linearGradient>
      </defs>
      <rect width="1140" height="300" fill={`url(#sky${id})`} />
      {night &&
        STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFF8E8" fillOpacity={s.o} />)}
      {night ? (
        <>
          <circle cx="880" cy="104" r="76" fill="#F3EBD3" fillOpacity="0.1" />
          <circle cx="880" cy="104" r="54" fill="#F3EBD3" fillOpacity="0.12" />
          <circle cx="880" cy="104" r="42" fill="#F3EBD3" />
          <circle cx="866" cy="94" r="9" fill="#DCD2B4" fillOpacity="0.8" />
          <circle cx="892" cy="110" r="6" fill="#DCD2B4" fillOpacity="0.8" />
          <circle cx="876" cy="124" r="4" fill="#DCD2B4" fillOpacity="0.8" />
        </>
      ) : (
        <>
          <circle cx="880" cy="104" r="76" fill="#FFF1DE" fillOpacity="0.45" />
          <circle cx="880" cy="104" r="48" fill="#F29A62" />
        </>
      )}
      <path d="M0 200L120 140L220 190L360 122L480 196L600 146L720 192L840 130L960 188L1060 148L1140 186V300H0Z" fill={night ? '#2E3B6E' : '#DDA58E'} />
      <path d="M0 222C140 186 260 200 400 218C560 238 700 190 860 212C980 228 1060 200 1140 214V300H0Z" fill={night ? '#243B5C' : '#9DB9A5'} />
      <path d={MID} fill={night ? '#16293F' : '#2E5A47'} />
      <path d="M0 262C200 222 380 256 560 248C760 238 920 222 1140 236V300H0Z" fill={night ? '#1A2D45' : '#4A7561'} />
      <path d={NEAR} fill={night ? '#0E1A2A' : '#1F3A2E'} />
      <Books night={night} />
      {!night && (
        <g className="max-md:hidden" fill="none" stroke="#7A3B2A" strokeWidth="1.6" strokeLinecap="round">
          <path d="M640 70q4-5 8 0q4-5 8 0" />
          <path d="M670 52q4-5 8 0q4-5 8 0" />
          <path d="M610 90q4-5 8 0q4-5 8 0" />
        </g>
      )}
      <rect y="240" width="1140" height="60" fill={`url(#fade${id})`} />
    </svg>
  )
}

export function Hero({ children }: { children: ReactNode }) {
  return (
    <header className="relative h-[300px] overflow-hidden">
      <div className="absolute inset-0">
        <Scene night={false} />
        <Scene night />
      </div>
      <div className="relative z-10 px-5 pt-[max(2.25rem,env(safe-area-inset-top))] md:px-10 md:pt-8">{children}</div>
    </header>
  )
}
