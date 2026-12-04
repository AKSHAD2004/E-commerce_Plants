import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAnalytics, isSupported } from 'firebase/analytics'
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBKEc6oUBrL7Bw2VCp_PtAezK1bsdgZwSw',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'plants-d0f2e.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'plants-d0f2e',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'plants-d0f2e.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '482990245824',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:482990245824:web:4cf00b5e8a8d77dfeb2a25',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-TSL5MSDS2N',
}

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.includes('your_api_key') &&
    !firebaseConfig.projectId.includes('your_project_id')
)

let app = null
let db = null
let storage = null
let analytics = null

if (isFirebaseConfigured) {
  try {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig)
    db = getFirestore(app)
    storage = getStorage(app)
    if (typeof window !== 'undefined') {
      isSupported().then((ok) => {
        if (ok) analytics = getAnalytics(app)
      }).catch(() => {})
    }
  } catch (err) {
    console.warn('[Firebase] Initialization warning:', err.message)
  }
}

export function sanitizeForFirestore(data) {
  if (data === undefined || data === null) return null
  if (Array.isArray(data)) return data.map(sanitizeForFirestore)
  if (typeof data === 'object' && !(data instanceof Date)) {
    const out = {}
    for (const [k, v] of Object.entries(data)) {
      if (v !== undefined && typeof v !== 'function') {
        out[k] = sanitizeForFirestore(v)
      }
    }
    return out
  }
  return data
}

export async function saveDocToFirestore(collectionName, docId, data) {
  if (!isFirebaseConfigured || !db) return false
  try {
    const ref = doc(db, collectionName, String(docId))
    const payload = sanitizeForFirestore({
      ...data,
      updatedAt: new Date().toISOString(),
    })
    await setDoc(ref, { ...payload, serverUpdatedAt: serverTimestamp() }, { merge: true })
    return true
  } catch (err) {
    console.warn(`[Firestore] Failed to save ${collectionName}/${docId}:`, err.message)
    return false
  }
}

export async function deleteDocFromFirestore(collectionName, docId) {
  if (!isFirebaseConfigured || !db) return false
  try {
    await deleteDoc(doc(db, collectionName, String(docId)))
    return true
  } catch (err) {
    console.warn(`[Firestore] Failed to delete ${collectionName}/${docId}:`, err.message)
    return false
  }
}

export async function getSingleDocFromFirestore(collectionName, docId) {
  if (!isFirebaseConfigured || !db) return null
  try {
    const snap = await getDoc(doc(db, collectionName, String(docId)))
    return snap.exists() ? snap.data() : null
  } catch (err) {
    console.warn(`[Firestore] Failed to read ${collectionName}/${docId}:`, err.message)
    return null
  }
}

export async function fetchCollectionFromFirestore(collectionName) {
  if (!isFirebaseConfigured || !db) return { ok: false, items: null, error: 'not-configured' }
  try {
    const snap = await getDocs(collection(db, collectionName))
    return { ok: true, items: snap.docs.map((d) => ({ ...d.data(), _docId: d.id })), error: null }
  } catch (err) {
    console.warn(`[Firestore] Failed to fetch ${collectionName}:`, err.message)
    return { ok: false, items: null, error: err.code || err.message }
  }
}

export function subscribeCollectionFromFirestore(collectionName, onData) {
  if (!isFirebaseConfigured || !db) return () => {}
  return onSnapshot(
    collection(db, collectionName),
    (snap) => {
      const items = snap.docs.map((d) => ({ ...d.data(), _docId: d.id }))
      onData(items)
    },
    (err) => {
      console.warn(`[Firestore] Snapshot listener error (${collectionName}):`, err.message)
    }
  )
}

export function subscribeDocFromFirestore(collectionName, docId, onData) {
  if (!isFirebaseConfigured || !db) return () => {}
  return onSnapshot(
    doc(db, collectionName, String(docId)),
    (snap) => {
      if (snap.exists()) onData(snap.data())
    },
    (err) => {
      console.warn(`[Firestore] Doc listener error (${collectionName}/${docId}):`, err.message)
    }
  )
}

export async function syncAllToFirestore({ products, categories, siteConfig, reviews, orders }) {
  if (!isFirebaseConfigured || !db) {
    return { ok: false, message: 'Firebase API keys are not configured in .env yet.' }
  }
  try {
    const batch = writeBatch(db)
    products.forEach((p) => {
      batch.set(doc(db, 'products', String(p.id)), sanitizeForFirestore(p), { merge: true })
    })
    categories.forEach((c) => {
      batch.set(doc(db, 'categories', String(c.slug)), sanitizeForFirestore(c), { merge: true })
    })
    reviews.forEach((r) => {
      batch.set(doc(db, 'reviews', String(r.id)), sanitizeForFirestore(r), { merge: true })
    })
    orders.forEach((o) => {
      batch.set(doc(db, 'orders', String(o.id)), sanitizeForFirestore(o), { merge: true })
    })
    batch.set(doc(db, 'siteConfig', 'main'), sanitizeForFirestore(siteConfig), { merge: true })
    await batch.commit()
    return { ok: true, message: 'All storefront data synced to Cloud Firestore!' }
  } catch (err) {
    return { ok: false, message: err.message }
  }
}

export { app, db, storage, analytics }
