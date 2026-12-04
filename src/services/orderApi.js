export const ORDER_API_URL = import.meta.env.VITE_ORDER_API_URL || 'https://appnk.site/api/v1'
const ORDER_API_KEY = import.meta.env.VITE_ORDER_API_KEY || ''

/**
 * Sends a newly placed customer order to the configured Order API (https://appnk.site/api/v1).
 * Uses a 5-second timeout and fails gracefully so Checkout never hangs.
 */
export async function submitOrderToApi(order) {
  if (!ORDER_API_URL) {
    return { ok: false, skipped: true, message: 'Order API URL is not configured.' }
  }

  const endpoint = `${ORDER_API_URL.replace(/\/+$/, '')}/orders`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 5000)

  const headers = {
    'Content-Type': 'application/json',
  }
  if (ORDER_API_KEY) {
    headers['Authorization'] = `Bearer ${ORDER_API_KEY}`
    headers['x-api-key'] = ORDER_API_KEY
  }

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        orderId: order.id,
        customer: {
          name: order.name,
          email: order.email,
          phone: order.phone,
          address: order.address,
        },
        items: order.items,
        subtotal: order.subtotal,
        shipping: order.shipping,
        total: order.total,
        paymentMethod: order.paymentMethod,
        status: order.status || 'Placed',
        createdAt: order.createdAt || new Date().toISOString(),
      }),
      signal: controller.signal,
    })

    clearTimeout(timer)
    let data = null
    try {
      data = await res.json()
    } catch {}

    if (!res.ok) {
      console.warn(`[OrderAPI] ${endpoint} responded with ${res.status}`)
      return { ok: false, status: res.status, data }
    }

    return { ok: true, status: res.status, data }
  } catch (err) {
    clearTimeout(timer)
    console.warn('[OrderAPI] Order sync notice:', err.message)
    return { ok: false, error: err.message }
  }
}
