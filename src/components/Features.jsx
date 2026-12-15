import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Plane, PartyPopper, Briefcase, MousePointer2 } from 'lucide-react'
import { COLORS, FEATURES } from '../data'

gsap.registerPlugin(ScrollTrigger)

const ICONS = [Plane, PartyPopper, Briefcase]

/* ---------- Carte 1 : Mélangeur Diagnostique ---------- */
function Shuffler() {
  const { items } = FEATURES.shuffler
  const [order, setOrder] = useState([0, 1, 2])

  useEffect(() => {
    const id = setInterval(() => {
      setOrder((prev) => {
        const next = [...prev]
        next.unshift(next.pop())
        return next
      })
    }, 3000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="relative h-56 px-2 pt-6">
      {items.map((item, idx) => {
        const pos = order.indexOf(idx)
        const Icon = ICONS[idx]
        return (
          <div
            key={item.step}
            className="absolute inset-x-2 top-6 rounded-[1.5rem] border border-ink/10 bg-raised p-5 shadow-[0_12px_30px_-18px_rgba(0,0,0,0.9)]"
            style={{
              transform: `translateY(${pos * 22}px) scale(${1 - pos * 0.06})`,
              transformOrigin: 'top center',
              zIndex: 3 - pos,
              opacity: 1 - pos * 0.3,
              transition: 'transform 800ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 500ms ease',
            }}
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
              <span>Usage {item.step}</span>
              <span className={pos === 0 ? 'text-accent' : ''}>{pos === 0 ? '● Disponible' : '○'}</span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <span className="lime-gradient grid h-10 w-10 place-items-center rounded-full text-abyss">
                <Icon size={18} />
              </span>
              <div>
                <p className="text-lg font-bold tracking-tight">{item.label}</p>
                <p className="text-sm text-ink/60">{item.meta}</p>
              </div>
            </div>
            <div className="mt-4 h-1 overflow-hidden rounded-full bg-ink/10">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: pos === 0 ? '100%' : '0%', transition: pos === 0 ? 'width 2.8s linear' : 'none' }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ---------- Carte 2 : Machine à Écrire Télémétrie ---------- */
function Typewriter() {
  const { messages } = FEATURES.typewriter
  const [lines, setLines] = useState([])
  const [current, setCurrent] = useState('')

  useEffect(() => {
    let msg = 0
    let ch = 0
    let timer
    const tick = () => {
      const full = messages[msg]
      if (ch <= full.length) {
        setCurrent(full.slice(0, ch))
        ch += 1
        timer = setTimeout(tick, 28 + Math.random() * 45)
      } else {
        setLines((prev) => [...prev, full].slice(-4))
        setCurrent('')
        ch = 0
        msg = (msg + 1) % messages.length
        timer = setTimeout(tick, 900)
      }
    }
    tick()
    return () => clearTimeout(timer)
  }, [messages])

  return (
    <div className="flex h-56 flex-col rounded-[1.5rem] border border-ink/10 bg-abyss p-5 font-mono text-[11px] leading-relaxed md:text-xs">
      <div className="mb-4 flex items-center justify-between">
        <span className="flex items-center gap-2 uppercase tracking-[0.2em]">
          <span className="pulse-dot h-2 w-2 rounded-full bg-accent text-accent" />
          Flux en Direct
        </span>
        <span className="text-ink/40">BMS-TRK</span>
      </div>
      <div className="flex flex-1 flex-col justify-end gap-1.5 overflow-hidden">
        {lines.map((l, i) => (
          <p key={`${l}-${i}`} className="truncate text-ink/40">
            {l}
          </p>
        ))}
        <p className="text-ink">
          {current}
          <span className="cursor-blink ml-0.5 inline-block h-3.5 w-2 translate-y-0.5 bg-accent" />
        </p>
      </div>
    </div>
  )
}

/* ---------- Carte 3 : Planificateur Protocole Curseur ---------- */
const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D']

function Scheduler() {
  const box = useRef(null)
  const cursor = useRef(null)
  const cells = useRef([])
  const save = useRef(null)
  const saveLabel = useRef(null)

  useEffect(() => {
    let ctx
    const build = () => {
      ctx?.revert()
      ctx = gsap.context(() => {
        const c = box.current.getBoundingClientRect()
        const center = (el) => {
          const r = el.getBoundingClientRect()
          return { x: r.left - c.left + r.width / 2, y: r.top - c.top + r.height / 2 }
        }
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6 })
        ;[5, 2].forEach((dayIdx, loop) => {
          const day = cells.current[dayIdx]
          const p1 = center(day)
          const p2 = center(save.current)
          tl.set(cursor.current, { x: c.width - 24, y: c.height - 10, opacity: 0, scale: 1 })
            .to(cursor.current, { opacity: 1, duration: 0.3 })
            .to(cursor.current, { x: p1.x, y: p1.y, duration: 1, ease: 'power2.inOut' })
            .to(cursor.current, { scale: 0.8, duration: 0.12, yoyo: true, repeat: 1 })
            .to(day, { scale: 0.95, duration: 0.12, yoyo: true, repeat: 1 }, '<')
            .to(day, { backgroundColor: COLORS.accent, color: COLORS.abyss, borderColor: COLORS.accent, duration: 0.25 })
            .to(cursor.current, { x: p2.x, y: p2.y, duration: 0.9, ease: 'power2.inOut' }, '+=0.35')
            .to(cursor.current, { scale: 0.8, duration: 0.12, yoyo: true, repeat: 1 })
            .to(save.current, { scale: 0.95, duration: 0.12, yoyo: true, repeat: 1 }, '<')
            .call(() => { if (saveLabel.current) saveLabel.current.textContent = 'Réservé ✓' })
            .to(cursor.current, { opacity: 0, duration: 0.35 }, '+=0.3')
            .to(day, { backgroundColor: 'rgba(0,0,0,0)', color: COLORS.ink, borderColor: 'rgba(242,245,236,0.1)', duration: 0.35 }, '+=0.9')
            .call(() => { if (saveLabel.current) saveLabel.current.textContent = 'Réserver' }, null, '<')
          if (loop === 0) tl.to({}, { duration: 0.4 })
        })
      }, box)
    }
    build()
    window.addEventListener('resize', build)
    return () => {
      window.removeEventListener('resize', build)
      ctx?.revert()
    }
  }, [])

  return (
    <div ref={box} className="relative h-56 rounded-[1.5rem] border border-ink/10 bg-raised p-5">
      <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
        <span>Mazda Biante</span>
        <span>100 $ / jour</span>
      </div>
      <div className="mt-5 grid grid-cols-7 gap-1.5">
        {DAYS.map((d, i) => (
          <div
            key={i}
            ref={(el) => (cells.current[i] = el)}
            className="grid aspect-square place-items-center rounded-xl border border-ink/10 font-mono text-xs font-bold text-ink"
          >
            {d}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-ink/60">1 jour · chauffeur inclus</span>
        <span ref={save} className="lime-gradient inline-flex rounded-full px-4 py-2 text-xs font-semibold text-abyss">
          <span ref={saveLabel}>Réserver</span>
        </span>
      </div>
      <MousePointer2
        ref={cursor}
        size={22}
        className="pointer-events-none absolute left-0 top-0 -ml-1 -mt-1 fill-ink text-abyss opacity-0 drop-shadow"
        strokeWidth={1.5}
      />
    </div>
  )
}

/* ---------- Section ---------- */
function Card({ children, title, desc, index }) {
  return (
    <article className="feature-card flex flex-col rounded-[2rem] border border-ink/10 bg-surface p-4 shadow-[0_30px_60px_-35px_rgba(0,0,0,0.9)] md:p-5">
      {children}
      <div className="px-2 pb-2 pt-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent">Atout {index}</p>
        <h3 className="mt-2 text-xl font-bold tracking-tight md:text-2xl">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink/60">{desc}</p>
      </div>
    </article>
  )
}

export default function Features() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.feat-head > *', {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: 'top 75%' },
      })
      gsap.from('.feature-card', {
        y: 60,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.15,
        scrollTrigger: { trigger: '.feature-grid', start: 'top 80%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const { shuffler, typewriter, scheduler } = FEATURES

  return (
    <section id="service" ref={root} className="px-4 py-24 md:px-10 md:py-36">
      <div className="feat-head mx-auto mb-14 max-w-6xl px-2 md:mb-20">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/50">01 — Nos services</p>
        <h2 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
          Spacieuse, confortable, <span className="font-extrabold italic text-accent">avec chauffeur.</span>
        </h2>
      </div>
      <div className="feature-grid mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
        <Card index="01" title={shuffler.title} desc={shuffler.desc}>
          <Shuffler />
        </Card>
        <Card index="02" title={typewriter.title} desc={typewriter.desc}>
          <Typewriter />
        </Card>
        <Card index="03" title={scheduler.title} desc={scheduler.desc}>
          <Scheduler />
        </Card>
      </div>
    </section>
  )
}
