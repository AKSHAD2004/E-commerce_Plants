import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

const load = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? d
  } catch {
    return d
  }
}

export function StoreProvider({ children }) {
  const [items, setItems] = useState(() => load('sahara_cart', [])) // [{id, qty}]
  const [wishlist, setWishlist] = useState(() => load('sahara_wish', []))
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    try { localStorage.setItem('sahara_cart', JSON.stringify(items)) } catch {}
  }, [items])
  useEffect(() => {
    try { localStorage.setItem('sahara_wish', JSON.stringify(wishlist)) } catch {}
  }, [wishlist])
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2200)
    return () => clearTimeout(t)
  }, [toast])

  const value = useMemo(() => {
    const add = (product, qty = 1, open = true) => {
      setItems((prev) => {
        const found = prev.find((i) => i.id === product.id)
        if (found) return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qty } : i))
        return [...prev, { id: product.id, qty }]
      })
      setToast(`${product.name} added to cart`)
      if (open) setCartOpen(true)
    }
    const setQty = (id, qty) =>
      setItems((prev) => (qty <= 0 ? prev.filter((i) => i.id !== id) : prev.map((i) => (i.id === id ? { ...i, qty } : i))))
    const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id))
    const clear = () => setItems([])
    const toggleWish = (id) =>
      setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    return {
      items, add, setQty, remove, clear,
      count: items.reduce((s, i) => s + i.qty, 0),
      wishlist, toggleWish,
      cartOpen, setCartOpen,
      toast, setToast,
    }
  }, [items, wishlist, cartOpen, toast])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
