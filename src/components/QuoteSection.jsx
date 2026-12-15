import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, CalendarCheck } from 'lucide-react'
import CityMap from './CityMap'
import QuoteList from './QuoteList'
import MagneticButton from './MagneticButton'
import { useQuote } from '../quote/QuoteContext'
import { haversineKm } from '../lib/geo'
import { estimate } from '../lib/pricing'
import { VEHICLES } from '../data'

gsap.registerPlugin(ScrollTrigger)

// Trajets types à Lubumbashi (coordonnées approximatives) — prix = jours × tarif journalier
const EXAMPLES = [
  { label: 'Transfert aéroport', from: 'Centre-ville', to: 'Aéroport de Luano', a: { lat: -11.661, lng: 27.479 }, b: { lat: -11.591, lng: 27.531 }, days: 1, passengers: 6 },
  { label: 'Mariage', from: 'Golf', to: 'Kampemba', a: { lat: -11.672, lng: 27.462 }, b: { lat: -11.64, lng: 27.5 }, days: 2, passengers: 8 },
  { label: 'Mission entreprise', from: 'Kenya', to: 'Ruashi', a: { lat: -11.69, lng: 27.47 }, b: { lat: -11.625, lng: 27.54 }, days: 5, passengers: 4 },
].map((e, i) => ({
  ...e,
  ref: `EX-0${i + 1}`,
  vehicle: VEHICLES[0].id,
  km: haversineKm(e.a, e.b) * 1.3,
  total: estimate({ vehicle: VEHICLES[0].id, days: e.days }).total,
  coords: [[e.a.lat, e.a.lng], [e.b.lat, e.b.lng]],
}))

export default function QuoteSection() {
  const root = useRef(null)
  const { quotes, removeQuote, openQuote } = useQuote()

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.devis-anim', {
        y: 50,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.15,
        scrollTrigger: { trigger: root.current, start: 'top 75%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  const mine = useMemo(() => quotes.slice(0, 3), [quotes])
  const mapRoutes = useMemo(
    () => [...EXAMPLES.map((e) => ({ coords: e.coords, muted: true })), ...mine.map((q) => ({ coords: q.coords, muted: false }))],
    [mine],
  )

  return (
    <section id="devis" ref={root} className="relative z-10 bg-bg px-4 pb-10 pt-28 md:px-10 md:pt-40">
      <div className="mx-auto mb-12 flex max-w-6xl flex-wrap items-end justify-between gap-6 px-2">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/50">04 — Réservation</p>
          <h2 className="mt-4 max-w-2xl text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
            Réservez <span className="font-extrabold italic text-accent">en 1 minute.</span>
          </h2>
        </div>
        <MagneticButton onClick={() => openQuote()} variant="accent">
          <CalendarCheck size={16} /> Faire une demande
        </MagneticButton>
      </div>

      <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-[1fr_1.15fr]">
        <div className="devis-anim flex flex-col rounded-[2rem] border border-ink/10 bg-surface p-5 md:p-7">
          {quotes.length > 0 && (
            <>
              <div className="mb-4 flex items-center justify-between">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/60">Mes demandes récentes</p>
                {quotes.length > 3 && (
                  <button type="button" onClick={() => openQuote(null, 'list')} className="link-lift font-mono text-[11px] uppercase tracking-[0.2em] text-accent">
                    Tout voir ({quotes.length})
                  </button>
                )}
              </div>
              <QuoteList quotes={mine} onRemove={removeQuote} />
              <div className="my-6 h-px bg-ink/10" />
            </>
          )}
          <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/60">Exemples de réservations</p>
          <QuoteList quotes={EXAMPLES} />
          <button type="button" onClick={() => openQuote()} className="link-lift mt-6 inline-flex items-center gap-2 self-start text-sm font-semibold hover:text-accent">
            Calculer ma réservation <ArrowRight size={16} />
          </button>
        </div>

        <div className="devis-anim relative min-h-[420px] overflow-hidden rounded-[2rem] border border-ink/10 shadow-[0_30px_60px_-35px_rgba(0,0,0,0.9)]">
          <CityMap routes={mapRoutes} scrollZoom={false} className="absolute inset-0" />
          <div className="pointer-events-none absolute bottom-4 left-4 z-[500] flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.2em]">
            <span className="rounded-full bg-abyss/90 px-3 py-1.5 shadow backdrop-blur">
              <span className="mr-1.5 inline-block h-0.5 w-4 border-t-2 border-dashed border-ink/60 align-middle" /> Exemples
            </span>
            <span className="rounded-full bg-abyss/90 px-3 py-1.5 shadow backdrop-blur">
              <span className="mr-1.5 inline-block h-0.5 w-4 bg-accent align-middle" /> Mes demandes
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
