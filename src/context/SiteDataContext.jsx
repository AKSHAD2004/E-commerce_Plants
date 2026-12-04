import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { categories as defaultCategories, products as defaultProducts } from '../data/products'
import {
  isFirebaseConfigured,
  saveDocToFirestore,
  deleteDocFromFirestore,
  fetchCollectionFromFirestore,
  subscribeCollectionFromFirestore,
  subscribeDocFromFirestore,
  syncAllToFirestore,
} from '../services/firebase'

const SiteDataCtx = createContext(null)
export const useSiteData = () => useContext(SiteDataCtx)

export const defaultSiteConfig = {
  brandName: 'Sahara',
  brandTagline: 'Social Foundation · Plants',
  fullName: 'Sahara Social Foundation',
  announceLeft: '🌱 Free shipping above ₹999',
  announceRight: 'Every plant you buy helps green a village with Sahara Social Foundation',
  freeShippingAbove: 999,
  shippingFee: 79,
  hero: {
    eyebrow: 'Plants with a purpose',
    titlePrefix: 'Bring nature home.',
    titleHighlight: 'Grow good',
    titleSuffix: 'everywhere.',
    description:
      'Healthy, nursery-fresh plants and handcrafted planters, delivered with care. Every order helps Sahara Social Foundation plant trees and empower rural women nurseries.',
    primaryCta: 'Shop plants',
    secondaryCta: 'Our mission',
    bannerImage: '/images/hero/hero-banner.jpg',
    thumb1Image: '/images/products/p2-monstera.jpg',
    thumb1Label: 'Monstera',
    thumb2Image: '/images/products/p5-snake-plant.jpg',
    thumb2Label: 'Air-Purifier',
    stats: [
      { value: '25,000+', label: 'Plants delivered' },
      { value: '12,000', label: 'Trees planted' },
      { value: '4.8★', label: 'Customer rating' },
    ],
  },
  perks: [
    { icon: '🚚', title: 'Safe delivery', subtitle: 'Packed to arrive healthy' },
    { icon: '🔄', title: '7-day replacement', subtitle: 'No-fuss plant guarantee' },
    { icon: '🌿', title: 'Nursery fresh', subtitle: 'Grown by local growers' },
    { icon: '💚', title: 'Gives back', subtitle: 'Profits fund green projects' },
  ],
  mission: {
    eyebrow: 'Sahara Social Foundation',
    heading: 'Every plant plants a future.',
    description:
      'Working in the Sangli–Kolhapur region, our plant store supports tree plantations, school gardens and women-run nurseries, so every green corner you create at home creates livelihoods and shade somewhere else.',
    ctaText: 'Read our story',
    impact: [
      { value: '12,000+', label: 'Trees planted' },
      { value: '40', label: 'Villages reached' },
      { value: '150', label: 'Women employed' },
      { value: '35', label: 'School gardens' },
    ],
  },
  about: {
    eyebrow: 'Our foundation',
    heading: 'Growing communities, one plant at a time.',
    description:
      'Sahara Social Foundation is based in the Sangli–Kolhapur region of Maharashtra. Our plant store turns your love for greenery into real impact on the ground.',
    image: '/images/about/nursery.jpg',
    badgeText: 'Community Nursery Initiative',
    sectionHeading: 'Where your money goes',
    bullets: [
      { title: 'Tree plantation drives', text: 'across villages and highways' },
      { title: 'Women-led nurseries', text: 'that give rural families a steady income' },
      { title: 'School gardens', text: 'that teach children to grow their own food' },
      { title: 'Clean-up & awareness', text: 'programmes for sustainable living' },
    ],
    ctaText: 'Shop with purpose',
  },
  footer: {
    description:
      'Growing greener, healthier communities across Maharashtra, one plant at a time. Supporting tree plantation, women-led nurseries and school gardens.',
    copyright: 'Sahara Social Foundation. Grown with care in Maharashtra.',
  },
}

export const defaultReviews = [
  { id: 1, n: 'Priya S.', t: 'My monstera arrived fresh and perfectly packed. Love that my purchase also supports a good cause!', city: 'Pune', rating: 5 },
  { id: 2, n: 'Rahul K.', t: 'Beautiful planters and healthy plants. The care card made it easy for a beginner like me.', city: 'Kolhapur', rating: 5 },
  { id: 3, n: 'Anita D.', t: 'Gifted the herb kit to my mother. She cannot stop talking about her fresh tulsi and mint.', city: 'Sangli', rating: 5 },
]

const STORAGE_KEYS = {
  products: 'sahara_admin_products_v1',
  categories: 'sahara_admin_categories_v1',
  config: 'sahara_admin_config_v1',
  reviews: 'sahara_admin_reviews_v1',
  orders: 'sahara_admin_orders_v1',
}

const loadJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

const mergeConfig = (saved) => ({
  ...defaultSiteConfig,
  ...saved,
  hero: { ...defaultSiteConfig.hero, ...(saved?.hero || {}) },
  mission: { ...defaultSiteConfig.mission, ...(saved?.mission || {}) },
  about: { ...defaultSiteConfig.about, ...(saved?.about || {}) },
  footer: { ...defaultSiteConfig.footer, ...(saved?.footer || {}) },
})

export function SiteDataProvider({ children }) {
  const [products, setProducts] = useState(() => loadJSON(STORAGE_KEYS.products, defaultProducts))
  const [categories, setCategories] = useState(() => loadJSON(STORAGE_KEYS.categories, defaultCategories))
  const [siteConfig, setSiteConfigState] = useState(() => {
    const saved = loadJSON(STORAGE_KEYS.config, null)
    return saved ? mergeConfig(saved) : defaultSiteConfig
  })
  const [reviews, setReviews] = useState(() => loadJSON(STORAGE_KEYS.reviews, defaultReviews))
  const [orders, setOrders] = useState(() => loadJSON(STORAGE_KEYS.orders, []))
  const [firestoreError, setFirestoreError] = useState('')

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products)) } catch {}
  }, [products])

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(categories)) } catch {}
  }, [categories])

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(siteConfig)) } catch {}
  }, [siteConfig])

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(reviews)) } catch {}
  }, [reviews])

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders)) } catch {}
  }, [orders])

  // Auto-seed Firestore if empty + real-time Cloud Firestore subscriptions
  useEffect(() => {
    if (!isFirebaseConfigured) return undefined

    let cancelled = false
    ;(async () => {
      const check = await fetchCollectionFromFirestore('products')
      if (cancelled) return
      if (!check.ok) {
        setFirestoreError(check.error || 'Firestore connection error')
        return
      }
      setFirestoreError('')
      if (check.items && check.items.length === 0) {
        const res = await syncAllToFirestore({ products, categories, siteConfig, reviews, orders })
        if (!res.ok && !cancelled) setFirestoreError(res.message)
      }
    })()

    const unsubProds = subscribeCollectionFromFirestore('products', (items) => {
      if (items && items.length > 0) {
        setFirestoreError('')
        setProducts([...items].sort((a, b) => Number(a.id) - Number(b.id)))
      }
    })
    const unsubCats = subscribeCollectionFromFirestore('categories', (items) => {
      if (items && items.length > 0) setCategories(items)
    })
    const unsubRevs = subscribeCollectionFromFirestore('reviews', (items) => {
      if (items && items.length > 0) setReviews(items)
    })
    const unsubOrders = subscribeCollectionFromFirestore('orders', (items) => {
      if (items && items.length > 0) {
        setOrders([...items].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)))
      }
    })
    const unsubConfig = subscribeDocFromFirestore('siteConfig', 'main', (docData) => {
      if (docData) setSiteConfigState(mergeConfig(docData))
    })

    return () => {
      cancelled = true
      unsubProds()
      unsubCats()
      unsubRevs()
      unsubOrders()
      unsubConfig()
    }
  }, [])

  const value = useMemo(() => {
    const getProduct = (id) => products.find((p) => Number(p.id) === Number(id))

    const setSiteConfig = (updater) => {
      setSiteConfigState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater
        saveDocToFirestore('siteConfig', 'main', next)
        return next
      })
    }

    const addProduct = (prod) => {
      const catObj = categories.find((c) => c.slug === prod.category) || categories[0]
      const nextId = products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1
      const newProd = {
        id: nextId,
        kind: catObj?.kind || 'leafy',
        bg: catObj?.bg || '#e3efdc',
        pot: catObj?.pot || '#c9784f',
        rating: 4.5,
        reviews: 1,
        light: 'Bright indirect',
        care: 'Easy',
        active: true,
        ...prod,
        price: Number(prod.price) || 0,
        mrp: Number(prod.mrp) || Number(prod.price) || 0,
      }
      setProducts((prev) => [newProd, ...prev])
      saveDocToFirestore('products', newProd.id, newProd)
      return newProd
    }

    const updateProduct = (id, updates) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (Number(p.id) !== Number(id)) return p
          const nextCat = updates.category ? categories.find((c) => c.slug === updates.category) : null
          const updated = {
            ...p,
            ...updates,
            price: updates.price !== undefined ? Number(updates.price) : p.price,
            mrp: updates.mrp !== undefined ? Number(updates.mrp) : p.mrp,
            rating: updates.rating !== undefined ? Number(updates.rating) : p.rating,
            reviews: updates.reviews !== undefined ? Number(updates.reviews) : p.reviews,
            kind: nextCat ? nextCat.kind : p.kind,
            bg: nextCat ? nextCat.bg : p.bg,
          }
          saveDocToFirestore('products', updated.id, updated)
          return updated
        })
      )
    }

    const deleteProduct = (id) => {
      setProducts((prev) => prev.filter((p) => Number(p.id) !== Number(id)))
      deleteDocFromFirestore('products', id)
    }

    const addCategory = (cat) => {
      const slug = (cat.slug || cat.name || '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
      const newCat = {
        kind: 'leafy',
        bg: '#e3efdc',
        pot: '#c9784f',
        image: '/images/categories/cat-indoor.jpg',
        ...cat,
        slug: slug || `cat-${Date.now()}`,
      }
      setCategories((prev) => [...prev, newCat])
      saveDocToFirestore('categories', newCat.slug, newCat)
      return newCat
    }

    const updateCategory = (slug, updates) => {
      setCategories((prev) =>
        prev.map((c) => {
          if (c.slug !== slug) return c
          const updated = { ...c, ...updates }
          saveDocToFirestore('categories', updated.slug, updated)
          return updated
        })
      )
    }

    const deleteCategory = (slug) => {
      setCategories((prev) => prev.filter((c) => c.slug !== slug))
      deleteDocFromFirestore('categories', slug)
    }

    const addOrder = (orderData) => {
      const newOrder = {
        ...orderData,
        status: orderData.status || 'Placed',
        createdAt: new Date().toISOString(),
      }
      setOrders((prev) => [newOrder, ...prev])
      saveDocToFirestore('orders', newOrder.id, newOrder)
      return newOrder
    }

    const updateOrderStatus = (orderId, status) => {
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o
          const updated = { ...o, status }
          saveDocToFirestore('orders', updated.id, updated)
          return updated
        })
      )
    }

    const addReview = (rev) => {
      const newRev = { id: Date.now(), rating: 5, ...rev }
      setReviews((prev) => [newRev, ...prev])
      saveDocToFirestore('reviews', newRev.id, newRev)
    }

    const updateReview = (id, updates) => {
      setReviews((prev) =>
        prev.map((r) => {
          if (r.id !== id) return r
          const updated = { ...r, ...updates }
          saveDocToFirestore('reviews', updated.id, updated)
          return updated
        })
      )
    }

    const deleteReview = (id) => {
      setReviews((prev) => prev.filter((r) => r.id !== id))
      deleteDocFromFirestore('reviews', id)
    }

    const syncToCloud = async () => {
      const res = await syncAllToFirestore({ products, categories, siteConfig, reviews, orders })
      if (res.ok) setFirestoreError('')
      else setFirestoreError(res.message)
      return res
    }

    const resetAllToDefaults = () => {
      setProducts(defaultProducts)
      setCategories(defaultCategories)
      setSiteConfigState(defaultSiteConfig)
      setReviews(defaultReviews)
      Object.values(STORAGE_KEYS).forEach((k) => {
        if (k !== STORAGE_KEYS.orders) localStorage.removeItem(k)
      })
      if (isFirebaseConfigured) {
        syncAllToFirestore({
          products: defaultProducts,
          categories: defaultCategories,
          siteConfig: defaultSiteConfig,
          reviews: defaultReviews,
          orders,
        })
      }
    }

    return {
      products,
      categories,
      siteConfig,
      reviews,
      orders,
      firebaseConnected: isFirebaseConfigured && !firestoreError,
      firestoreError,
      syncToCloud,
      setSiteConfig,
      getProduct,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      addOrder,
      updateOrderStatus,
      addReview,
      updateReview,
      deleteReview,
      resetAllToDefaults,
    }
  }, [products, categories, siteConfig, reviews, orders])

  return <SiteDataCtx.Provider value={value}>{children}</SiteDataCtx.Provider>
}
