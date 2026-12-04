import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSiteData } from '../context/SiteDataContext'
import { discount, money } from '../data/products'

const ORDER_STATUSES = ['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered', 'Cancelled']

function compressImageFile(file, maxW = 800, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (ev) => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width)
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.onerror = reject
      img.src = ev.target.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function Admin() {
  const {
    products,
    categories,
    siteConfig,
    reviews,
    orders,
    firebaseConnected,
    firestoreError,
    syncToCloud,
    setSiteConfig,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    updateOrderStatus,
    addReview,
    deleteReview,
    resetAllToDefaults,
  } = useSiteData()

  const [authed, setAuthed] = useState(() => sessionStorage.getItem('sahara_admin_auth') === '1')
  const [loginEmail, setLoginEmail] = useState('admin@greenheaven.com')
  const [loginPass, setLoginPass] = useState('')
  const [loginErr, setLoginErr] = useState('')

  const [tab, setTab] = useState('dashboard')
  const [cmsSub, setCmsSub] = useState('header')
  const [prodQuery, setProdQuery] = useState('')
  const [prodCat, setProdCat] = useState('')
  const [orderFilter, setOrderFilter] = useState('All')
  const [notice, setNotice] = useState('')

  // Product modal state
  const [prodModal, setProdModal] = useState(null) // null | { mode: 'add'|'edit', data }
  // Category modal state
  const [catModal, setCatModal] = useState(null) // null | { mode: 'add'|'edit', slug?, data }
  // New review form
  const [newRev, setNewRev] = useState({ n: '', city: '', t: '', rating: 5 })

  const showNotice = (msg) => {
    setNotice(msg)
    setTimeout(() => setNotice(''), 2800)
  }

  const handleLogin = (e) => {
    e.preventDefault()
    const email = loginEmail.trim().toLowerCase()
    if ((email === 'admin@greenheaven.com' || email === 'admin@sahara.org') && loginPass === 'admin123') {
      sessionStorage.setItem('sahara_admin_auth', '1')
      setAuthed(true)
      setLoginErr('')
    } else {
      setLoginErr('Invalid credentials. Use admin@greenheaven.com / admin123')
    }
  }

  const handleDemoLogin = () => {
    sessionStorage.setItem('sahara_admin_auth', '1')
    setAuthed(true)
    setLoginErr('')
  }

  const handleLogout = () => {
    sessionStorage.removeItem('sahara_admin_auth')
    setAuthed(false)
  }

  const filteredProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase()
    return products.filter(
      (p) =>
        (!prodCat || p.category === prodCat) &&
        (!q || (p.name + ' ' + p.desc + ' ' + (p.tag || '')).toLowerCase().includes(q))
    )
  }, [products, prodQuery, prodCat])

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'All') return orders
    return orders.filter((o) => o.status === orderFilter)
  }, [orders, orderFilter])

  const totalRevenue = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + (Number(o.total) || 0), 0),
    [orders]
  )

  if (!authed) {
    return (
      <div className="fk-login-wrap">
        <div className="fk-login-card">
          <div className="fk-login-left">
            <span className="fk-badge">Green Heaven Seller Hub</span>
            <h1>Admin Panel</h1>
            <p>Manage products, prices, banners, categories, orders, and storefront content — just like Flipkart Seller Hub.</p>
            <div className="fk-login-demo-box">
              <strong>Demo Credentials</strong>
              <div>Email: <code>admin@greenheaven.com</code></div>
              <div>Password: <code>admin123</code></div>
            </div>
          </div>
          <form className="fk-login-right" onSubmit={handleLogin}>
            <h2>Sign in to Admin</h2>
            {loginErr && <div className="fk-err">{loginErr}</div>}
            <label>
              Admin Email
              <input type="email" value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} required />
            </label>
            <label>
              Password
              <input type="password" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} placeholder="Enter password (admin123)" required />
            </label>
            <button type="submit" className="fk-btn fk-btn-primary block">Login to Dashboard</button>
            <button type="button" className="fk-btn fk-btn-amber block" onClick={handleDemoLogin}>
              ⚡ Instant Demo Admin Login
            </button>
            <Link to="/" className="fk-back-link">← Back to Green Heaven Botanicals</Link>
          </form>
        </div>
      </div>
    )
  }

  const openAddProduct = () => {
    setProdModal({
      mode: 'add',
      data: {
        name: '',
        category: categories[0]?.slug || 'indoor',
        price: 299,
        mrp: 399,
        rating: 4.7,
        reviews: 12,
        light: 'Bright indirect',
        care: 'Easy',
        tag: 'New',
        desc: '',
        image: '/images/products/p1-money-plant.jpg',
        active: true,
      },
    })
  }

  const openEditProduct = (p) => {
    setProdModal({ mode: 'edit', data: { ...p, active: p.active !== false } })
  }

  const saveProductModal = (e) => {
    e.preventDefault()
    const d = prodModal.data
    if (!d.name.trim()) return
    if (prodModal.mode === 'add') {
      addProduct(d)
      showNotice(`Added "${d.name}" to catalog!`)
    } else {
      updateProduct(d.id, d)
      showNotice(`Updated "${d.name}"!`)
    }
    setProdModal(null)
  }

  const saveCategoryModal = (e) => {
    e.preventDefault()
    const d = catModal.data
    if (!d.name.trim()) return
    if (catModal.mode === 'add') {
      addCategory(d)
      showNotice(`Category "${d.name}" added!`)
    } else {
      updateCategory(catModal.slug, d)
      showNotice(`Category "${d.name}" updated!`)
    }
    setCatModal(null)
  }

  const handleImageUpload = async (file, onUrl) => {
    if (!file) return
    try {
      const dataUrl = await compressImageFile(file)
      onUrl(dataUrl)
      showNotice('Image uploaded and ready!')
    } catch {
      showNotice('Could not read image file.')
    }
  }

  const updateHeroField = (field, val) => {
    setSiteConfig((prev) => ({ ...prev, hero: { ...prev.hero, [field]: val } }))
  }

  const updateHeroStat = (idx, field, val) => {
    setSiteConfig((prev) => {
      const stats = prev.hero.stats.map((s, i) => (i === idx ? { ...s, [field]: val } : s))
      return { ...prev, hero: { ...prev.hero, stats } }
    })
  }

  const updatePerk = (idx, field, val) => {
    setSiteConfig((prev) => ({
      ...prev,
      perks: prev.perks.map((pk, i) => (i === idx ? { ...pk, [field]: val } : pk)),
    }))
  }

  const updateMissionField = (field, val) => {
    setSiteConfig((prev) => ({ ...prev, mission: { ...prev.mission, [field]: val } }))
  }

  const updateMissionImpact = (idx, field, val) => {
    setSiteConfig((prev) => ({
      ...prev,
      mission: {
        ...prev.mission,
        impact: prev.mission.impact.map((imp, i) => (i === idx ? { ...imp, [field]: val } : imp)),
      },
    }))
  }

  const updateAboutField = (field, val) => {
    setSiteConfig((prev) => ({ ...prev, about: { ...prev.about, [field]: val } }))
  }

  const updateAboutBullet = (idx, field, val) => {
    setSiteConfig((prev) => ({
      ...prev,
      about: {
        ...prev.about,
        bullets: prev.about.bullets.map((b, i) => (i === idx ? { ...b, [field]: val } : b)),
      },
    }))
  }

  return (
    <div className="fk-shell">
      {/* Left Flipkart-style Seller Hub Sidebar */}
      <aside className="fk-sidebar">
        <div className="fk-side-brand">
          <div className="fk-logo-dot">G</div>
          <div>
            <strong>Green Heaven</strong>
            <small>Botanicals · Admin</small>
          </div>
        </div>

        <nav className="fk-nav">
          <button className={tab === 'dashboard' ? 'on' : ''} onClick={() => setTab('dashboard')}>
            <span>📊</span> Dashboard
          </button>
          <button className={tab === 'products' ? 'on' : ''} onClick={() => setTab('products')}>
            <span>🪴</span> Listings &amp; Products <em>{products.length}</em>
          </button>
          <button className={tab === 'categories' ? 'on' : ''} onClick={() => setTab('categories')}>
            <span>🗂️</span> Categories <em>{categories.length}</em>
          </button>
          <button className={tab === 'orders' ? 'on' : ''} onClick={() => setTab('orders')}>
            <span>📦</span> Orders <em>{orders.length}</em>
          </button>
          <button className={tab === 'cms' ? 'on' : ''} onClick={() => setTab('cms')}>
            <span>🎨</span> Storefront CMS
          </button>
        </nav>

        <div className="fk-side-foot">
          <Link to="/" className="fk-side-link">↗ View Live Store</Link>
          <button
            className="fk-side-link danger"
            onClick={() => {
              if (window.confirm('Reset all products, categories, and website text to original defaults?')) {
                resetAllToDefaults()
                showNotice('All storefront data reset to defaults.')
              }
            }}
          >
            ↺ Reset Defaults
          </button>
          <button className="fk-side-link" onClick={handleLogout}>🚪 Logout</button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="fk-main">
        <header className="fk-topbar">
          <div className="fk-topbar-title">
            {tab === 'dashboard' && 'Seller Overview'}
            {tab === 'products' && 'Catalog & Inventory Management'}
            {tab === 'categories' && 'Category Management'}
            {tab === 'orders' && 'Orders & Fulfillment'}
            {tab === 'cms' && 'Storefront Content & Banner Editor'}
          </div>
          <div className="fk-topbar-right">
            <span className={`fk-toggle ${firebaseConnected ? 'active' : 'inactive'}`} title={firestoreError || (firebaseConnected ? 'Cloud Firestore is active' : 'Add Firebase keys in .env')}>
              {firebaseConnected ? '● Firestore Live' : firestoreError ? '✕ Firestore Blocked (Rules)' : '○ Local Mode'}
            </span>
            <button
              className="fk-btn fk-btn-outline"
              onClick={async () => {
                const res = await syncToCloud()
                showNotice(res.message)
              }}
            >
              ☁ Sync to Firestore
            </button>
            <Link to="/" className="fk-btn fk-btn-outline">↗ Visit Storefront</Link>
            <button className="fk-btn fk-btn-primary" onClick={openAddProduct}>+ Add New Listing</button>
          </div>
        </header>

        {firestoreError && (
          <div className="fk-err" style={{ margin: '14px 26px 0' }}>
            ⚠️ <b>Cloud Firestore Error ({firestoreError}):</b> Open Firebase Console → <b>plants-d0f2e</b> → <b>Firestore Database → Rules</b> and set <code>allow read, write: if true;</code> (or publish <code>firestore.rules</code>), then click <b>☁ Sync to Firestore</b>.
          </div>
        )}

        {notice && <div className="fk-notice">✓ {notice}</div>}

        <div className="fk-content">
          {/* TAB 1: DASHBOARD */}
          {tab === 'dashboard' && (
            <>
              <div className="fk-kpi-grid">
                <div className="fk-kpi">
                  <small>Total Store Revenue</small>
                  <b>{money(totalRevenue)}</b>
                  <span>From {orders.filter((o) => o.status !== 'Cancelled').length} active orders</span>
                </div>
                <div className="fk-kpi">
                  <small>Active Product Listings</small>
                  <b>{products.filter((p) => p.active !== false).length} / {products.length}</b>
                  <span>Across {categories.length} categories</span>
                </div>
                <div className="fk-kpi">
                  <small>Total Orders</small>
                  <b>{orders.length}</b>
                  <span>{orders.filter((o) => o.status === 'Placed').length} awaiting confirmation</span>
                </div>
                <div className="fk-kpi">
                  <small>Customer Reviews</small>
                  <b>{reviews.length}</b>
                  <span>Displayed on homepage</span>
                </div>
              </div>

              <div className="fk-card">
                <div className="fk-card-head">
                  <h3>Quick Storefront Controls</h3>
                </div>
                <div className="fk-quick-grid">
                  <button className="fk-quick-tile" onClick={() => setTab('products')}>
                    <b>🪴 Edit Prices &amp; Products</b>
                    <small>Update prices, discounts, stock status, or upload new plant photos</small>
                  </button>
                  <button className="fk-quick-tile" onClick={() => { setTab('cms'); setCmsSub('hero') }}>
                    <b>🖼️ Change Hero Banner</b>
                    <small>Update homepage headline, hero image, and stat counters</small>
                  </button>
                  <button className="fk-quick-tile" onClick={() => { setTab('cms'); setCmsSub('header') }}>
                    <b>📢 Announcement &amp; Shipping</b>
                    <small>Change top bar text, brand name, and free shipping limit</small>
                  </button>
                  <button className="fk-quick-tile" onClick={() => setTab('orders')}>
                    <b>📦 Manage Customer Orders</b>
                    <small>Track and update order status from Placed to Delivered</small>
                  </button>
                </div>
              </div>

              <div className="fk-card">
                <div className="fk-card-head">
                  <h3>Recent Orders</h3>
                  <button className="fk-link-btn" onClick={() => setTab('orders')}>View all →</button>
                </div>
                {orders.length === 0 ? (
                  <p className="fk-empty">No orders placed yet. Orders placed from Checkout will appear here live.</p>
                ) : (
                  <div className="fk-table-wrap">
                    <table className="fk-table">
                      <thead>
                        <tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map((o) => (
                          <tr key={o.id}>
                            <td><b>#{o.id}</b></td>
                            <td>{o.name}<br /><small>{o.phone}</small></td>
                            <td>{o.items?.reduce((s, i) => s + i.qty, 0) || 1} items</td>
                            <td><b>{money(o.total)}</b></td>
                            <td><span className={`fk-status st-${o.status.toLowerCase()}`}>{o.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: PRODUCTS */}
          {tab === 'products' && (
            <div className="fk-card">
              <div className="fk-toolbar">
                <input
                  className="fk-input"
                  placeholder="Search product name, tag, description..."
                  value={prodQuery}
                  onChange={(e) => setProdQuery(e.target.value)}
                />
                <select className="fk-select" value={prodCat} onChange={(e) => setProdCat(e.target.value)}>
                  <option value="">All Categories</option>
                  {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
                <button className="fk-btn fk-btn-primary" onClick={openAddProduct}>+ Add Product</button>
              </div>

              <div className="fk-table-wrap">
                <table className="fk-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Selling Price</th>
                      <th>MRP</th>
                      <th>Discount</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr key={p.id}>
                        <td>
                          <div className="fk-prod-cell">
                            <img src={p.image} alt={p.name} />
                            <div>
                              <b>{p.name}</b>
                              <small>{p.tag ? `Tag: ${p.tag} · ` : ''}{p.rating}★ ({p.reviews})</small>
                            </div>
                          </div>
                        </td>
                        <td>{categories.find((c) => c.slug === p.category)?.name || p.category}</td>
                        <td><b>{money(p.price)}</b></td>
                        <td><s>{money(p.mrp)}</s></td>
                        <td><span className="fk-disc">{discount(p)}% off</span></td>
                        <td>
                          <button
                            className={`fk-toggle ${p.active !== false ? 'active' : 'inactive'}`}
                            onClick={() => {
                              updateProduct(p.id, { active: p.active === false })
                              showNotice(`${p.name} marked as ${p.active === false ? 'Active' : 'Hidden'}`)
                            }}
                          >
                            {p.active !== false ? 'Active' : 'Hidden'}
                          </button>
                        </td>
                        <td>
                          <div className="fk-row-actions">
                            <button className="fk-btn-sm" onClick={() => openEditProduct(p)}>Edit</button>
                            <button
                              className="fk-btn-sm danger"
                              onClick={() => {
                                if (window.confirm(`Delete "${p.name}"?`)) {
                                  deleteProduct(p.id)
                                  showNotice(`Deleted "${p.name}"`)
                                }
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: CATEGORIES */}
          {tab === 'categories' && (
            <div className="fk-card">
              <div className="fk-card-head">
                <h3>Store Categories</h3>
                <button
                  className="fk-btn fk-btn-primary"
                  onClick={() => setCatModal({ mode: 'add', data: { name: '', slug: '', image: '/images/categories/cat-indoor.jpg' } })}
                >
                  + Add Category
                </button>
              </div>
              <div className="fk-cat-admin-grid">
                {categories.map((c) => (
                  <div key={c.slug} className="fk-cat-admin-card">
                    <img src={c.image} alt={c.name} />
                    <div className="fk-cat-admin-body">
                      <b>{c.name}</b>
                      <small>Slug: {c.slug} · {products.filter((p) => p.category === c.slug).length} products</small>
                      <div className="fk-row-actions">
                        <button className="fk-btn-sm" onClick={() => setCatModal({ mode: 'edit', slug: c.slug, data: { ...c } })}>Edit</button>
                        <button
                          className="fk-btn-sm danger"
                          onClick={() => {
                            if (window.confirm(`Delete category "${c.name}"?`)) {
                              deleteCategory(c.slug)
                              showNotice(`Category "${c.name}" deleted`)
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: ORDERS */}
          {tab === 'orders' && (
            <div className="fk-card">
              <div className="fk-toolbar">
                <div className="fk-pills">
                  {['All', ...ORDER_STATUSES].map((st) => (
                    <button key={st} className={orderFilter === st ? 'on' : ''} onClick={() => setOrderFilter(st)}>
                      {st}
                    </button>
                  ))}
                </div>
              </div>
              {filteredOrders.length === 0 ? (
                <p className="fk-empty">No orders found in "{orderFilter}".</p>
              ) : (
                <div className="fk-table-wrap">
                  <table className="fk-table">
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer &amp; Address</th>
                        <th>Items</th>
                        <th>Payment</th>
                        <th>Total</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map((o) => (
                        <tr key={o.id}>
                          <td>
                            <b>#{o.id}</b>
                            <br />
                            <small>{new Date(o.createdAt).toLocaleDateString()}</small>
                          </td>
                          <td>
                            <b>{o.name}</b> ({o.phone})<br />
                            <small>{o.email}</small><br />
                            <small>{o.address}</small>
                          </td>
                          <td>
                            {o.items?.map((i, idx) => (
                              <div key={idx}><small>{i.qty}× {i.name}</small></div>
                            ))}
                          </td>
                          <td>{o.paymentMethod}</td>
                          <td><b>{money(o.total)}</b></td>
                          <td>
                            <select
                              className="fk-select"
                              value={o.status}
                              onChange={(e) => {
                                updateOrderStatus(o.id, e.target.value)
                                showNotice(`Order #${o.id} updated to ${e.target.value}`)
                              }}
                            >
                              {ORDER_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 5: STOREFRONT CMS */}
          {tab === 'cms' && (
            <div className="fk-cms-layout">
              <div className="fk-cms-tabs">
                {[
                  ['header', 'Header & Shipping'],
                  ['hero', 'Hero Banner & Stats'],
                  ['perks', 'Perks Strip'],
                  ['mission', 'Mission & Impact'],
                  ['about', 'About Page'],
                  ['footer', 'Footer'],
                  ['reviews', 'Customer Reviews'],
                ].map(([k, label]) => (
                  <button key={k} className={cmsSub === k ? 'on' : ''} onClick={() => setCmsSub(k)}>
                    {label}
                  </button>
                ))}
              </div>

              <div className="fk-card fk-cms-body">
                {cmsSub === 'header' && (
                  <div className="fk-form-grid">
                    <h3>Header, Announcement &amp; Shipping</h3>
                    <label>Brand Name<input value={siteConfig.brandName} onChange={(e) => setSiteConfig({ ...siteConfig, brandName: e.target.value })} /></label>
                    <label>Brand Tagline<input value={siteConfig.brandTagline} onChange={(e) => setSiteConfig({ ...siteConfig, brandTagline: e.target.value })} /></label>
                    <label>Full Organization Name<input value={siteConfig.fullName} onChange={(e) => setSiteConfig({ ...siteConfig, fullName: e.target.value })} /></label>
                    <label>Announcement Bar (Left)<input value={siteConfig.announceLeft} onChange={(e) => setSiteConfig({ ...siteConfig, announceLeft: e.target.value })} /></label>
                    <label className="full">Announcement Bar (Right)<input value={siteConfig.announceRight} onChange={(e) => setSiteConfig({ ...siteConfig, announceRight: e.target.value })} /></label>
                    <label>Free Shipping Above (₹)<input type="number" value={siteConfig.freeShippingAbove} onChange={(e) => setSiteConfig({ ...siteConfig, freeShippingAbove: Number(e.target.value) })} /></label>
                    <label>Standard Shipping Fee (₹)<input type="number" value={siteConfig.shippingFee} onChange={(e) => setSiteConfig({ ...siteConfig, shippingFee: Number(e.target.value) })} /></label>
                  </div>
                )}

                {cmsSub === 'hero' && (
                  <div className="fk-form-grid">
                    <h3>Homepage Hero Banner</h3>
                    <label>Eyebrow Badge<input value={siteConfig.hero.eyebrow} onChange={(e) => updateHeroField('eyebrow', e.target.value)} /></label>
                    <label>Headline Prefix<input value={siteConfig.hero.titlePrefix} onChange={(e) => updateHeroField('titlePrefix', e.target.value)} /></label>
                    <label>Highlighted Word<input value={siteConfig.hero.titleHighlight} onChange={(e) => updateHeroField('titleHighlight', e.target.value)} /></label>
                    <label>Headline Suffix<input value={siteConfig.hero.titleSuffix} onChange={(e) => updateHeroField('titleSuffix', e.target.value)} /></label>
                    <label className="full">Hero Description<textarea rows={3} value={siteConfig.hero.description} onChange={(e) => updateHeroField('description', e.target.value)} /></label>
                    <label>Primary Button Text<input value={siteConfig.hero.primaryCta} onChange={(e) => updateHeroField('primaryCta', e.target.value)} /></label>
                    <label>Secondary Button Text<input value={siteConfig.hero.secondaryCta} onChange={(e) => updateHeroField('secondaryCta', e.target.value)} /></label>

                    <div className="full fk-img-field">
                      <label>Hero Banner Image URL<input value={siteConfig.hero.bannerImage} onChange={(e) => updateHeroField('bannerImage', e.target.value)} /></label>
                      <label className="fk-upload-btn">
                        Upload Image
                        <input type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => updateHeroField('bannerImage', url))} />
                      </label>
                    </div>

                    <h4 className="full">Hero Stats (3 Counters)</h4>
                    {siteConfig.hero.stats.map((st, idx) => (
                      <div key={idx} className="fk-mini-pair">
                        <input placeholder="Value" value={st.value} onChange={(e) => updateHeroStat(idx, 'value', e.target.value)} />
                        <input placeholder="Label" value={st.label} onChange={(e) => updateHeroStat(idx, 'label', e.target.value)} />
                      </div>
                    ))}
                  </div>
                )}

                {cmsSub === 'perks' && (
                  <div className="fk-form-grid">
                    <h3>Storefront Perks Strip (4 Items)</h3>
                    {siteConfig.perks.map((pk, idx) => (
                      <div key={idx} className="fk-perk-edit full">
                        <input style={{ width: 70 }} value={pk.icon} onChange={(e) => updatePerk(idx, 'icon', e.target.value)} />
                        <input value={pk.title} onChange={(e) => updatePerk(idx, 'title', e.target.value)} placeholder="Title" />
                        <input value={pk.subtitle} onChange={(e) => updatePerk(idx, 'subtitle', e.target.value)} placeholder="Subtitle" />
                      </div>
                    ))}
                  </div>
                )}

                {cmsSub === 'mission' && (
                  <div className="fk-form-grid">
                    <h3>Mission Banner &amp; Impact Numbers</h3>
                    <label>Eyebrow<input value={siteConfig.mission.eyebrow} onChange={(e) => updateMissionField('eyebrow', e.target.value)} /></label>
                    <label>Heading<input value={siteConfig.mission.heading} onChange={(e) => updateMissionField('heading', e.target.value)} /></label>
                    <label className="full">Description<textarea rows={3} value={siteConfig.mission.description} onChange={(e) => updateMissionField('description', e.target.value)} /></label>
                    <label>Button Text<input value={siteConfig.mission.ctaText} onChange={(e) => updateMissionField('ctaText', e.target.value)} /></label>
                    <h4 className="full">Impact Counters (Shared on Home &amp; About)</h4>
                    {siteConfig.mission.impact.map((imp, idx) => (
                      <div key={idx} className="fk-mini-pair">
                        <input value={imp.value} onChange={(e) => updateMissionImpact(idx, 'value', e.target.value)} />
                        <input value={imp.label} onChange={(e) => updateMissionImpact(idx, 'label', e.target.value)} />
                      </div>
                    ))}
                  </div>
                )}

                {cmsSub === 'about' && (
                  <div className="fk-form-grid">
                    <h3>About Page Content</h3>
                    <label>Eyebrow<input value={siteConfig.about.eyebrow} onChange={(e) => updateAboutField('eyebrow', e.target.value)} /></label>
                    <label>Heading<input value={siteConfig.about.heading} onChange={(e) => updateAboutField('heading', e.target.value)} /></label>
                    <label className="full">Intro Description<textarea rows={3} value={siteConfig.about.description} onChange={(e) => updateAboutField('description', e.target.value)} /></label>
                    <div className="full fk-img-field">
                      <label>About Nursery Photo URL<input value={siteConfig.about.image} onChange={(e) => updateAboutField('image', e.target.value)} /></label>
                      <label className="fk-upload-btn">
                        Upload Photo
                        <input type="file" accept="image/*" hidden onChange={(e) => handleImageUpload(e.target.files?.[0], (url) => updateAboutField('image', url))} />
                      </label>
                    </div>
                    <label>Badge Text<input value={siteConfig.about.badgeText} onChange={(e) => updateAboutField('badgeText', e.target.value)} /></label>
                    <label>Section Heading<input value={siteConfig.about.sectionHeading} onChange={(e) => updateAboutField('sectionHeading', e.target.value)} /></label>
                    <h4 className="full">Bullet Points</h4>
                    {siteConfig.about.bullets.map((b, idx) => (
                      <div key={idx} className="fk-mini-pair full">
                        <input value={b.title} onChange={(e) => updateAboutBullet(idx, 'title', e.target.value)} placeholder="Bold title" />
                        <input value={b.text} onChange={(e) => updateAboutBullet(idx, 'text', e.target.value)} placeholder="Description" />
                      </div>
                    ))}
                  </div>
                )}

                {cmsSub === 'footer' && (
                  <div className="fk-form-grid">
                    <h3>Footer Content</h3>
                    <label className="full">Footer Description<textarea rows={3} value={siteConfig.footer.description} onChange={(e) => setSiteConfig({ ...siteConfig, footer: { ...siteConfig.footer, description: e.target.value } })} /></label>
                    <label className="full">Copyright Line<input value={siteConfig.footer.copyright} onChange={(e) => setSiteConfig({ ...siteConfig, footer: { ...siteConfig.footer, copyright: e.target.value } })} /></label>
                  </div>
                )}

                {cmsSub === 'reviews' && (
                  <div>
                    <h3>Customer Reviews ({reviews.length})</h3>
                    <form
                      className="fk-rev-form"
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (!newRev.n.trim() || !newRev.t.trim()) return
                        addReview(newRev)
                        setNewRev({ n: '', city: '', t: '', rating: 5 })
                        showNotice('Review added to homepage!')
                      }}
                    >
                      <input placeholder="Customer Name" value={newRev.n} onChange={(e) => setNewRev({ ...newRev, n: e.target.value })} required />
                      <input placeholder="City" value={newRev.city} onChange={(e) => setNewRev({ ...newRev, city: e.target.value })} required />
                      <select value={newRev.rating} onChange={(e) => setNewRev({ ...newRev, rating: Number(e.target.value) })}>
                        {[5, 4, 3].map((r) => <option key={r} value={r}>{r} Stars</option>)}
                      </select>
                      <input className="full" placeholder="Review quote..." value={newRev.t} onChange={(e) => setNewRev({ ...newRev, t: e.target.value })} required />
                      <button type="submit" className="fk-btn fk-btn-primary">+ Add Review</button>
                    </form>
                    <div className="fk-rev-list">
                      {reviews.map((r) => (
                        <div key={r.id} className="fk-rev-item">
                          <div>
                            <b>{r.n}</b> · <small>{r.city}</small> ({'★'.repeat(r.rating || 5)})
                            <p>“{r.t}”</p>
                          </div>
                          <button className="fk-btn-sm danger" onClick={() => deleteReview(r.id)}>Delete</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="fk-cms-save-note">
                  ✓ All changes are saved automatically and reflected live on the storefront!
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {prodModal && (
        <div className="fk-modal-backdrop" onClick={() => setProdModal(null)}>
          <form className="fk-modal" onClick={(e) => e.stopPropagation()} onSubmit={saveProductModal}>
            <div className="fk-modal-head">
              <h3>{prodModal.mode === 'add' ? 'Add New Product Listing' : `Edit: ${prodModal.data.name}`}</h3>
              <button type="button" onClick={() => setProdModal(null)}>✕</button>
            </div>
            <div className="fk-form-grid">
              <label>
                Product Name *
                <input
                  required
                  value={prodModal.data.name}
                  onChange={(e) => setProdModal({ ...prodModal, data: { ...prodModal.data, name: e.target.value } })}
                />
              </label>
              <label>
                Category
                <select
                  value={prodModal.data.category}
                  onChange={(e) => setProdModal({ ...prodModal, data: { ...prodModal.data, category: e.target.value } })}
                >
                  {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              </label>
              <label>
                Selling Price (₹) *
                <input
                  type="number"
                  required
                  min={1}
                  value={prodModal.data.price}
                  onChange={(e) => setProdModal({ ...prodModal, data: { ...prodModal.data, price: Number(e.target.value) } })}
                />
              </label>
              <label>
                MRP (₹) *
                <input
                  type="number"
                  required
                  min={1}
                  value={prodModal.data.mrp}
                  onChange={(e) => setProdModal({ ...prodModal, data: { ...prodModal.data, mrp: Number(e.target.value) } })}
                />
              </label>
              <label>
                Badge Tag (e.g. Bestseller, New, Trending)
                <input
                  value={prodModal.data.tag || ''}
                  onChange={(e) => setProdModal({ ...prodModal, data: { ...prodModal.data, tag: e.target.value } })}
                />
              </label>
              <label>
                Rating (1 - 5)
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={prodModal.data.rating}
                  onChange={(e) => setProdModal({ ...prodModal, data: { ...prodModal.data, rating: Number(e.target.value) } })}
                />
              </label>
              <label>
                Light Requirement
                <input
                  value={prodModal.data.light || ''}
                  onChange={(e) => setProdModal({ ...prodModal, data: { ...prodModal.data, light: e.target.value } })}
                />
              </label>
              <label>
                Care Level
                <input
                  value={prodModal.data.care || ''}
                  onChange={(e) => setProdModal({ ...prodModal, data: { ...prodModal.data, care: e.target.value } })}
                />
              </label>
              <div className="full fk-img-field">
                <label>
                  Product Image URL
                  <input
                    value={prodModal.data.image || ''}
                    onChange={(e) => setProdModal({ ...prodModal, data: { ...prodModal.data, image: e.target.value } })}
                  />
                </label>
                <label className="fk-upload-btn">
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) =>
                      handleImageUpload(e.target.files?.[0], (url) =>
                        setProdModal((prev) => ({ ...prev, data: { ...prev.data, image: url } }))
                      )
                    }
                  />
                </label>
              </div>
              <label className="full">
                Description
                <textarea
                  rows={3}
                  value={prodModal.data.desc || ''}
                  onChange={(e) => setProdModal({ ...prodModal, data: { ...prodModal.data, desc: e.target.value } })}
                />
              </label>
            </div>
            <div className="fk-modal-foot">
              <button type="button" className="fk-btn fk-btn-outline" onClick={() => setProdModal(null)}>Cancel</button>
              <button type="submit" className="fk-btn fk-btn-primary">Save Listing</button>
            </div>
          </form>
        </div>
      )}

      {/* ADD / EDIT CATEGORY MODAL */}
      {catModal && (
        <div className="fk-modal-backdrop" onClick={() => setCatModal(null)}>
          <form className="fk-modal" onClick={(e) => e.stopPropagation()} onSubmit={saveCategoryModal}>
            <div className="fk-modal-head">
              <h3>{catModal.mode === 'add' ? 'Add Category' : `Edit Category: ${catModal.data.name}`}</h3>
              <button type="button" onClick={() => setCatModal(null)}>✕</button>
            </div>
            <div className="fk-form-grid">
              <label className="full">
                Category Name *
                <input
                  required
                  value={catModal.data.name}
                  onChange={(e) => setCatModal({ ...catModal, data: { ...catModal.data, name: e.target.value } })}
                />
              </label>
              <div className="full fk-img-field">
                <label>
                  Category Image URL
                  <input
                    value={catModal.data.image || ''}
                    onChange={(e) => setCatModal({ ...catModal, data: { ...catModal.data, image: e.target.value } })}
                  />
                </label>
                <label className="fk-upload-btn">
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) =>
                      handleImageUpload(e.target.files?.[0], (url) =>
                        setCatModal((prev) => ({ ...prev, data: { ...prev.data, image: url } }))
                      )
                    }
                  />
                </label>
              </div>
            </div>
            <div className="fk-modal-foot">
              <button type="button" className="fk-btn fk-btn-outline" onClick={() => setCatModal(null)}>Cancel</button>
              <button type="submit" className="fk-btn fk-btn-primary">Save Category</button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
