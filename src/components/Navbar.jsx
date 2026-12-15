import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import MagneticButton from './MagneticButton'
import { NAV_LINKS } from '../data'
import { useQuote } from '../quote/QuoteContext'

export function Logo({ className = '' }) {
  return (
    <span className={`inline-flex items-baseline gap-1.5 ${className}`}>
      <span className="text-xl font-extrabold italic tracking-tight">BMS</span>
      <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-accent">Véhicule</span>
    </span>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const { openQuote } = useQuote()

  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) return
    const obs = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting), {
      rootMargin: '-96px 0px 0px 0px',
    })
    obs.observe(hero)
    return () => obs.disconnect()
  }, [])

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav
        className={`flex w-full max-w-4xl items-center justify-between rounded-full border py-2 pl-6 pr-2 text-ink transition-all duration-500 ease-magnetic ${
          scrolled
            ? 'border-ink/10 bg-bg/60 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl'
            : 'border-transparent bg-transparent'
        }`}
      >
        <a href="#hero" className="link-lift" aria-label="BMS Véhicule — accueil">
          <Logo />
        </a>

        <ul className="hidden items-center gap-8 text-sm font-medium md:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="link-lift inline-block opacity-75 hover:text-accent hover:opacity-100">
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <MagneticButton onClick={() => openQuote()} variant="accent" className="!px-5 !py-2.5 text-sm">
          Réserver
          <ArrowUpRight size={16} strokeWidth={2.5} />
        </MagneticButton>
      </nav>
    </header>
  )
}
