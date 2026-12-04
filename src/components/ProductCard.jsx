import { useState } from 'react'
import { Link } from 'react-router-dom'
import PlantArt from './PlantArt'
import { useStore } from '../context/CartContext'
import { discount, money } from '../data/products'

export const Stars = ({ value }) => (
  <span className="stars" aria-label={`${value} out of 5`}>
    <span style={{ width: `${(value / 5) * 100}%` }}>★★★★★</span>
    <span className="stars-bg">★★★★★</span>
  </span>
)

export default function ProductCard({ p }) {
  const { add, wishlist, toggleWish } = useStore()
  const [imgErr, setImgErr] = useState(false)
  const liked = wishlist.includes(p.id)

  return (
    <article className="card">
      <div className="card-media">
        <Link to={`/product/${p.id}`} aria-label={p.name}>
          {p.image && !imgErr ? (
            <img
              src={p.image}
              alt={p.name}
              className="card-photo"
              loading="lazy"
              onError={() => setImgErr(true)}
            />
          ) : (
            <PlantArt kind={p.kind} pot={p.pot} bg={p.bg} />
          )}
        </Link>
        {p.tag && <span className="badge">{p.tag}</span>}
        <button className={'wish' + (liked ? ' on' : '')} onClick={() => toggleWish(p.id)} aria-label="Toggle wishlist">
          {liked ? '♥' : '♡'}
        </button>
        <button className="quick" onClick={() => add(p)}>Add to cart</button>
      </div>
      <div className="card-body">
        <Link to={`/product/${p.id}`} className="card-title">{p.name}</Link>
        <div className="card-rate">
          <Stars value={p.rating} /> <small>({p.reviews})</small>
        </div>
        <div className="price">
          <strong>{money(p.price)}</strong>
          <s>{money(p.mrp)}</s>
          <em>{discount(p)}% off</em>
        </div>
      </div>
    </article>
  )
}
