import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowRight, Phone, Users, Armchair, UserCheck } from 'lucide-react'
import MagneticButton from './MagneticButton'
import { BRAND, HERO_SLIDES, HERO_SLIDE_DURATION } from '../data'
import { useQuote } from '../quote/QuoteContext'

const FADE_MS = 1200

export default function Hero() {
  const root = useRef(null)
  const { openQuote } = useQuote()
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  // Défilement automatique : la fin de la barre de progression passe à l'image suivante,
  // ce qui garde la barre et le changement d'image synchronisés (y compris après une pause).
  // Désactivé si l'utilisateur préfère réduire les animations.
  const next = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setActive((i) => (i + 1) % HERO_SLIDES.length)
  }

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-anim', {
        y: 40,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.08,
        delay: 0.25,
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="hero" ref={root} className="relative h-[100dvh] min-h-[640px] w-full overflow-hidden bg-abyss">
      {/* Diaporama de fond : promotions et activités (voir HERO_SLIDES dans data.js) */}
      {HERO_SLIDES.map((s, i) => (
        <div
          key={s.tag}
          aria-hidden={i !== active}
          className="absolute inset-0 overflow-hidden transition-opacity ease-in-out"
          style={{ opacity: i === active ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
        >
          <div className={`absolute inset-0 ${s.mobile ?? ''}`}>
            <img
              src={s.image}
              alt={s.alt}
              className={`h-full w-full object-cover ${s.position ?? 'object-center'} ${i === active ? 'hero-kenburns' : ''}`}
              style={{ animationDuration: `${HERO_SLIDE_DURATION + FADE_MS}ms` }}
              fetchPriority={i === 0 ? 'high' : 'low'}
              decoding="async"
            />
          </div>
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/70 to-abyss/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-abyss/90 via-abyss/40 to-transparent" />
      {/* Mobile : masque les textes de l'affiche en bas de l'image */}
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-abyss via-abyss/90 to-transparent md:hidden" />

      {/* Indicateur du diaporama : nom de la promo / activité + barres cliquables */}
      {HERO_SLIDES.length > 1 && (
        <div
          className="hero-anim absolute inset-x-6 top-24 z-20 md:left-auto md:right-16 md:w-80"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <p className="flex items-baseline gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/60" aria-live="polite">
            <span className="text-accent">{String(active + 1).padStart(2, '0')} / {String(HERO_SLIDES.length).padStart(2, '0')}</span>
            <span className="font-bold text-ink">{HERO_SLIDES[active].tag}</span>
            <span className="hidden truncate sm:inline">· {HERO_SLIDES[active].label}</span>
          </p>
          <div className="mt-3 flex gap-1.5">
            {HERO_SLIDES.map((s, i) => (
              <button
                key={s.tag}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Afficher : ${s.tag}`}
                aria-current={i === active}
                className="group relative h-6 flex-1"
              >
                <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-ink/20 transition-colors group-hover:bg-ink/40">
                  {i < active && <span className="absolute inset-0 bg-accent/70" />}
                  {i === active && (
                    <span
                      key={active}
                      className="hero-progress absolute inset-0 bg-accent"
                      style={{ animationDuration: `${HERO_SLIDE_DURATION}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                      onAnimationEnd={next}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="relative z-10 flex h-full flex-col justify-end px-6 pb-14 md:px-16 md:pb-20">
        <div className="max-w-4xl">
          <p className="hero-anim mb-6 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/70 md:text-xs">
            <span className="h-px w-8 bg-accent" />
            {BRAND.tagline}
          </p>

          <h1>
            <span className="hero-anim block text-3xl font-bold tracking-tight md:text-6xl">Vos déplacements</span>
            <span className="hero-anim block bg-gradient-to-r from-[#c4ef3a] via-accent to-accent2 bg-clip-text pb-2 text-[3.6rem] font-extrabold italic leading-[0.95] tracking-tight text-transparent sm:text-[5.5rem] md:text-[8.5rem]">
              en toute sérénité.
            </span>
          </h1>

          <p className="hero-anim mt-5 max-w-md text-base leading-relaxed text-ink/70 md:text-lg">
            Mazda Biante spacieuse et confortable, idéale pour vos déplacements en groupe. Avec chauffeur professionnel.
          </p>

          <div className="hero-anim mt-8 flex flex-wrap items-center gap-4">
            <MagneticButton onClick={() => openQuote()} variant="accent">
              {BRAND.cta}
              <ArrowRight size={18} strokeWidth={2.5} />
            </MagneticButton>
            <a href={BRAND.phoneHref} className="link-lift inline-flex items-center gap-2 font-mono text-sm text-ink/80 hover:text-accent">
              <Phone size={16} /> {BRAND.phone}
            </a>
          </div>

          {/* Offre Black Friday : visible sur mobile et tablette (l'encadré de droite ne s'affiche qu'en grand écran) */}
          <div className="hero-anim mt-6 inline-flex items-center gap-3 rounded-full border border-accent/40 bg-abyss/60 py-1.5 pl-1.5 pr-4 backdrop-blur-md xl:hidden">
            <span className="rounded-full bg-accent px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-abyss">
              Black Friday
            </span>
            <span className="text-sm font-semibold text-ink/50 line-through decoration-2">100 $</span>
            <span className="text-lg font-extrabold italic text-accent">
              75 $<span className="ml-1 text-xs font-semibold not-italic text-ink/70">/ jour</span>
            </span>
          </div>
        </div>

        <dl className="hero-anim absolute bottom-20 right-16 hidden w-56 flex-col gap-3 xl:flex">
          {[
            [Users, '8 places', 'Groupes'],
            [Armchair, 'Confort', 'Familial'],
            [UserCheck, 'Chauffeur', 'Professionnel'],
          ].map(([Icon, v, l]) => (
            <div key={v} className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-abyss/50 px-4 py-3 backdrop-blur-md">
              <Icon size={20} className="text-accent" />
              <div>
                <dt className="text-sm font-bold">{v}</dt>
                <dd className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/60">{l}</dd>
              </div>
            </div>
          ))}
          <div className="lime-gradient relative mt-3 flex items-center rounded-2xl px-5 pb-3 pt-4 text-abyss">
            <span className="absolute -top-3 left-4 rounded-full bg-abyss px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-accent ring-1 ring-accent/60">
              Black Friday
            </span>
            <span className="mr-2 text-base font-semibold line-through decoration-2 opacity-60">100 $</span>
            <span className="text-2xl font-extrabold italic">75 $</span>
            <span className="ml-1 text-sm font-semibold">/ jour</span>
          </div>
        </dl>
      </div>
    </section>
  )
}
