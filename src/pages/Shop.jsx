import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { useStore } from '../context/CartContext'
import { useSiteData } from '../context/SiteDataContext'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { wishlist } = useStore()
  const { products, categories } = useSiteData()
  const cat = params.get('cat') || ''
  const q = (params.get('q') || '').toLowerCase()
  const wish = params.get('wish') === '1'
  const [sort, setSort] = useState('featured')
  const highestPrice = useMemo(() => Math.max(1000, ...products.map((p) => Number(p.price) || 0)), [products])
  const [maxPrice, setMaxPrice] = useState(highestPrice)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const list = useMemo(() => {
    let l = products.filter(
      (p) =>
        p.active !== false &&
        (!cat || p.category === cat) &&
        p.price <= maxPrice &&
        (!q || (p.name + ' ' + p.desc).toLowerCase().includes(q)) &&
        (!wish || wishlist.includes(p.id)),
    )
    if (sort === 'low') l = [...l].sort((a, b) => a.price - b.price)
    if (sort === 'high') l = [...l].sort((a, b) => b.price - a.price)
    if (sort === 'rating') l = [...l].sort((a, b) => b.rating - a.rating)
    return l
  }, [products, cat, q, wish, wishlist, sort, maxPrice])

  const setCat = (slug) => {
    const n = new URLSearchParams(params)
    slug ? n.set('cat', slug) : n.delete('cat')
    n.delete('wish')
    setParams(n)
    setFiltersOpen(false)
  }
  const title = wish ? 'Your wishlist' : cat ? categories.find((c) => c.slug === cat)?.name : q ? `Results for “${params.get('q')}”` : 'All plants & planters'

  return (
    <div className="container shop">
      <div className="crumbs">Home / Shop{cat && ' / ' + title}</div>
      <div className="shop-head">
        <h1>{title}</h1>
        <div className="shop-tools">
          <button className="btn btn-ghost filter-btn" onClick={() => setFiltersOpen(!filtersOpen)}>Filters</button>
          <label>
            Sort:&nbsp;
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="featured">Featured</option>
              <option value="low">Price: Low to high</option>
              <option value="high">Price: High to low</option>
              <option value="rating">Top rated</option>
            </select>
          </label>
        </div>
      </div>
      <div className="shop-layout">
        <aside className={'filters' + (filtersOpen ? ' open' : '')}>
          <h4>Categories</h4>
          <button className={!cat && !wish ? 'on' : ''} onClick={() => setCat('')}>All</button>
          {categories.map((c) => (
            <button key={c.slug} className={cat === c.slug ? 'on' : ''} onClick={() => setCat(c.slug)}>{c.name}</button>
          ))}
          <h4>Max price: ₹{maxPrice}</h4>
          <input type="range" min="150" max={highestPrice} step="50" value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} />
        </aside>
        <div>
          {list.length === 0 ? (
            <p className="empty">No products found. Try changing your filters.</p>
          ) : (
            <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          )}
        </div>
      </div>
    </div>
  )
}
