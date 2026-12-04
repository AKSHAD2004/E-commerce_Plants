import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import Reveal from '../components/Reveal'
import { useSiteData } from '../context/SiteDataContext'

export default function Home() {
  const { products, categories, siteConfig, reviews } = useSiteData()
  const activeProducts = products.filter((p) => p.active !== false)
  const best = [...activeProducts].sort((a, b) => b.reviews - a.reviews).slice(0, 8)
  const fresh = activeProducts.filter((p) => ['New', 'Trending', 'Gifting', 'Fragrant', 'Kit', 'Eco', 'Low light'].includes(p.tag)).slice(0, 4)
  const { hero, perks, mission } = siteConfig

  return (
    <>
      <section className="hero">
        <div className="hero-bg-fx" aria-hidden="true">
          <span className="hero-orb orb-1" />
          <span className="hero-orb orb-2" />
          <span className="hero-orb orb-3" />
          <span className="hero-particle p1">🌿</span>
          <span className="hero-particle p2">🍃</span>
          <span className="hero-particle p3">🌱</span>
          <span className="hero-particle p4">🍃</span>
          <span className="hero-particle p5">🌿</span>
        </div>
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow hero-eyebrow-live">
              <i className="live-dot" aria-hidden="true" />
              {hero.eyebrow}
            </span>
            <h1 className="hero-title-anim">
              {hero.titlePrefix} <em className="hero-em-live">{hero.titleHighlight}</em> {hero.titleSuffix}
            </h1>
            <p className="hero-desc-anim">{hero.description}</p>
            <div className="hero-cta hero-cta-anim">
              <Link to="/shop" className="btn btn-shine">{hero.primaryCta}</Link>
              <Link to="/about" className="btn btn-ghost">{hero.secondaryCta}</Link>
            </div>
            <ul className="hero-stats hero-stats-anim">
              {hero.stats.map((st, idx) => (
                <li key={idx}><b>{st.value}</b><span>{st.label}</span></li>
              ))}
            </ul>
          </div>
          <div className="hero-art hero-real-art">
            <div className="hero-main-card">
              <img
                src={hero.bannerImage}
                alt="Green Heaven Botanicals Nursery Collection"
                className="hero-main-photo"
              />
              <div className="float-card">🌱 <b>Free shipping</b><small>on orders above ₹{siteConfig.freeShippingAbove}</small></div>
            </div>
            <div className="hero-thumb thumb-1">
              <img src={hero.thumb1Image} alt={hero.thumb1Label} />
              <span>{hero.thumb1Label}</span>
            </div>
            <div className="hero-thumb thumb-2">
              <img src={hero.thumb2Image} alt={hero.thumb2Label} />
              <span>{hero.thumb2Label}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="perks">
        <div className="container perks-row">
          {perks.map((pk, idx) => (
            <Reveal key={idx} variant="up" delay={idx * 120}>
              <span>{pk.icon}</span><b>{pk.title}</b><small>{pk.subtitle}</small>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section container">
        <Reveal variant="up" className="section-head">
          <h2>Shop by category</h2>
          <Link to="/shop">View all →</Link>
        </Reveal>
        <div className="cat-grid">
          {categories.map((c, idx) => (
            <Reveal key={c.slug} variant="scale" delay={idx * 95}>
              <Link to={`/shop?cat=${c.slug}`} className="cat">
                <div className="cat-img-wrap">
                  <img src={c.image} alt={c.name} className="cat-photo" loading="lazy" />
                </div>
                <span>{c.name}</span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section container">
        <Reveal variant="up" className="section-head">
          <h2>Bestsellers</h2>
          <Link to="/shop">Shop all →</Link>
        </Reveal>
        <div className="grid">
          {best.map((p, idx) => (
            <Reveal key={p.id} variant="up" delay={(idx % 4) * 120}>
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mission">
        <div className="container mission-grid">
          <Reveal variant="left">
            <span className="eyebrow light">{mission.eyebrow}</span>
            <h2>{mission.heading}</h2>
            <p>{mission.description}</p>
            <Link to="/about" className="btn btn-light">{mission.ctaText}</Link>
          </Reveal>
          <div className="impact">
            {mission.impact.map((imp, idx) => (
              <Reveal key={idx} variant="scale" delay={idx * 130}>
                <b>{imp.value}</b><span>{imp.label}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <Reveal variant="up" className="section-head">
          <h2>New &amp; noteworthy</h2>
          <Link to="/shop">Shop all →</Link>
        </Reveal>
        <div className="grid">
          {fresh.map((p, idx) => (
            <Reveal key={p.id} variant="up" delay={(idx % 4) * 120}>
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section container">
        <Reveal variant="up" className="section-head"><h2>Happy plant parents</h2></Reveal>
        <div className="reviews">
          {reviews.map((r, idx) => (
            <Reveal key={r.id || idx} as="figure" variant="up" delay={idx * 140}>
              <div className="stars-lg">{'★'.repeat(r.rating || 5)}</div>
              <blockquote>“{r.t}”</blockquote>
              <figcaption><b>{r.n}</b> · {r.city}</figcaption>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
