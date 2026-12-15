import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { X, Search, Loader2, MapPin, Check, ArrowRight, MessageCircle, Navigation, Minus, Plus, Fuel } from 'lucide-react'
import CityMap from './CityMap'
import QuoteList from './QuoteList'
import { useQuote } from '../quote/QuoteContext'
import { searchAddress, reverseGeocode, getRoute } from '../lib/geo'
import { estimate, usd, MAX_DAYS } from '../lib/pricing'
import { VEHICLES, WHATSAPP_NUMBER, BRAND } from '../data'

const today = () => new Date().toISOString().slice(0, 10)
// Numéros de RDC : +243 / 0 suivi de 9 chiffres (8x ou 9x)
const PHONE_RE = /^(\+243|00243|0)?[89]\d{8}$/

const inputCls =
  'w-full rounded-2xl border border-ink/15 bg-raised px-4 py-3 text-sm text-ink placeholder:text-ink/35 outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25'
const labelCls = 'mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-ink/55'

/* Champ adresse : recherche sur Entrée / bouton, liste de résultats */
function AddressField({ id, letter, label, text, onText, onSelect, active, onActivate, error, optional }) {
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('idle')
  const ac = useRef(null)

  const run = async () => {
    const q = text.trim()
    if (q.length < 3) return
    ac.current?.abort()
    ac.current = new AbortController()
    setStatus('loading')
    try {
      const r = await searchAddress(q, ac.current.signal)
      setResults(r)
      setStatus(r.length ? 'idle' : 'empty')
    } catch (e) {
      if (e.name !== 'AbortError') setStatus('error')
    }
  }

  return (
    <div className="relative">
      <label htmlFor={id} className={labelCls}>
        {label} {optional && <span className="normal-case tracking-normal text-ink/35">(facultatif)</span>}
      </label>
      <div
        className={`flex items-center gap-2 rounded-2xl border bg-raised pl-2 pr-1.5 transition ${
          error ? 'border-red-400' : active ? 'border-accent ring-2 ring-accent/25' : 'border-ink/15'
        }`}
      >
        <button
          type="button"
          onClick={onActivate}
          title="Placer ce point sur la carte"
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-mono text-xs font-bold text-abyss ${letter === 'A' ? 'bg-ink' : 'bg-accent'}`}
        >
          {letter}
        </button>
        <input
          id={id}
          value={text}
          onChange={(e) => {
            onText(e.target.value)
            setResults([])
            setStatus('idle')
          }}
          onFocus={onActivate}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              run()
            }
          }}
          placeholder="Commune, avenue, repère… puis Entrée"
          className="min-w-0 flex-1 bg-transparent py-3 text-sm text-ink placeholder:text-ink/35 outline-none"
          autoComplete="off"
        />
        <button
          type="button"
          onClick={run}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/5 transition hover:bg-accent hover:text-abyss"
          aria-label="Rechercher l’adresse"
        >
          {status === 'loading' ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      {status === 'empty' && <p className="mt-1 text-xs text-ink/60">Aucun résultat — essayez une commune ou cliquez sur la carte.</p>}
      {status === 'error' && <p className="mt-1 text-xs text-red-400">Recherche indisponible — cliquez directement sur la carte.</p>}
      {results.length > 0 && (
        <ul className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-ink/10 bg-raised shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)]">
          {results.map((r) => (
            <li key={`${r.lat},${r.lng}`}>
              <button
                type="button"
                onClick={() => {
                  onSelect(r)
                  setResults([])
                }}
                className="flex w-full items-start gap-2 px-4 py-3 text-left text-sm hover:bg-ink/5"
              >
                <MapPin size={14} className="mt-0.5 shrink-0 text-accent" />
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function Stepper({ id, value, onChange, min, max, suffix }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-ink/15 bg-raised p-1.5">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} className="grid h-9 w-9 place-items-center rounded-xl hover:bg-ink/10" aria-label="Moins">
        <Minus size={16} />
      </button>
      <output id={id} className="text-sm font-semibold">
        {value} {suffix(value)}
      </output>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} className="grid h-9 w-9 place-items-center rounded-xl hover:bg-ink/10" aria-label="Plus">
        <Plus size={16} />
      </button>
    </div>
  )
}

function QuoteDialog() {
  const { dialog, closeQuote, addQuote, quotes, removeQuote } = useQuote()
  const [view, setView] = useState(dialog.view)
  const overlay = useRef(null)
  const panel = useRef(null)
  const firstField = useRef(null)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [pickup, setPickup] = useState(null)
  const [dropoff, setDropoff] = useState(null)
  const [pickupText, setPickupText] = useState('')
  const [dropoffText, setDropoffText] = useState('')
  const [placing, setPlacing] = useState('pickup')
  const [vehicle, setVehicle] = useState(VEHICLES[0].id)
  const [date, setDate] = useState(today)
  const [time, setTime] = useState('08:00')
  const [days, setDays] = useState(1)
  const [passengers, setPassengers] = useState(4)
  const [note, setNote] = useState('')
  const [route, setRoute] = useState(null)
  const [routing, setRouting] = useState(false)
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null)

  const v = VEHICLES.find((x) => x.id === vehicle) ?? VEHICLES[0]

  // Ouverture : verrou du scroll, Échap, animation
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => e.key === 'Escape' && closeQuote()
    window.addEventListener('keydown', onKey)
    const ctx = gsap.context(() => {
      gsap.from(overlay.current, { opacity: 0, duration: 0.3, ease: 'power2.out' })
      gsap.from(panel.current, { y: 60, opacity: 0, duration: 0.6, ease: 'power3.out' })
    })
    if (dialog.view === 'form') setTimeout(() => firstField.current?.focus(), 350)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      ctx.revert()
    }
  }, [closeQuote, dialog.view])

  // Itinéraire dès que les deux points sont connus
  const pKey = pickup && `${pickup.lat},${pickup.lng}`
  const dKey = dropoff && `${dropoff.lat},${dropoff.lng}`
  useEffect(() => {
    if (!pickup || !dropoff) return
    const ac = new AbortController()
    setRouting(true)
    getRoute(pickup, dropoff, ac.signal)
      .then((r) => {
        setRoute(r)
        setRouting(false)
      })
      .catch(() => {})
    return () => ac.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pKey, dKey])

  const shownRoute = pickup && dropoff ? route : null
  const price = useMemo(() => estimate({ vehicle, days }), [vehicle, days])

  const setPoint = (which, p, label) => {
    const setP = which === 'pickup' ? setPickup : setDropoff
    const setT = which === 'pickup' ? setPickupText : setDropoffText
    setP({ lat: p.lat, lng: p.lng })
    setErrors((e) => ({ ...e, [which]: undefined }))
    if (label) {
      setT(label)
    } else {
      setT('Localisation…')
      reverseGeocode(p.lat, p.lng)
        .then(setT)
        .catch(() => setT(`${p.lat.toFixed(5)}, ${p.lng.toFixed(5)}`))
    }
  }

  const onMapPick = (p) => {
    setPoint(placing, p)
    if (placing === 'pickup') setPlacing('dropoff')
  }

  const locateMe = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPoint('pickup', { lat: pos.coords.latitude, lng: pos.coords.longitude })
        setPlacing('dropoff')
      },
      () => setErrors((e) => ({ ...e, pickup: 'Position indisponible — saisissez l’adresse.' })),
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (name.trim().length < 2) err.name = 'Indiquez votre nom.'
    if (!PHONE_RE.test(phone.replace(/[\s.-]/g, ''))) err.phone = 'Numéro attendu : +243 9XX XXX XXX ou 09XX XXX XXX.'
    if (!pickup) err.pickup = 'Choisissez le point de prise en charge.'
    setErrors(err)
    if (Object.keys(err).length) return
    const q = addQuote({
      label: dialog.plan,
      name: name.trim(),
      phone: phone.trim(),
      from: pickupText,
      to: dropoff ? dropoffText : '',
      pickup,
      dropoff,
      coords: shownRoute?.coords ?? [[pickup.lat, pickup.lng]],
      km: shownRoute?.km ?? null,
      vehicle,
      days: price.days,
      passengers,
      date,
      time,
      note: note.trim(),
      total: price.total,
    })
    setDone(q)
    setView('done')
  }

  const reset = () => {
    setPickup(null)
    setDropoff(null)
    setRoute(null)
    setPickupText('')
    setDropoffText('')
    setPlacing('pickup')
    setNote('')
    setDone(null)
    setErrors({})
    setView('form')
  }

  const whatsappUrl =
    done && WHATSAPP_NUMBER
      ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          `Bonjour ${BRAND.name}, je souhaite confirmer la réservation ${done.ref} :\n` +
            `• Véhicule : ${v.name} avec chauffeur\n` +
            `• Prise en charge : ${done.from}${done.to ? `\n• Destination : ${done.to}` : ''}\n` +
            `• Le ${done.date} à ${done.time}, ${done.days} jour(s), ${done.passengers} passager(s)\n` +
            `• Total : ${usd(done.total)} (carburant non inclus)\n` +
            (done.note ? `• Note : ${done.note}\n` : '') +
            `Nom : ${done.name} — Tél : ${done.phone}`,
        )}`
      : null

  return (
    <div
      ref={overlay}
      className="fixed inset-0 z-[200] flex items-end justify-center bg-abyss/75 backdrop-blur-sm md:items-center md:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && closeQuote()}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quote-title"
        className="flex h-[94dvh] w-full max-w-6xl flex-col overflow-hidden rounded-t-[2.5rem] border border-ink/10 bg-surface text-ink shadow-2xl md:h-[90dvh] md:rounded-[2.5rem]"
      >
        {/* En-tête */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4 md:px-8">
          <div className="flex items-center gap-3">
            <h2 id="quote-title" className="text-xl font-bold tracking-tight md:text-2xl">
              Réserver <span className="italic text-accent">avec chauffeur</span>
            </h2>
            {dialog.plan && (
              <span className="rounded-full bg-accent/15 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-accent">{dialog.plan}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full bg-abyss p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setView(done ? 'done' : 'form')}
                className={`rounded-full px-3 py-1.5 transition ${view !== 'list' ? 'bg-accent text-abyss' : 'text-ink/60'}`}
              >
                Nouvelle demande
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                className={`rounded-full px-3 py-1.5 transition ${view === 'list' ? 'bg-accent text-abyss' : 'text-ink/60'}`}
              >
                Mes demandes ({quotes.length})
              </button>
            </div>
            <button
              type="button"
              onClick={closeQuote}
              aria-label="Fermer"
              className="grid h-10 w-10 place-items-center rounded-full bg-ink/5 transition hover:rotate-90 hover:bg-ink hover:text-abyss"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Formulaire + carte */}
        {view === 'form' && (
          <form onSubmit={submit} className="grid min-h-0 flex-1 grid-rows-[auto_auto] overflow-y-auto md:grid-cols-[1fr_1.1fr] md:grid-rows-1 md:overflow-hidden" noValidate>
            <div className="order-2 space-y-5 p-5 md:order-1 md:overflow-y-auto md:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="q-name" className={labelCls}>Nom complet</label>
                  <input ref={firstField} id="q-name" value={name} onChange={(e) => setName(e.target.value)} className={`${inputCls} ${errors.name ? '!border-red-400' : ''}`} placeholder="Votre nom" autoComplete="name" />
                  {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
                </div>
                <div>
                  <label htmlFor="q-phone" className={labelCls}>Téléphone</label>
                  <input id="q-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className={`${inputCls} ${errors.phone ? '!border-red-400' : ''}`} placeholder="+243 9XX XXX XXX" inputMode="tel" autoComplete="tel" />
                  {errors.phone && <p className="mt-1 text-xs text-red-400">{errors.phone}</p>}
                </div>
              </div>

              <AddressField
                id="q-pickup"
                letter="A"
                label="Point de prise en charge"
                text={pickupText}
                onText={setPickupText}
                onSelect={(r) => {
                  setPoint('pickup', r, r.label)
                  setPlacing('dropoff')
                }}
                active={placing === 'pickup'}
                onActivate={() => setPlacing('pickup')}
                error={errors.pickup}
              />
              <button type="button" onClick={locateMe} className="link-lift -mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-ink/60 hover:text-accent">
                <Navigation size={12} /> Utiliser ma position
              </button>
              <AddressField
                id="q-dropoff"
                letter="B"
                label="Destination"
                optional
                text={dropoffText}
                onText={setDropoffText}
                onSelect={(r) => setPoint('dropoff', r, r.label)}
                active={placing === 'dropoff'}
                onActivate={() => setPlacing('dropoff')}
              />

              <div>
                <span className={labelCls}>Véhicule</span>
                <div className="grid gap-2">
                  {VEHICLES.map((x) => {
                    const on = x.id === vehicle
                    return (
                      <button
                        key={x.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => {
                          setVehicle(x.id)
                          setPassengers((p) => Math.min(p, x.seats))
                        }}
                        className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                          on ? 'border-accent bg-accent/10' : 'border-ink/15 hover:border-ink/40'
                        }`}
                      >
                        <span>
                          <span className="block text-sm font-semibold">{x.name}</span>
                          <span className="block text-[11px] text-ink/55">{x.perks.join(' · ')}</span>
                        </span>
                        <span className="font-mono text-sm font-bold text-accent">{usd(x.pricePerDay)}/j</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="q-date" className={labelCls}>Date de début</label>
                  <input id="q-date" type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label htmlFor="q-time" className={labelCls}>Heure de prise en charge</label>
                  <input id="q-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label htmlFor="q-days" className={labelCls}>Durée</label>
                  <Stepper id="q-days" value={days} onChange={setDays} min={1} max={MAX_DAYS} suffix={(n) => (n > 1 ? 'jours' : 'jour')} />
                </div>
                <div>
                  <label htmlFor="q-pax" className={labelCls}>Passagers</label>
                  <Stepper id="q-pax" value={passengers} onChange={setPassengers} min={1} max={v.seats} suffix={(n) => (n > 1 ? 'personnes' : 'personne')} />
                </div>
              </div>

              <div>
                <label htmlFor="q-note" className={labelCls}>Précisions (facultatif)</label>
                <textarea id="q-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} className={`${inputCls} resize-none`} placeholder="Vol à l’arrivée, mariage, plusieurs arrêts…" />
              </div>

              <button type="submit" className="group btn-magnetic lime-gradient w-full text-abyss">
                <span className="btn-slide bg-ink" aria-hidden="true" />
                <span className="btn-label">
                  Envoyer la demande · {usd(price.total)}
                  <ArrowRight size={16} strokeWidth={2.5} />
                </span>
              </button>
              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-ink/50">
                <Fuel size={12} /> Carburant non inclus · confirmation par un conseiller BMS
              </p>
            </div>

            {/* Carte connectée */}
            <div className="relative order-1 h-[42dvh] min-h-[280px] bg-abyss md:order-2 md:h-auto">
              <CityMap
                pickup={pickup}
                dropoff={dropoff}
                route={shownRoute?.coords}
                onPick={onMapPick}
                onDrag={(which, p) => setPoint(which, p)}
                className="absolute inset-0"
              />
              <div className="pointer-events-none absolute left-3 right-16 top-3 z-[500]">
                <span className="pointer-events-auto inline-block rounded-full bg-abyss/90 px-3 py-1.5 text-xs font-semibold shadow backdrop-blur">
                  Cliquez sur la carte pour placer{' '}
                  <span className="text-accent">{placing === 'pickup' ? 'A · prise en charge' : 'B · destination'}</span>
                </span>
              </div>
              <div className="absolute inset-x-3 bottom-3 z-[500] rounded-[1.5rem] border border-ink/10 bg-abyss/95 p-4 shadow-xl backdrop-blur md:inset-x-5 md:bottom-5 md:p-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="font-mono text-[11px] leading-relaxed text-ink/60">
                    <p>
                      {v.name} · {usd(price.perDay)} × {price.days} jour{price.days > 1 ? 's' : ''}
                    </p>
                    <p className="flex items-center gap-1.5">
                      {routing ? (
                        <>
                          <Loader2 size={11} className="animate-spin" /> Calcul de l’itinéraire…
                        </>
                      ) : shownRoute ? (
                        `Trajet A → B : ${shownRoute.km.toFixed(1)} km · ~${Math.max(5, Math.round(shownRoute.minutes))} min${shownRoute.source === 'estimate' ? ' (estimé)' : ''}`
                      ) : (
                        'Placez A (et B si besoin) sur la carte'
                      )}
                    </p>
                  </div>
                  <p className="text-2xl font-extrabold italic tracking-tight text-accent md:text-3xl">{usd(price.total)}</p>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Confirmation */}
        {view === 'done' && done && (
          <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto p-8 text-center">
            <span className="lime-gradient grid h-16 w-16 place-items-center rounded-full text-abyss">
              <Check size={30} strokeWidth={3} />
            </span>
            <p className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-ink/50">Référence {done.ref}</p>
            <h3 className="mt-2 max-w-lg text-4xl font-extrabold italic leading-tight md:text-5xl">Demande envoyée.</h3>
            <p className="mt-4 max-w-md text-sm text-ink/60">
              {v.name} avec chauffeur, le {done.date} à {done.time}, {done.days} jour{done.days > 1 ? 's' : ''}. Prise en charge : {done.from}. Un conseiller vous rappelle au {done.phone}.
            </p>
            <p className="mt-6 text-4xl font-extrabold italic tracking-tight text-accent">{usd(done.total)}</p>
            <p className="mt-1 text-xs text-ink/50">Carburant non inclus</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              {whatsappUrl && (
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="group btn-magnetic lime-gradient text-abyss">
                  <span className="btn-slide bg-ink" aria-hidden="true" />
                  <span className="btn-label">
                    <MessageCircle size={16} /> Confirmer sur WhatsApp
                  </span>
                </a>
              )}
              <button type="button" onClick={() => setView('list')} className="group btn-magnetic border border-ink/20">
                <span className="btn-slide bg-ink" aria-hidden="true" />
                <span className="btn-label group-hover:text-abyss">Voir mes demandes</span>
              </button>
              <button type="button" onClick={reset} className="group btn-magnetic border border-ink/20">
                <span className="btn-slide bg-ink" aria-hidden="true" />
                <span className="btn-label group-hover:text-abyss">Nouvelle demande</span>
              </button>
            </div>
          </div>
        )}

        {/* Liste */}
        {view === 'list' && (
          <div className="flex-1 overflow-y-auto p-5 md:p-8">
            <div className="mx-auto max-w-2xl">
              <QuoteList quotes={quotes} onRemove={removeQuote} empty="Vous n’avez encore fait aucune demande. Utilisez l’onglet « Nouvelle demande »." />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function QuoteModal() {
  const { dialog } = useQuote()
  return dialog.open ? <QuoteDialog /> : null
}
