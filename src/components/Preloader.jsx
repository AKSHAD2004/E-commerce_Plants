import { useEffect, useMemo, useRef, useState } from 'react'
import './Preloader.css'

function leafD(len, w) {
  return `M0 0 C${w * 0.95} ${-len * 0.22} ${w * 0.85} ${-len * 0.72} 0 ${-len} C${-w * 0.85} ${-len * 0.72} ${-w * 0.95} ${-len * 0.22} 0 0Z`
}

function q(p0, p1, p2, t) {
  const a = 1 - t
  return [
    a * a * p0[0] + 2 * a * t * p1[0] + t * t * p2[0],
    a * a * p0[1] + 2 * a * t * p1[1] + t * t * p2[1],
  ]
}

function qa(p0, p1, p2, t) {
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0])
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])
  return (Math.atan2(dx, -dy) * 180) / Math.PI
}

export default function Preloader({ onDone }) {
  const [out, setOut] = useState(false)
  const [shine, setShine] = useState(false)
  const barRef = useRef(null)
  const pctRef = useRef(null)

  const fernLeaves = useMemo(() => {
    const F = [
      [214, 262],
      [206, 180],
      [268, 62],
    ]
    const n = 15
    const items = []
    for (let i = 0; i < n; i++) {
      const t = 0.1 + i * (0.86 / (n - 1))
      const [x, y] = q(...F, t)
      const a = qa(...F, t)
      const L = 44 * (1 - t * 0.72) + 5
      const W = 6 * (1 - t * 0.5) + 2
      for (const s of [-1, 1]) {
        items.push({
          key: `${i}-${s}`,
          x: x.toFixed(1),
          y: y.toFixed(1),
          rot: (a + s * 64).toFixed(1),
          L,
          W,
          d1: (0.55 + t * 1.1).toFixed(2) + 's',
          d2: (0.6 + t * 1.1).toFixed(2) + 's',
        })
      }
    }
    const [tx, ty] = q(...F, 1)
    return { items, tip: { tx, ty, a: qa(...F, 1) } }
  }, [])

  const goldLeaves = useMemo(() => {
    const G = [
      [170, 270],
      [150, 215],
      [158, 150],
    ]
    return [
      [0.2, -1],
      [0.32, 1],
      [0.46, -1],
      [0.58, 1],
      [0.72, -1],
      [0.84, 1],
      [1, 0],
    ].map(([t, s], i) => {
      const [x, y] = q(...G, t)
      const a = qa(...G, t) + s * 52
      const L = t === 1 ? 22 : 30 - t * 8
      return {
        key: i,
        x: x.toFixed(1),
        y: y.toFixed(1),
        a: a.toFixed(1),
        L,
        d1: (0.9 + i * 0.12).toFixed(2) + 's',
        d2: (1.1 + i * 0.12).toFixed(2) + 's',
      }
    })
  }, [])

  const lowLeaves = useMemo(() => {
    const S = [
      [176, 272],
      [146, 266],
      [114, 244],
    ]
    return [
      [0.35, 1],
      [0.6, -1],
      [0.8, 1],
      [1, 0],
    ].map(([t, s], i) => {
      const [x, y] = q(...S, t)
      const a = qa(...S, t) + s * 55
      return {
        key: i,
        x: x.toFixed(1),
        y: y.toFixed(1),
        a: a.toFixed(1),
        d1: (1.15 + i * 0.12).toFixed(2) + 's',
        d2: (1.3 + i * 0.12).toFixed(2) + 's',
      }
    })
  }, [])

  const rightLeaves = useMemo(() => {
    const R = [
      [440, 266],
      [452, 200],
      [420, 128],
    ]
    return [
      [0.14, 1],
      [0.26, -1],
      [0.4, 1],
      [0.52, -1],
      [0.66, 1],
      [0.78, -1],
      [0.9, 1],
      [1, 0],
    ].map(([t, s], i) => {
      const [x, y] = q(...R, t)
      const a = qa(...R, t) + s * 50
      const L = t === 1 ? 24 : 36 - t * 12
      return {
        key: i,
        x: x.toFixed(1),
        y: y.toFixed(1),
        a: a.toFixed(1),
        L,
        d1: (1 + i * 0.11).toFixed(2) + 's',
        d2: (1.2 + i * 0.11).toFixed(2) + 's',
      }
    })
  }, [])

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const shineTimer = setTimeout(() => setShine(true), 2900)
    const MIN = 3600
    const t0 = performance.now()
    let loaded = document.readyState === 'complete'
    const onLoad = () => {
      loaded = true
    }
    if (!loaded) window.addEventListener('load', onLoad, { once: true })

    let rafId = 0
    let outTimer = 0
    let doneTimer = 0

    const tick = (now) => {
      const p = Math.min(1, (now - t0) / MIN)
      const shown = loaded ? p : Math.min(p, 0.9)
      if (barRef.current) barRef.current.style.width = (shown * 100).toFixed(1) + '%'
      if (pctRef.current) pctRef.current.textContent = Math.round(shown * 100) + '%'

      if (p < 1 || !loaded) {
        rafId = requestAnimationFrame(tick)
      } else {
        outTimer = setTimeout(() => {
          setOut(true)
          document.body.style.overflow = prevOverflow
          doneTimer = setTimeout(() => onDone?.(), 1150)
        }, 350)
      }
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      clearTimeout(shineTimer)
      clearTimeout(outTimer)
      clearTimeout(doneTimer)
      window.removeEventListener('load', onLoad)
      document.body.style.overflow = prevOverflow
    }
  }, [onDone])

  const letters = [...'GREEN HEAVEN']

  return (
    <div
      className={`gh-loader${out ? ' out' : ''}`}
      role="status"
      aria-label="Loading Green Heaven Botanical"
    >
      <div className="gh-logo">
        <svg className="gh-art" viewBox="0 0 600 300" aria-hidden="true">
          <path
            className="gh-draw"
            pathLength="1"
            style={{ '--dur': '1.6s', '--d': '.1s' }}
            d="M148 262 A152 152 0 0 1 452 262"
            stroke="var(--gh-gold)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            className="gh-draw"
            pathLength="1"
            style={{ '--dur': '1.6s', '--d': '.35s' }}
            d="M158 262 A142 142 0 0 1 442 262"
            stroke="var(--gh-gold)"
            strokeWidth="1"
            strokeOpacity=".7"
            strokeLinecap="round"
          />

          {/* Fern frond */}
          <g className="gh-sway" style={{ '--ox': '214px', '--oy': '262px' }}>
            <path
              className="gh-draw"
              pathLength="1"
              style={{ '--dur': '1.1s', '--d': '.4s' }}
              d="M214,262 Q206,180 268,62"
              stroke="var(--gh-green)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {fernLeaves.items.map((lf) => (
              <g key={lf.key} transform={`translate(${lf.x} ${lf.y}) rotate(${lf.rot})`}>
                <path className="gh-pop" d={leafD(lf.L, lf.W)} fill="var(--gh-green)" style={{ '--d': lf.d1 }} />
                <path
                  d={`M0 -2 L0 ${-lf.L * 0.9}`}
                  stroke="var(--gh-paper)"
                  strokeWidth=".7"
                  strokeOpacity=".45"
                  className="gh-pop"
                  style={{ '--d': lf.d2 }}
                />
              </g>
            ))}
            <g transform={`translate(${fernLeaves.tip.tx} ${fernLeaves.tip.ty}) rotate(${fernLeaves.tip.a})`}>
              <path className="gh-pop" d={leafD(12, 3)} fill="var(--gh-green)" style={{ '--d': '1.7s' }} />
            </g>
          </g>

          {/* Gold outlined sprig (left) */}
          <g className="gh-sway" style={{ '--ox': '170px', '--oy': '270px', animationDelay: '3.4s' }}>
            <path
              className="gh-draw"
              pathLength="1"
              style={{ '--dur': '.9s', '--d': '.7s' }}
              d="M170,270 Q150,215 158,150"
              stroke="var(--gh-gold)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {goldLeaves.map((gl) => (
              <g key={gl.key} transform={`translate(${gl.x} ${gl.y}) rotate(${gl.a})`}>
                <path className="gh-draw" pathLength="1" d={leafD(gl.L, 8)} stroke="var(--gh-gold)" strokeWidth="1.3" style={{ '--dur': '.6s', '--d': gl.d1 }} />
                <path className="gh-draw" pathLength="1" d={`M0 0 L0 ${-gl.L * 0.85}`} stroke="var(--gh-gold)" strokeWidth=".8" style={{ '--dur': '.4s', '--d': gl.d2 }} />
              </g>
            ))}
          </g>

          {/* Small green outlined sprig (lower left) */}
          <g>
            <path
              className="gh-draw"
              pathLength="1"
              style={{ '--dur': '.6s', '--d': '1s' }}
              d="M176,272 Q146,266 114,244"
              stroke="var(--gh-green-2)"
              strokeWidth="1.3"
            />
            {lowLeaves.map((ll) => (
              <g key={ll.key} transform={`translate(${ll.x} ${ll.y}) rotate(${ll.a})`}>
                <path className="gh-draw" pathLength="1" d={leafD(26, 9)} stroke="var(--gh-green-2)" strokeWidth="1.2" style={{ '--dur': '.5s', '--d': ll.d1 }} />
                <path className="gh-draw" pathLength="1" d="M0 0 L0 -22" stroke="var(--gh-green-2)" strokeWidth=".7" style={{ '--dur': '.3s', '--d': ll.d2 }} />
              </g>
            ))}
          </g>

          {/* Right outlined sprig */}
          <g className="gh-sway" style={{ '--ox': '440px', '--oy': '266px', animationDelay: '3.8s', animationDirection: 'reverse' }}>
            <path
              className="gh-draw"
              pathLength="1"
              style={{ '--dur': '1s', '--d': '.8s' }}
              d="M440,266 Q452,200 420,128"
              stroke="var(--gh-green-2)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {rightLeaves.map((rl) => (
              <g key={rl.key} transform={`translate(${rl.x} ${rl.y}) rotate(${rl.a})`}>
                <path className="gh-draw" pathLength="1" d={leafD(rl.L, 10)} stroke="var(--gh-green-2)" strokeWidth="1.2" style={{ '--dur': '.6s', '--d': rl.d1 }} />
                <path className="gh-draw" pathLength="1" d={`M0 0 L0 ${-rl.L * 0.85}`} stroke="var(--gh-green-2)" strokeWidth=".7" style={{ '--dur': '.35s', '--d': rl.d2 }} />
              </g>
            ))}
          </g>
        </svg>

        <div className="gh-name">
          {letters.map((c, i) =>
            c === ' ' ? (
              <span key={i} className={`gh-sp${shine ? ' gh-shine' : ''}`} style={{ '--d': `${(1.35 + i * 0.07).toFixed(2)}s` }}>
                &nbsp;
              </span>
            ) : (
              <span key={i} className={shine ? 'gh-shine' : undefined} style={{ '--d': `${(1.35 + i * 0.07).toFixed(2)}s` }}>
                {c}
              </span>
            )
          )}
        </div>

        <div className="gh-sub">
          <i />
          <b>BOTANICALS</b>
          <i />
        </div>

        <div className="gh-bar">
          <span ref={barRef} />
        </div>
        <div className="gh-pct" ref={pctRef}>0%</div>
      </div>
    </div>
  )
}
