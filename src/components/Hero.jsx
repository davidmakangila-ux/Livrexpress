import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ArrowRight, Phone, Users, Armchair, UserCheck } from 'lucide-react'
import MagneticButton from './MagneticButton'
import { BRAND, IMAGES } from '../data'
import { useQuote } from '../quote/QuoteContext'

export default function Hero() {
  const root = useRef(null)
  const { openQuote } = useQuote()

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-img', { scale: 1.12, duration: 2.4, ease: 'power3.out' })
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
      {/* Image de l'affiche : recadrée sur le véhicule et le chauffeur */}
      <div className="absolute inset-0 origin-[60%_58%] scale-[1.75] md:origin-center md:scale-100">
        <img
          src={IMAGES.hero}
          alt="Mazda Biante blanche avec son chauffeur"
          className="hero-img h-full w-full object-cover object-[50%_52%]"
          fetchPriority="high"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-abyss via-abyss/70 to-abyss/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-abyss/90 via-abyss/40 to-transparent" />
      {/* Mobile : masque les textes de l'affiche en bas de l'image */}
      <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-abyss via-abyss/90 to-transparent md:hidden" />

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
