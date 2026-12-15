import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Check, ArrowRight, Fuel } from 'lucide-react'
import MagneticButton from './MagneticButton'
import { PRICING } from '../data'
import { useQuote } from '../quote/QuoteContext'

gsap.registerPlugin(ScrollTrigger)

export default function Pricing() {
  const root = useRef(null)
  const { openQuote } = useQuote()

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.price-card', {
        y: 60,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.15,
        scrollTrigger: { trigger: '.price-grid', start: 'top 80%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="tarifs" ref={root} className="relative z-10 bg-bg px-4 py-24 md:px-10 md:py-36">
      <div className="mx-auto mb-14 max-w-6xl px-2 md:mb-20">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/50">05 — Tarifs</p>
        <h2 className="mt-4 max-w-3xl text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
          Un prix clair, <span className="font-extrabold italic text-accent">à la journée.</span>
        </h2>
      </div>

      <div className="price-grid mx-auto grid max-w-6xl items-center gap-5 md:grid-cols-3">
        {PRICING.map((plan) => {
          const f = plan.featured
          return (
            <article
              key={plan.name}
              className={`price-card relative flex flex-col rounded-[2.5rem] p-8 md:p-10 ${
                f
                  ? 'lime-gradient text-abyss shadow-[0_40px_80px_-30px_rgba(168,221,44,0.45)] md:scale-[1.05]'
                  : 'border border-ink/10 bg-surface text-ink'
              }`}
            >
              {f && (
                <span className="absolute right-8 top-8 rounded-full bg-abyss px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">
                  Avec chauffeur
                </span>
              )}
              <p className="font-mono text-xs uppercase tracking-[0.2em] opacity-70">{plan.name}</p>
              <p className="mt-6 text-4xl font-extrabold italic tracking-tight md:text-5xl">{plan.price}</p>
              <p className="mt-1 font-mono text-xs opacity-70">{plan.unit}</p>
              <p className="mt-6 text-sm opacity-80">{plan.for}</p>

              <ul className={`mt-6 space-y-3 border-t pt-6 text-sm ${f ? 'border-abyss/15' : 'border-ink/10'}`}>
                {plan.features.map((feat) => {
                  const fuel = /carburant/i.test(feat)
                  const Icon = fuel ? Fuel : Check
                  return (
                    <li key={feat} className={`flex items-start gap-3 ${fuel ? 'font-semibold' : ''}`}>
                      <Icon size={16} strokeWidth={2.5} className={`mt-0.5 shrink-0 ${f ? 'text-abyss' : 'text-accent'}`} />
                      {feat}
                    </li>
                  )
                })}
              </ul>

              <MagneticButton onClick={() => openQuote(plan.name)} variant={f ? 'dark' : 'accent'} className="mt-10 w-full">
                {f ? 'Réserver' : 'Demander un devis'}
                <ArrowRight size={16} strokeWidth={2.5} />
              </MagneticButton>
            </article>
          )
        })}
      </div>
    </section>
  )
}
