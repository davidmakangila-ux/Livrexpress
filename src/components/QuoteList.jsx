import { Trash2, ArrowRight, Clock } from 'lucide-react'
import { usd } from '../lib/pricing'
import { VEHICLES } from '../data'

const dateFr = (iso) =>
  new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))

const shortDate = (ymd) => (ymd ? new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short' }).format(new Date(ymd)) : '')

export default function QuoteList({ quotes, onRemove, empty }) {
  if (!quotes.length) {
    return <p className="rounded-[1.5rem] border border-dashed border-ink/15 p-6 text-sm text-ink/60">{empty ?? 'Aucune réservation pour le moment.'}</p>
  }
  return (
    <ul className="space-y-3">
      {quotes.map((q) => (
        <li key={q.ref} className="rounded-[1.5rem] border border-ink/10 bg-raised p-4 md:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50">
                <span>{q.ref}</span>
                {q.label && <span className="text-accent">· {q.label}</span>}
                {q.createdAt && <span>· {dateFr(q.createdAt)}</span>}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                <span className="truncate">{q.from}</span>
                {q.to && (
                  <>
                    <ArrowRight size={14} className="shrink-0 text-accent" />
                    <span className="truncate">{q.to}</span>
                  </>
                )}
              </p>
              <p className="mt-1 text-xs text-ink/60">
                {q.days} jour{q.days > 1 ? 's' : ''} · {VEHICLES.find((v) => v.id === q.vehicle)?.name ?? 'Véhicule'}
                {q.passengers ? ` · ${q.passengers} pers.` : ''}
                {q.date ? ` · dès le ${shortDate(q.date)}` : ''}
                {q.time ? ` à ${q.time}` : ''}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-mono text-sm font-bold">{usd(q.total)}</p>
              {q.status && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                  <Clock size={10} /> {q.status}
                </span>
              )}
            </div>
          </div>
          {onRemove && (
            <button
              type="button"
              onClick={() => onRemove(q.ref)}
              className="link-lift mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/50 hover:text-accent"
            >
              <Trash2 size={12} /> Supprimer
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
