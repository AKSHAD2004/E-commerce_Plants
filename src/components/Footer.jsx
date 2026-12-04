import { useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from './Reveal'
import { useSiteData } from '../context/SiteDataContext'

export default function Footer() {
  const [done, setDone] = useState(false)
  const { categories, siteConfig } = useSiteData()
  return (
    <footer className="footer">
      <Reveal variant="up" className="container footer-grid">
        <div>
          <h4 className="footer-brand">{siteConfig.fullName}</h4>
          <p>{siteConfig.footer.description}</p>
        </div>
        <div>
          <h5>Shop</h5>
          {categories.map((c) => <Link key={c.slug} to={`/shop?cat=${c.slug}`}>{c.name}</Link>)}
        </div>
        <div>
          <h5>Help</h5>
          <Link to="/about">Our Foundation</Link>
          <Link to="/admin">Admin Panel</Link>
          <a href="#care">Plant care guide</a>
          <a href="#shipping">Shipping &amp; returns</a>
          <a href="#contact">Contact us</a>
        </div>
        <div>
          <h5>Stay in the loop</h5>
          {done ? (
            <p className="ok">Thank you! 🌿 You're on the list.</p>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setDone(true) }} className="news">
              <input type="email" required placeholder="Your email" aria-label="Email" />
              <button className="btn btn-light">Join</button>
            </form>
          )}
          <p className="muted" id="contact">hello@saharasocialfoundation.org<br />Sangli · Kolhapur, Maharashtra</p>
        </div>
      </Reveal>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Sahara Social Foundation. All rights reserved.</span>
        <span>Made with 💚 for a greener India</span>
      </div>
    </footer>
  )
}
