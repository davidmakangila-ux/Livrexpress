import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { IMAGES, MANIFESTO } from '../data'

gsap.registerPlugin(ScrollTrigger)

const Words = ({ text, className = '' }) =>
  text.split(' ').map((w, i) => (
    <span key={i} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
      <span className={`word inline-block ${className}`}>{w}&nbsp;</span>
    </span>
  ))

export default function Philosophy() {
  const root = useRef(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.manifesto-img',
        { yPercent: -12 },
        {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
      gsap.from('.common .word', {
        yPercent: 110,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.04,
        scrollTrigger: { trigger: '.common', start: 'top 80%' },
      })
      gsap.from('.ours .word', {
        yPercent: 110,
        opacity: 0,
        duration: 1.1,
        ease: 'power3.out',
        stagger: 0.08,
        scrollTrigger: { trigger: '.ours', start: 'top 80%' },
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} className="relative overflow-hidden bg-abyss px-6 py-32 md:px-16 md:py-48">
      <img
        src={IMAGES.manifesto}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="manifesto-img absolute inset-x-0 -top-[15%] h-[130%] w-full object-cover opacity-[0.16] grayscale"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-abyss via-abyss/40 to-abyss" />

      <div className="relative mx-auto max-w-6xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink/50">02 — Manifeste</p>

        <p className="common mt-10 max-w-2xl text-xl leading-snug text-ink/60 md:text-3xl">
          <Words text={MANIFESTO.common} />
        </p>

        <p className="ours mt-12 text-5xl font-extrabold italic leading-[1] tracking-tight sm:text-7xl md:text-[7.5rem]">
          <Words text={MANIFESTO.ours.join(' ')} />
          <br />
          <Words text={MANIFESTO.keyword} className="text-accent" />
        </p>

        <div className="mt-16 flex flex-wrap gap-x-12 gap-y-4 border-t border-ink/15 pt-8 font-mono text-xs uppercase tracking-[0.2em] text-ink/50">
          <span>Ponctualité garantie</span>
          <span>Véhicule contrôlé</span>
          <span>Chauffeur dédié</span>
        </div>
      </div>
    </section>
  )
}
