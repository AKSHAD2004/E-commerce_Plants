import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PlantArt from '../components/PlantArt'
import ProductCard, { Stars } from '../components/ProductCard'
import { useStore } from '../context/CartContext'
import { useSiteData } from '../context/SiteDataContext'
import { discount, money } from '../data/products'

export default function Product() {
  const { id } = useParams()
  const nav = useNavigate()
  const { getProduct, categories, products } = useSiteData()
  const p = getProduct(id)
  const { add, wishlist, toggleWish } = useStore()
  const [qty, setQty] = useState(1)
  const [pin, setPin] = useState('')
  const [pinMsg, setPinMsg] = useState('')
  const [imgErr, setImgErr] = useState(false)

  if (!p) return <div className="container section"><p>Product not found. <Link to="/shop">Back to shop</Link></p></div>
  const cat = categories.find((c) => c.slug === p.category) || categories[0]
  const related = products.filter((x) => x.active !== false && x.category === p.category && x.id !== p.id).slice(0, 4)

  const buyNow = () => {
    add(p, qty, false)
    nav('/checkout')
  }

  return (
    <div className="container pdp">
      <div className="crumbs"><Link to="/">Home</Link> / <Link to={`/shop?cat=${cat.slug}`}>{cat.name}</Link> / {p.name}</div>
      <div className="pdp-grid">
        <div className="pdp-media">
          {p.image && !imgErr ? (
            <img
              src={p.image}
              alt={p.name}
              className="pdp-photo"
              onError={() => setImgErr(true)}
            />
          ) : (
            <PlantArt kind={p.kind} pot={p.pot} bg={p.bg} />
          )}
          {p.tag && <span className="badge">{p.tag}</span>}
        </div>
        <div className="pdp-info">
          <h1>{p.name}</h1>
          <div className="card-rate"><Stars value={p.rating} /> <small>{p.rating} · {p.reviews} reviews</small></div>
          <div className="price lg"><strong>{money(p.price)}</strong><s>{money(p.mrp)}</s><em>{discount(p)}% off</em></div>
          <small className="muted">Inclusive of all taxes</small>
          <p className="desc">{p.desc}</p>
          <ul className="facts">
            <li><span>Light</span><b>{p.light}</b></li>
            <li><span>Care level</span><b>{p.care}</b></li>
            <li><span>Pot</span><b>Included</b></li>
          </ul>
          <div className="buy-row">
            <div className="qty lg">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button><b>{qty}</b><button onClick={() => setQty(qty + 1)}>+</button>
            </div>
            <button className="btn btn-ghost grow" onClick={() => add(p, qty)}>Add to cart</button>
            <button className="btn grow" onClick={buyNow}>Buy Now</button>
            <button className={'btn btn-ghost sq' + (wishlist.includes(p.id) ? ' on' : '')} onClick={() => toggleWish(p.id)} aria-label="Wishlist">{wishlist.includes(p.id) ? '♥' : '♡'}</button>
          </div>
          <form
            className="pin"
            onSubmit={(e) => {
              e.preventDefault()
              setPinMsg(/^\d{6}$/.test(pin) ? '✓ Delivery available. Estimated 3–6 days.' : 'Please enter a valid 6-digit pincode.')
            }}
          >
            <input value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Check delivery pincode" maxLength={6} inputMode="numeric" />
            <button className="btn btn-ghost">Check</button>
          </form>
          {pinMsg && <p className="pin-msg">{pinMsg}</p>}
          <div className="note">💚 A portion of this purchase funds tree plantation by Green Heaven Botanicals.</div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>You may also like</h2></div>
          <div className="grid">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}
      <div className="pdp-mobile-bar" aria-label="Quick purchase actions">
        <button className="pdp-mob-cart" onClick={() => add(p, qty)}>Add to cart</button>
        <button className="pdp-mob-buy" onClick={buyNow}>
          <span>Buy now</span>
          <small>at {money(p.price * qty)}</small>
        </button>
      </div>
    </div>
  )
}
