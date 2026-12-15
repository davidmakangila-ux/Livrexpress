import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'bms:reservations'
const QuoteContext = createContext(null)

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function QuoteProvider({ children }) {
  const [quotes, setQuotes] = useState(load)
  const [dialog, setDialog] = useState({ open: false, plan: null, view: 'form' })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quotes))
    } catch {
      /* stockage plein ou désactivé : on garde la liste en mémoire */
    }
  }, [quotes])

  const openQuote = useCallback((plan = null, view = 'form') => setDialog({ open: true, plan, view }), [])
  const closeQuote = useCallback(() => setDialog((d) => ({ ...d, open: false })), [])

  const addQuote = useCallback((q) => {
    const ref = `BMS-${Date.now().toString(36).slice(-5).toUpperCase()}`
    const quote = { ...q, ref, createdAt: new Date().toISOString(), status: 'En attente' }
    setQuotes((prev) => [quote, ...prev].slice(0, 30))
    return quote
  }, [])

  const removeQuote = useCallback((ref) => setQuotes((prev) => prev.filter((q) => q.ref !== ref)), [])

  const value = useMemo(
    () => ({ quotes, dialog, openQuote, closeQuote, addQuote, removeQuote }),
    [quotes, dialog, openQuote, closeQuote, addQuote, removeQuote],
  )

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useQuote() {
  const ctx = useContext(QuoteContext)
  if (!ctx) throw new Error('useQuote doit être utilisé dans <QuoteProvider>')
  return ctx
}
