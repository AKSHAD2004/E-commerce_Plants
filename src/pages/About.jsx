import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import { useSiteData } from '../context/SiteDataContext'

export default function About() {
  const { siteConfig } = useSiteData()
  const { about, mission } = siteConfig

  return (
    <>
      <section className="about-hero">
        <Reveal variant="up" className="container">
          <span className="eyebrow">{about.eyebrow}</span>
          <h1>{about.heading}</h1>
          <p>{about.description}</p>
        </Reveal>
      </section>
      <section className="section container about-grid">
        <Reveal variant="left" className="about-art about-photo-card">
          <img src={about.image} alt="Sahara Social Foundation Community Nursery" className="about-photo" />
          <div className="about-badge">
            <img src="/about-logo.png" alt="Mission Logo" onError={(e) => { e.target.src = '/logo.png' }} />
            <span>{about.badgeText}</span>
          </div>
        </Reveal>
        <Reveal variant="right">
          <h2>{about.sectionHeading}</h2>
          <ul className="ticks">
            {about.bullets.map((b, idx) => (
              <li key={idx}><b>{b.title}</b> {b.text}</li>
            ))}
          </ul>
          <Link to="/shop" className="btn">{about.ctaText}</Link>
        </Reveal>
      </section>
      <section className="mission">
        <div className="container impact wide">
          {mission.impact.map((imp, idx) => (
            <Reveal key={idx} variant="scale" delay={idx * 90}>
              <b>{imp.value}</b><span>{imp.label}</span>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  )
}
