import { useState } from 'react'
import { Link } from 'react-router-dom'
import PlantArt from '../components/PlantArt'
import { useTotals } from '../components/CartDrawer'
import { useStore } from '../context/CartContext'
import { useSiteData } from '../context/SiteDataContext'
import { submitOrderToApi } from '../services/orderApi'
import { openRazorpayCheckout } from '../services/razorpay'
import { money } from '../data/products'

export default function Checkout() {
  const { lines, subtotal, shipping, total } = useTotals()
  const { clear } = useStore()
  const { addOrder, siteConfig } = useSiteData()
  const [order, setOrder] = useState(null)
  const [pay, setPay] = useState('upi')
  const [paying, setPaying] = useState(false)
  const [payErr, setPayErr] = useState('')

  if (order)
    return (
      <div className="container section done">
        <div className="done-card">
          <div className="tick">✓</div>
          <h1>Thank you, {order.name}!</h1>
          <p>Your order <b>#{order.id}</b> has been placed. We’ll email a confirmation to {order.email}.</p>
          {order.paymentId && (
            <p className="muted">
              Razorpay Payment ID: <b>{order.paymentId}</b>
            </p>
          )}
          <Link to="/shop" className="btn">Continue shopping</Link>
        </div>
      </div>
    )

  if (lines.length === 0)
    return <div className="container section done"><div className="done-card"><p>Your cart is empty.</p><Link to="/shop" className="btn">Shop plants</Link></div></div>

  const finalizeOrder = (baseOrder, paymentInfo = null) => {
    const finalOrder = {
      ...baseOrder,
      paymentId: paymentInfo?.razorpay_payment_id || '',
      paymentStatus: paymentInfo ? 'Paid' : 'Pending (COD)',
      status: paymentInfo ? 'Confirmed' : 'Placed',
    }
    addOrder(finalOrder)
    submitOrderToApi(finalOrder).catch(() => {})
    setOrder(finalOrder)
    clear()
    setPaying(false)
  }

  const submit = async (e) => {
    e.preventDefault()
    setPayErr('')
    const f = new FormData(e.currentTarget)
    const orderId = 'SSF' + Math.floor(100000 + Math.random() * 900000)
    const baseOrder = {
      id: orderId,
      name: f.get('name'),
      email: f.get('email'),
      phone: f.get('phone'),
      address: `${f.get('addr')}, ${f.get('city')} - ${f.get('pin')}, ${f.get('state')}`,
      paymentMethod: pay.toUpperCase(),
      items: lines.map(({ p, qty }) => ({ id: p.id, name: p.name, price: p.price, qty })),
      subtotal,
      shipping,
      total,
      createdAt: new Date().toISOString(),
    }

    if (pay === 'cod') {
      finalizeOrder(baseOrder, null)
      return
    }

    setPaying(true)
    await openRazorpayCheckout({
      amount: total,
      orderId,
      customer: {
        name: baseOrder.name,
        email: baseOrder.email,
        phone: baseOrder.phone,
        address: baseOrder.address,
      },
      storeName: siteConfig?.fullName || 'Sahara Social Foundation',
      onSuccess: (response) => {
        finalizeOrder(baseOrder, response)
      },
      onFailure: (err) => {
        setPaying(false)
        setPayErr(err?.message || 'Payment failed. Please try again.')
      },
      onDismiss: () => {
        setPaying(false)
      },
    })
  }

  return (
    <div className="container checkout">
      <h1>Checkout</h1>
      <form className="co-grid" onSubmit={submit}>
        <div className="co-form">
          <h3>Contact</h3>
          <input name="name" required placeholder="Full name" />
          <div className="two"><input name="email" type="email" required placeholder="Email" /><input name="phone" required placeholder="Phone" inputMode="tel" /></div>
          <h3>Delivery address</h3>
          <input name="addr" required placeholder="Address" />
          <div className="two"><input name="city" required placeholder="City" /><input name="pin" required placeholder="Pincode" maxLength={6} /></div>
          <input name="state" required placeholder="State" defaultValue="Maharashtra" />
          <h3>Payment</h3>
          {[['upi', 'UPI / QR (Razorpay)'], ['card', 'Credit / Debit card (Razorpay)'], ['cod', 'Cash on delivery']].map(([v, l]) => (
            <label key={v} className={'radio' + (pay === v ? ' on' : '')}>
              <input type="radio" name="pay" checked={pay === v} onChange={() => setPay(v)} /> {l}
            </label>
          ))}
          {payErr && <div className="fk-err" style={{ marginTop: 10 }}>{payErr}</div>}
        </div>
        <aside className="summary">
          <h3>Order summary</h3>
          <ul>
            {lines.map(({ p, qty }) => (
              <li key={p.id}>
                <div className="thumb">
                  {p.image ? (
                    <img src={p.image} alt={p.name} className="cart-photo" />
                  ) : (
                    <PlantArt kind={p.kind} pot={p.pot} bg={p.bg} />
                  )}
                  <i>{qty}</i>
                </div>
                <span>{p.name}</span>
                <b>{money(p.price * qty)}</b>
              </li>
            ))}
          </ul>
          <div className="row"><span>Subtotal</span><b>{money(subtotal)}</b></div>
          <div className="row"><span>Shipping</span><b>{shipping ? money(shipping) : 'Free'}</b></div>
          <div className="row total"><span>Total</span><b>{money(total)}</b></div>
          <button className="btn block" disabled={paying}>
            {paying ? 'Opening Razorpay…' : pay === 'cod' ? 'Place order' : `Pay ${money(total)} with Razorpay`}
          </button>
        </aside>
      </form>
    </div>
  )
}
