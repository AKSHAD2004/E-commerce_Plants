export const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_TStMSRZCVUy6Aw'

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && window.Razorpay) {
      resolve(true)
      return
    }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export async function openRazorpayCheckout({
  amount,
  orderId,
  customer,
  storeName = 'Green Heaven Botanicals',
  onSuccess,
  onFailure,
  onDismiss,
}) {
  const loaded = await loadRazorpayScript()
  if (!loaded || typeof window === 'undefined' || !window.Razorpay) {
    onFailure?.(new Error('Could not load Razorpay Checkout SDK. Please check your internet connection.'))
    return
  }

  const amountPaise = Math.max(100, Math.round(Number(amount) * 100))

  const options = {
    key: RAZORPAY_KEY_ID,
    amount: amountPaise,
    currency: 'INR',
    name: storeName,
    description: `Green Heaven Botanicals Order #${orderId}`,
    image: '/logo.png',
    prefill: {
      name: customer?.name || '',
      email: customer?.email || '',
      contact: (customer?.phone || '').replace(/\D/g, '').slice(-10),
    },
    notes: {
      order_id: orderId,
      address: customer?.address || '',
    },
    theme: {
      color: '#2f6b3a',
    },
    handler: (response) => {
      onSuccess?.(response)
    },
    modal: {
      ondismiss: () => {
        onDismiss?.()
      },
    },
  }

  const rzp = new window.Razorpay(options)
  rzp.on('payment.failed', (resp) => {
    const errMsg = resp?.error?.description || 'Payment failed. Please try again.'
    onFailure?.(new Error(errMsg))
  })
  rzp.open()
}
