import { VEHICLES } from '../data'

export const MAX_DAYS = 30

export function estimate({ vehicle, days }) {
  const v = VEHICLES.find((x) => x.id === vehicle) ?? VEHICLES[0]
  const d = Math.min(MAX_DAYS, Math.max(1, Number(days) || 1))
  return { perDay: v.pricePerDay, days: d, total: v.pricePerDay * d }
}

export const usd = (n) => `${new Intl.NumberFormat('fr-FR').format(n).replace(/[  ]/g, ' ')} $`
