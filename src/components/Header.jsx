import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useStore } from '../context/CartContext'
import { useSiteData } from '../context/SiteDataContext'

export default function Header() {
  const { count, setCartOpen, wishlist } = useStore()
  const { categories, siteConfig } = useSiteData()
  const [q, setQ] = useState('')
  const [menu, setMenu] = useState(false)
  const nav = useNavigate()

  const search = (e) => {
    e.preventDefault()
    nav(`/shop?q=${encodeURIComponent(q.trim())}`)
    setMenu(false)
  }

  return (
    <>
      <header className="header">
        <div className="container header-row">
          <button className="icon-btn menu-btn" onClick={() => setMenu(!menu)} aria-label="Menu">☰</button>
          <Link to="/" className="logo" onClick={() => setMenu(false)}>
            <span className="logo-mark">
              <img src="/logo.png" alt={siteConfig.fullName} className="header-logo-img" onError={(e) => { e.target.src = '/sahara-logo.jpg' }} />
            </span>
            <span className="logo-text">{siteConfig.brandName}<small>{siteConfig.brandTagline}</small></span>
          </Link>
          <form className="search" onSubmit={search}>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search plants, pots, herbs…" aria-label="Search" />
            <button aria-label="Search">⌕</button>
          </form>
          <div className="header-actions">
            <Link to="/admin" className="admin-pill-btn" title="Open Admin Panel">⚙ Admin</Link>
            <Link to="/shop?wish=1" className="icon-btn" aria-label="Wishlist">♡{wishlist.length > 0 && <b className="dot">{wishlist.length}</b>}</Link>
            <button className="icon-btn" onClick={() => setCartOpen(true)} aria-label="Cart">
              🛒{count > 0 && <b className="dot">{count}</b>}
            </button>
          </div>
        </div>
        <nav className={'nav' + (menu ? ' open' : '')}>
          <div className="container nav-row">
            <NavLink to="/" end onClick={() => setMenu(false)}>Home</NavLink>
            <NavLink to="/shop" end onClick={() => setMenu(false)}>All Plants</NavLink>
            {categories.map((c) => (
              <NavLink key={c.slug} to={`/shop?cat=${c.slug}`} onClick={() => setMenu(false)} className={() => ''}>{c.name}</NavLink>
            ))}
            <NavLink to="/about" onClick={() => setMenu(false)}>Our Foundation</NavLink>
          </div>
        </nav>
      </header>
    </>
  )
}
