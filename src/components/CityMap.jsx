import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { CITY_CENTER } from '../lib/geo'
import { COLORS } from '../data'

const pin = (letter, variant) =>
  L.divIcon({
    className: '',
    html: `<div class="lx-pin lx-pin--${variant}"><span>${letter}</span></div>`,
    iconSize: [34, 42],
    iconAnchor: [17, 40],
  })

const NO_ROUTES = []

/**
 * Carte OpenStreetMap de la ville desservie (thème sombre).
 * - pickup / dropoff : { lat, lng } | null
 * - route : [[lat, lng], ...] tracé principal
 * - routes : [{ coords, muted }] tracés secondaires (liste des réservations)
 * - onPick(latlng) : clic sur la carte ; onDrag(which, latlng) : déplacement d'un repère
 */
export default function CityMap({ pickup, dropoff, route, routes = NO_ROUTES, onPick, onDrag, className = '', scrollZoom = true }) {
  const el = useRef(null)
  const map = useRef(null)
  const layers = useRef({})
  const handlers = useRef({ onPick, onDrag })
  useEffect(() => {
    handlers.current = { onPick, onDrag }
  })

  // Initialisation unique
  useEffect(() => {
    const m = L.map(el.current, {
      center: CITY_CENTER,
      zoom: 12,
      zoomControl: false,
      scrollWheelZoom: scrollZoom,
      attributionControl: true,
    })
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(m)
    L.control.zoom({ position: 'topright' }).addTo(m)
    m.on('click', (e) => handlers.current.onPick?.({ lat: e.latlng.lat, lng: e.latlng.lng }))
    layers.current.group = L.layerGroup().addTo(m)
    map.current = m

    const ro = new ResizeObserver(() => m.invalidateSize())
    ro.observe(el.current)
    return () => {
      ro.disconnect()
      m.remove()
      map.current = null
    }
  }, [scrollZoom])

  // Mise à jour des repères et tracés
  useEffect(() => {
    const m = map.current
    const group = layers.current.group
    if (!m || !group) return
    group.clearLayers()
    const bounds = []

    routes.forEach((r) => {
      if (!r.coords?.length) return
      L.polyline(r.coords, {
        color: r.muted ? COLORS.ink : COLORS.accent,
        weight: r.muted ? 2 : 3,
        opacity: r.muted ? 0.45 : 0.9,
        dashArray: r.muted ? '4 6' : null,
      }).addTo(group)
      L.circleMarker(r.coords[0], { radius: 4, color: COLORS.ink, fillColor: COLORS.ink, fillOpacity: 1, weight: 0 }).addTo(group)
      if (r.coords.length > 1) {
        L.circleMarker(r.coords[r.coords.length - 1], { radius: 5, color: COLORS.accent, fillColor: COLORS.accent, fillOpacity: 1, weight: 0 }).addTo(group)
      }
      bounds.push(...r.coords)
    })

    if (route?.length) {
      L.polyline(route, { color: COLORS.abyss, weight: 8, opacity: 0.5 }).addTo(group)
      L.polyline(route, { color: COLORS.accent, weight: 4, opacity: 0.95 }).addTo(group)
    }

    const addPin = (p, letter, variant, which) => {
      if (!p) return
      const mk = L.marker([p.lat, p.lng], { icon: pin(letter, variant), draggable: !!handlers.current.onDrag }).addTo(group)
      mk.on('dragend', (e) => {
        const ll = e.target.getLatLng()
        handlers.current.onDrag?.(which, { lat: ll.lat, lng: ll.lng })
      })
      bounds.push([p.lat, p.lng])
    }
    addPin(pickup, 'A', 'pickup', 'pickup')
    addPin(dropoff, 'B', 'dropoff', 'dropoff')
    if (route?.length) bounds.push(...route)

    if (bounds.length > 1) m.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 })
    else if (bounds.length === 1) m.setView(bounds[0], Math.max(m.getZoom(), 14))
  }, [pickup, dropoff, route, routes])

  return <div ref={el} className={`lx-map ${className}`} />
}
