import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { COLORS, PROTOCOL } from '../data'

gsap.registerPlugin(ScrollTrigger)

/* 1 — Géométrie en rotation lente : anneaux concentriques + volant */
function RotatingRings({ fg, hi }) {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full">
      <g className="ring-a">
        <circle cx="200" cy="200" r="170" fill="none" stroke={fg} strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="2 10" />
        <circle cx="200" cy="30" r="7" fill={hi} />
      </g>
      <g className="ring-b">
        <circle cx="200" cy="200" r="125" fill="none" stroke={fg} strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="40 14" />
      </g>
      <g className="ring-c">
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x="194" y="112" width="12" height="22" rx="3" fill={fg} transform={`rotate(${i * 30} 200 200)`} />
        ))}
        <circle cx="200" cy="200" r="72" fill="none" stroke={fg} strokeWidth="14" />
      </g>
      <circle cx="200" cy="200" r="26" fill={hi} />
      <circle cx="200" cy="200" r="8" fill={COLORS.abyss} />
    </svg>
  )
}

/* 2 — Laser de balayage sur une grille de points */
function LaserGrid({ fg, hi }) {
  const cols = 14
  const rows = 10
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full">
      <defs>
        <linearGradient id="laserGlow" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={hi} stopOpacity="0" />
          <stop offset="1" stopColor={hi} stopOpacity="0.35" />
        </linearGradient>
      </defs>
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((_, c) => (
          <circle key={`${r}-${c}`} className="grid-dot" cx={20 + c * 27.7} cy={20 + r * 29} r="2.5" fill={fg} fillOpacity="0.3" />
        )),
      )}
      <g className="laser">
        <rect x="0" y="-40" width="400" height="40" fill="url(#laserGlow)" />
        <rect x="0" y="-1" width="400" height="2" fill={hi} />
      </g>
      <circle
        cx={20 + 9 * 27.7}
        cy={20 + 6 * 29}
        r="9"
        fill="none"
        stroke={hi}
        strokeWidth="2"
        className="target-ring"
        style={{ transformOrigin: `${20 + 9 * 27.7}px ${20 + 6 * 29}px` }}
      />
    </svg>
  )
}

/* 3 — Onde pulsante façon ECG */
const ECG =
  'M0 150 L70 150 L85 150 L95 120 L105 150 L130 150 L140 170 L155 40 L170 240 L182 150 L215 150 L230 128 L250 150 L320 150 L330 150 L340 120 L350 150 L375 150 L385 170 L400 40 L415 240 L427 150 L460 150 L475 128 L495 150 L560 150'

function Waveform({ fg, hi }) {
  return (
    <svg viewBox="0 0 560 300" className="h-full w-full" preserveAspectRatio="none">
      {[60, 150, 240].map((y) => (
        <line key={y} x1="0" x2="560" y1={y} y2={y} stroke={fg} strokeOpacity="0.12" />
      ))}
      <path d={ECG} fill="none" stroke={fg} strokeOpacity="0.18" strokeWidth="2" />
      <path className="ecg-path" d={ECG} fill="none" stroke={hi} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

const CARDS = [
  { Visual: RotatingRings, cls: 'bg-surface text-ink', fg: COLORS.ink, hi: COLORS.accent },
  { Visual: LaserGrid, cls: 'bg-raised text-ink', fg: COLORS.ink, hi: COLORS.accent },
  { Visual: Waveform, cls: 'lime-gradient text-abyss', fg: COLORS.abyss, hi: COLORS.abyss },
]

export default function Protocol() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to('.ring-a', { rotation: 360, svgOrigin: '200 200', duration: 40, repeat: -1, ease: 'none' })
      gsap.to('.ring-b', { rotation: -360, svgOrigin: '200 200', duration: 28, repeat: -1, ease: 'none' })
      gsap.to('.ring-c', { rotation: 360, svgOrigin: '200 200', duration: 18, repeat: -1, ease: 'none' })

      const scan = gsap.timeline({ repeat: -1, yoyo: true })
      scan.fromTo('.laser', { y: 0 }, { y: 300, duration: 3.2, ease: 'none' }, 0)
      scan.to(
        '.grid-dot',
        {
          fillOpacity: 0.95,
          fill: COLORS.accent,
          duration: 0.18,
          yoyo: true,
          repeat: 1,
          stagger: { amount: 2.9, grid: [10, 14], axis: 'y', from: 'start' },
        },
        0.05,
      )
      gsap.to('.target-ring', { scale: 1.8, opacity: 0, duration: 1.4, repeat: -1, ease: 'power3.out' })

      const path = root.current.querySelector('.ecg-path')
      if (path) {
        const len = path.getTotalLength()
        gsap.set(path, { strokeDasharray: `${len * 0.28} ${len}` })
        gsap.fromTo(path, { strokeDashoffset: len * 0.28 }, { strokeDashoffset: -len, duration: 2.6, repeat: -1, ease: 'none' })
      }

      // Empilement sticky
      const cards = gsap.utils.toArray('.protocol-card')
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return
        ScrollTrigger.create({
          trigger: card,
          start: 'top top',
          endTrigger: cards[cards.length - 1],
          end: 'top top',
          pin: true,
          pinSpacing: false,
        })
        gsap.to(card.querySelector('.protocol-inner'), {
          scale: 0.9,
          filter: 'blur(20px)',
          opacity: 0.5,
          ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top top', scrub: true },
        })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="protocole" ref={root} className="relative bg-bg">
      <div className="mx-auto max-w-6xl px-6 pb-10 pt-24 md:px-10 md:pt-36">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/50">03 — Méthode</p>
        <h2 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
          Trois étapes. <span className="font-extrabold italic text-accent">Zéro stress.</span>
        </h2>
      </div>

      {PROTOCOL.map((p, i) => {
        const { Visual, cls, fg, hi } = CARDS[i]
        return (
          <div key={p.step} className="protocol-card relative flex h-[100dvh] items-center justify-center px-4 md:px-10" style={{ zIndex: i + 1 }}>
            <div
              className={`protocol-inner grid h-[82dvh] w-full max-w-6xl grid-rows-[auto_1fr] overflow-hidden rounded-[3rem] border border-ink/10 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] md:grid-cols-2 md:grid-rows-1 ${cls}`}
            >
              <div className="flex flex-col justify-between gap-6 p-8 md:p-14">
                <span className="font-mono text-sm tracking-[0.2em] opacity-60">ÉTAPE / {p.step}</span>
                <div>
                  <h3 className="text-5xl font-extrabold italic tracking-tight md:text-7xl">
                    {p.title}
                    <span className={i === 2 ? '' : 'text-accent'}>.</span>
                  </h3>
                  <p className="mt-5 max-w-sm text-base leading-relaxed opacity-75 md:text-lg">{p.desc}</p>
                </div>
              </div>
              <div className="relative flex min-h-0 items-center justify-center p-6 md:p-14">
                <div className="h-full max-h-[26rem] w-full max-w-[28rem]">
                  <Visual fg={fg} hi={hi} />
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
}
