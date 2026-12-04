import { Link } from 'react-router-dom'
import PlantArt from './PlantArt'
import { useStore } from '../context/CartContext'
import { useSiteData } from '../context/SiteDataContext'
import { money } from '../data/products'

export const FREE_SHIP = 999

export function useTotals() {
  const { items } = useStore()
  const { getProduct, siteConfig } = useSiteData()
  const freeShipAt = Number(siteConfig?.freeShippingAbove ?? FREE_SHIP)
  const shipFee = Number(siteConfig?.shippingFee ?? 79)
  const lines = items.map((i) => ({ ...i, p: getProduct(i.id) })).filter((l) => l.p)
  const subtotal = lines.reduce((s, l) => s + l.p.price * l.qty, 0)
  const shipping = subtotal === 0 || subtotal >= freeShipAt ? 0 : shipFee
  return { lines, subtotal, shipping, total: subtotal + shipping, freeShipAt }
}

export default function CartDrawer() {
  const { cartOpen, setCartOpen, setQty, remove } = useStore()
  const { lines, subtotal, total, freeShipAt } = useTotals()
  const left = Math.max(0, freeShipAt - subtotal)

  return (
    <>
      <div className={'overlay' + (cartOpen ? ' show' : '')} onClick={() => setCartOpen(false)} />
      <aside className={'drawer' + (cartOpen ? ' open' : '')} aria-hidden={!cartOpen}>
        <div className="drawer-head">
          <h3>Your cart</h3>
          <button className="icon-btn" onClick={() => setCartOpen(false)} aria-label="Close">✕</button>
        </div>
        {lines.length === 0 ? (
          <div className="drawer-empty">
            <p>🪴 Your cart is empty</p>
            <Link to="/shop" className="btn" onClick={() => setCartOpen(false)}>Start shopping</Link>
          </div>
        ) : (
          <>
            <div className="ship-bar">
              <p>{left > 0 ? <>Add <b>{money(left)}</b> more for free shipping</> : <>🎉 You've unlocked free shipping!</>}</p>
              <div><span style={{ width: Math.min(100, (subtotal / Math.max(1, freeShipAt)) * 100) + '%' }} /></div>
            </div>
            <ul className="lines">
              {lines.map(({ p, qty }) => (
                <li key={p.id}>
                  <div className="thumb">
                    {p.image ? (
                      <img src={p.image} alt={p.name} className="cart-photo" />
                    ) : (
                      <PlantArt kind={p.kind} pot={p.pot} bg={p.bg} />
                    )}
                  </div>
                  <div className="line-info">
                    <Link to={`/product/${p.id}`} onClick={() => setCartOpen(false)}>{p.name}</Link>
                    <span>{money(p.price)}</span>
                    <div className="qty">
                      <button onClick={() => setQty(p.id, qty - 1)}>−</button>
                      <b>{qty}</b>
                      <button onClick={() => setQty(p.id, qty + 1)}>+</button>
                      <button className="link" onClick={() => remove(p.id)}>Remove</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <div className="row"><span>Subtotal</span><b>{money(total)}</b></div>
              <small>Shipping calculated at checkout</small>
              <Link to="/checkout" className="btn block" onClick={() => setCartOpen(false)}>Checkout</Link>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
