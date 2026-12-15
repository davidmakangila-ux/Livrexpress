// Géocodage (OpenStreetMap / Nominatim) et itinéraires (OSRM) pour la ville de CITY.
// Nominatim interdit l'autocomplétion : on ne cherche que sur action explicite (Entrée ou bouton).
import { CITY } from '../data'

export const CITY_CENTER = CITY.center
const NOMINATIM = 'https://nominatim.openstreetmap.org'
const OSRM = 'https://router.project-osrm.org'

export function shortLabel(displayName = '') {
  const parts = displayName
    .split(',')
    .map((s) => s.trim().replace(/^(Commune|Arrondissement|Département|Quartier) (de |d’|d')/i, ''))
    .filter((s) => s && !/^\d{4,5}$/.test(s) && !/^(Région|Province|Ville-Province)/i.test(s) && !CITY.hidden.includes(s))
  return [...new Set(parts)].slice(0, 2).join(', ')
}

export async function searchAddress(query, signal) {
  const params = new URLSearchParams({
    format: 'jsonv2',
    limit: '5',
    countrycodes: CITY.country,
    'accept-language': 'fr',
    viewbox: CITY.viewbox,
    bounded: '1',
    q: query,
  })
  const res = await fetch(`${NOMINATIM}/search?${params}`, { signal })
  if (!res.ok) throw new Error('Recherche d’adresse indisponible')
  const data = await res.json()
  return data.map((r) => ({ label: shortLabel(r.display_name) || r.display_name, lat: +r.lat, lng: +r.lon }))
}

export async function reverseGeocode(lat, lng, signal) {
  const params = new URLSearchParams({ format: 'jsonv2', lat, lon: lng, zoom: '17', 'accept-language': 'fr' })
  const res = await fetch(`${NOMINATIM}/reverse?${params}`, { signal })
  if (!res.ok) throw new Error('reverse')
  const data = await res.json()
  return shortLabel(data.display_name) || `${lat.toFixed(5)}, ${lng.toFixed(5)}`
}

export function haversineKm(a, b) {
  const R = 6371
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// Itinéraire routier ; en cas d'échec, estimation à vol d'oiseau × 1,3.
export async function getRoute(a, b, signal) {
  try {
    const url = `${OSRM}/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`
    const res = await fetch(url, { signal })
    if (!res.ok) throw new Error('osrm')
    const data = await res.json()
    const r = data.routes?.[0]
    if (!r) throw new Error('no route')
    const coords = r.geometry.coordinates.map(([lng, lat]) => [lat, lng])
    return { km: r.distance / 1000, minutes: r.duration / 60, coords: thin(coords, 200), source: 'route' }
  } catch (err) {
    if (err.name === 'AbortError') throw err
    const km = haversineKm(a, b) * 1.3
    return { km, minutes: km * 3, coords: [[a.lat, a.lng], [b.lat, b.lng]], source: 'estimate' }
  }
}

function thin(coords, max) {
  if (coords.length <= max) return coords
  const step = coords.length / max
  const out = []
  for (let i = 0; i < coords.length; i += step) out.push(coords[Math.floor(i)])
  out.push(coords[coords.length - 1])
  return out
}
