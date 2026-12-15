import { ArrowUpRight, Phone, MessageCircle } from 'lucide-react'
import MagneticButton from './MagneticButton'
import { Logo } from './Navbar'
import { BRAND, NAV_LINKS, WHATSAPP_NUMBER } from '../data'
import { useQuote } from '../quote/QuoteContext'

const YEAR = new Date().getFullYear()

const COLUMNS = [
  { title: 'Navigation', links: NAV_LINKS },
  {
    title: 'Usages',
    links: [
      { label: 'Transfert aéroport', href: '#service' },
      { label: 'Mariages & cérémonies', href: '#tarifs' },
      { label: 'Missions d’entreprise', href: '#tarifs' },
      { label: 'Sorties en famille', href: '#service' },
    ],
  },
  {
    title: 'Légal',
    links: [
      { label: 'Mentions légales', href: '#contact' },
      { label: 'Conditions de location', href: '#contact' },
      { label: 'Confidentialité', href: '#contact' },
    ],
  },
]

export default function Footer() {
  const { openQuote } = useQuote()
  return (
    <footer id="contact" className="relative z-10 rounded-t-[4rem] border-t border-ink/10 bg-abyss px-6 pb-10 pt-20 md:px-16 md:pt-28">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo className="[&>span:first-child]:text-3xl" />
            <p className="mt-4 max-w-xs text-2xl font-bold italic leading-snug text-ink/80">{BRAND.slogan}</p>
            <div className="mt-6 space-y-2 text-sm">
              <a href={BRAND.phoneHref} className="link-lift flex items-center gap-2 text-ink/80 hover:text-accent">
                <Phone size={15} className="text-accent" /> {BRAND.phone}
              </a>
              {WHATSAPP_NUMBER && (
                <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className="link-lift flex items-center gap-2 text-ink/80 hover:text-accent">
                  <MessageCircle size={15} className="text-accent" /> WhatsApp
                </a>
              )}
            </div>
            <MagneticButton onClick={() => openQuote()} variant="accent" className="mt-8">
              {BRAND.cta}
              <ArrowUpRight size={16} strokeWidth={2.5} />
            </MagneticButton>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/40">{col.title}</p>
              <ul className="mt-5 space-y-3 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.href} className="link-lift inline-block text-ink/75 hover:text-accent">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-20 flex flex-col gap-6 border-t border-ink/10 pt-8 md:flex-row md:items-center md:justify-between">
          <div className="inline-flex items-center gap-3 self-start rounded-full border border-ink/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-ink/70">
            <span className="pulse-dot h-2 w-2 rounded-full bg-accent text-accent" />
            Système Opérationnel
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink/40">
            © {YEAR} {BRAND.name} — Location avec chauffeur
          </p>
        </div>
      </div>
    </footer>
  )
}
