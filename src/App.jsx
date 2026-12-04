import { useEffect, useState } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './context/CartContext'
import { SiteDataProvider } from './context/SiteDataContext'
import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import LeafCursor from './components/LeafCursor'
import Preloader from './components/Preloader'
import Home from './pages/Home'
import Shop from './pages/Shop'
import Product from './pages/Product'
import Checkout from './pages/Checkout'
import About from './pages/About'
import Admin from './pages/Admin'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function Toast() {
  const { toast } = useStore()
  return <div className={'toast' + (toast ? ' show' : '')}>{toast}</div>
}

function AppShell() {
  const { pathname } = useLocation()
  const isAdmin = pathname.startsWith('/admin')
  const isHome = pathname === '/'

  useEffect(() => {
    document.body.classList.toggle('is-home', isHome)
    return () => document.body.classList.remove('is-home')
  }, [isHome])

  return (
    <>
      <ScrollTop />
      {!isAdmin && <Header />}
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/about" element={<About />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <CartDrawer />}
      {isHome && <LeafCursor />}
      <Toast />
    </>
  )
}

export default function App() {
  const [showLoader, setShowLoader] = useState(true)

  return (
    <SiteDataProvider>
      <StoreProvider>
        <HashRouter>
          {showLoader && <Preloader onDone={() => setShowLoader(false)} />}
          <AppShell />
        </HashRouter>
      </StoreProvider>
    </SiteDataProvider>
  )
}
