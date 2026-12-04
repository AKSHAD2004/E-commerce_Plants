import { useEffect, useRef, useState } from 'react'
import './PlantAnimation.css'

const LEAVES = [
  // [anchorX, anchorY, baseAngleDeg, scale, delaySec, swayDurSec, swayDelaySec, rev, gradId]
  { ax: 198, ay: 312, rot: -52, sc: 0.95, d: '0.80s', sd: '4.4s', sdel: '1.8s', rev: false, g: 'leafG1' },
  { ax: 197, ay: 282, rot: 48, sc: 0.9, d: '0.95s', sd: '4.7s', sdel: '2.0s', rev: true, g: 'leafG2' },
  { ax: 158, ay: 236, rot: -68, sc: 0.82, d: '1.10s', sd: '4.2s', sdel: '2.1s', rev: false, g: 'leafG3' },
  { ax: 132, ay: 198, rot: -26, sc: 0.78, d: '1.25s', sd: '4.9s', sdel: '2.3s', rev: true, g: 'leafG1' },
  { ax: 198, ay: 232, rot: -48, sc: 0.88, d: '1.40s', sd: '4.5s', sdel: '2.4s', rev: false, g: 'leafG2' },
  { ax: 238, ay: 186, rot: 64, sc: 0.84, d: '1.55s', sd: '4.3s', sdel: '2.5s', rev: true, g: 'leafG3' },
  { ax: 266, ay: 148, rot: 28, sc: 0.76, d: '1.70s', sd: '4.8s', sdel: '2.6s', rev: false, g: 'leafG1' },
  { ax: 199, ay: 162, rot: -42, sc: 0.74, d: '1.88s', sd: '4.6s', sdel: '2.7s', rev: true, g: 'leafG2' },
]

const SPARKLES = [
  { x: 108, y: 148, s: 1, td: '2.6s', tdel: '1.8s' },
  { x: 294, y: 122, s: 0.85, td: '3.1s', tdel: '2.3s' },
  { x: 122, y: 274, s: 0.75, td: '2.9s', tdel: '2.7s' },
  { x: 282, y: 242, s: 0.95, td: '2.5s', tdel: '2.1s' },
]

const DROPS = [
  { x: 148, y: 128, dd: '2.7s' },
  { x: 236, y: 112, dd: '3.9s' },
  { x: 186, y: 152, dd: '5.1s' },
]

export default function PlantAnimation() {
  const stageRef = useRef(null)
  const canvasRef = useRef(null)
  const bgRef = useRef(null)
  const plantRef = useRef(null)
  const butterflyRef = useRef(null)

  const burstQueueRef = useRef([])
  const [isWatering, setIsWatering] = useState(false)
  const [butterflyVisible, setButterflyVisible] = useState(false)

  // Show butterfly smoothly after ~3s
  useEffect(() => {
    const rm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (rm) return undefined
    const t = setTimeout(() => setButterflyVisible(true), 3000)
    return () => clearTimeout(t)
  }, [])

  // Trigger watering wiggle + canvas droplet burst
  const handleWater = () => {
    setIsWatering(false)
    requestAnimationFrame(() => setIsWatering(true))

    const palette = ['#5bc0eb', '#3b9eff', '#58a55c', '#2f6b3a', '#ffd54f']
    const newDrops = []
    for (let i = 0; i < 24; i++) {
      const angle = -Math.PI * (0.15 + Math.random() * 0.7)
      const speed = 2.1 + Math.random() * 3.4
      newDrops.push({
        nx: 0.5 + (Math.random() - 0.5) * 0.12,
        ny: 0.48 + (Math.random() - 0.5) * 0.14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        r: 2.6 + Math.random() * 2.6,
        alpha: 1,
        color: palette[i % palette.length],
      })
    }
    burstQueueRef.current.push(...newDrops)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleWater()
    }
  }

  // Desktop-only mouse parallax
  const handleMouseMove = (e) => {
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2

    if (bgRef.current) bgRef.current.style.transform = `translate3d(${nx * -8}px, ${ny * -8}px, 0)`
    if (plantRef.current) plantRef.current.style.transform = `translate3d(${nx * 8}px, ${ny * 6}px, 0)`
  }

  const handleMouseLeave = () => {
    if (bgRef.current) bgRef.current.style.transform = 'translate3d(0, 0, 0)'
    if (plantRef.current) plantRef.current.style.transform = 'translate3d(0, 0, 0)'
  }

  // Canvas pollen particles + water burst + figure-8 butterfly rAF loop (paused offscreen)
  useEffect(() => {
    const rm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (rm) return undefined

    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let width = stage.clientWidth || 400
    let height = stage.clientHeight || 480
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resizeCanvas = () => {
      width = stage.clientWidth || 400
      height = stage.clientHeight || 480
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resizeCanvas()

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resizeCanvas) : null
    ro?.observe(stage)

    // ~25 glowing pollen particles
    const pollen = Array.from({ length: 25 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.4 + Math.random() * 2.2,
      vy: 0.28 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      wobbleAmp: 0.35 + Math.random() * 0.55,
      alpha: 0.25 + Math.random() * 0.55,
    }))

    let isVisible = true
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true
            },
            { threshold: 0.05 }
          )
        : null
    io?.observe(stage)

    let rafId = 0
    const startTime = performance.now()
    let prevX = width * 0.5
    let prevY = height * 0.35

    const tick = (now) => {
      rafId = requestAnimationFrame(tick)
      if (!isVisible) return

      ctx.clearRect(0, 0, width, height)

      // 1. Floating pollen particles
      for (const p of pollen) {
        p.y -= p.vy
        p.phase += 0.025
        p.x += Math.sin(p.phase) * p.wobbleAmp

        if (p.y < -12) {
          p.y = height + 10
          p.x = Math.random() * width
        }

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.8)
        grad.addColorStop(0, `rgba(255, 224, 118, ${p.alpha})`)
        grad.addColorStop(0.55, `rgba(147, 207, 141, ${p.alpha * 0.45})`)
        grad.addColorStop(1, 'rgba(255, 224, 118, 0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r * 2.8, 0, Math.PI * 2)
        ctx.fill()
      }

      // 2. Watering burst droplets with gravity
      const bursts = burstQueueRef.current
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i]
        if (b.px === undefined) {
          b.px = b.nx * width
          b.py = b.ny * height
        }
        b.px += b.vx
        b.py += b.vy
        b.vy += 0.16 // gravity
        b.alpha -= 0.017

        if (b.alpha <= 0 || b.py > height + 20) {
          bursts.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.globalAlpha = Math.max(0, b.alpha)
        ctx.fillStyle = b.color
        ctx.beginPath()
        ctx.arc(b.px, b.py, b.r, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // 3. Butterfly figure-8 path + direction tilt
      if (butterflyRef.current) {
        const t = (now - startTime) * 0.00072
        const cx = width * 0.5
        const cy = height * 0.34
        const rx = width * 0.3
        const ry = height * 0.14
        const bx = cx + rx * Math.sin(t)
        const by = cy + ry * Math.sin(t * 2)
        const dx = bx - prevX
        const dy = by - prevY
        prevX = bx
        prevY = by
        const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI
        const tilt = Math.max(-28, Math.min(28, angleDeg * 0.35))
        butterflyRef.current.style.transform = `translate3d(${bx - 17}px, ${by - 15}px, 0) rotate(${tilt}deg)`
      }
    }

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      ro?.disconnect()
      io?.disconnect()
    }
  }, [])

  return (
    <div className="pa-wrap">
      <div
        ref={stageRef}
        className="pa-stage"
        role="button"
        tabIndex={0}
        aria-label="Animated plant, press to water it"
        onClick={handleWater}
        onKeyDown={handleKeyDown}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Background morphing blob + dashed ring */}
        <div ref={bgRef} className="pa-bg-layer" aria-hidden="true">
          <div className="pa-blob" />
          <div className="pa-ring">
            <span className="pa-ring-dot" />
          </div>
        </div>

        {/* Canvas pollen + watering droplets */}
        <canvas ref={canvasRef} className="pa-canvas" aria-hidden="true" />

        {/* Main SVG Plant */}
        <div ref={plantRef} className="pa-plant-layer">
          <svg className="pa-svg" viewBox="0 0 400 480" aria-hidden="true">
            <defs>
              <linearGradient id="potGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--pa-pot-light)" />
                <stop offset="55%" stopColor="var(--pa-pot-mid)" />
                <stop offset="100%" stopColor="var(--pa-pot-dark)" />
              </linearGradient>
              <linearGradient id="leafG1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="var(--pa-green-500)" />
                <stop offset="55%" stopColor="var(--pa-green-700)" />
                <stop offset="100%" stopColor="var(--pa-green-900)" />
              </linearGradient>
              <linearGradient id="leafG2" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="var(--pa-green-300)" />
                <stop offset="50%" stopColor="var(--pa-green-500)" />
                <stop offset="100%" stopColor="var(--pa-green-800)" />
              </linearGradient>
              <linearGradient id="leafG3" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--pa-green-900)" />
                <stop offset="50%" stopColor="var(--pa-green-700)" />
                <stop offset="100%" stopColor="var(--pa-green-500)" />
              </linearGradient>
              <radialGradient id="petalGrad" cx="50%" cy="35%" r="70%">
                <stop offset="0%" stopColor="#ffd1e3" />
                <stop offset="65%" stopColor="var(--pa-petal)" />
                <stop offset="100%" stopColor="var(--pa-petal-deep)" />
              </radialGradient>
            </defs>

            {/* Soft breathing shadow under pot */}
            <ellipse className="pa-pot-shadow" cx="200" cy="442" rx="74" ry="12" fill="var(--pa-shadow)" />

            {/* Whole plant sway + click wiggle */}
            <g className={`pa-plant-wiggle${isWatering ? ' is-watering' : ''}`} onAnimationEnd={() => setIsWatering(false)}>
              <g className="pa-plant-sway">
                {/* Stems */}
                <path className="pa-stem pa-stem-main" pathLength="1" d="M 200 354 Q 194 245 200 100" />
                <path className="pa-stem pa-stem-left" pathLength="1" d="M 197 272 Q 152 246 132 198" />
                <path className="pa-stem pa-stem-right" pathLength="1" d="M 199 224 Q 246 196 266 148" />

                {/* 8 Leaves with nested unfurl + sway wrappers */}
                {LEAVES.map((lf, i) => (
                  <g
                    key={i}
                    className="pa-leaf-unfurl"
                    style={{
                      transformOrigin: `${lf.ax}px ${lf.ay}px`,
                      '--d': lf.d,
                    }}
                  >
                    <g
                      className={`pa-leaf-sway${lf.rev ? ' rev' : ''}`}
                      style={{
                        transformOrigin: `${lf.ax}px ${lf.ay}px`,
                        '--sd': lf.sd,
                        '--sdel': lf.sdel,
                      }}
                    >
                      <g transform={`translate(${lf.ax}, ${lf.ay}) rotate(${lf.rot}) scale(${lf.sc})`}>
                        <path
                          d="M 0 0 C -18 -20 -16 -52 0 -68 C 16 -52 18 -20 0 0 Z"
                          fill={`url(#${lf.g})`}
                        />
                        <path
                          d="M 0 -4 L 0 -58 M 0 -22 L -8 -31 M 0 -36 L 8 -45 M 0 -44 L -6 -51"
                          stroke="rgba(255,255,255,0.45)"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          fill="none"
                        />
                      </g>
                    </g>
                  </g>
                ))}

                {/* Pink 6-petal flower at top of main stem */}
                <g className="pa-flower-bloom">
                  <g className="pa-flower-spin">
                    {[0, 60, 120, 180, 240, 300].map((deg) => (
                      <ellipse
                        key={deg}
                        cx="200"
                        cy="81"
                        rx="9.5"
                        ry="16"
                        fill="url(#petalGrad)"
                        transform={`rotate(${deg} 200 96)`}
                      />
                    ))}
                  </g>
                  <circle cx="200" cy="96" r="7.5" fill="var(--pa-flower-center)" />
                  <circle cx="198" cy="94" r="2.2" fill="rgba(255,255,255,0.65)" />
                </g>
              </g>
            </g>

            {/* Ceramic Pot (slides up with bounce on load) */}
            <g className="pa-pot-group">
              <path d="M 142 350 L 258 350 L 242 434 Q 240 442 230 442 L 170 442 Q 160 442 158 434 Z" fill="url(#potGrad)" />
              {/* Green decorative band */}
              <path d="M 146 372 L 254 372 L 251 390 L 149 390 Z" fill="var(--pa-pot-band)" />
              {/* White highlight stripe */}
              <path d="M 164 358 L 172 434" stroke="rgba(255,255,255,0.48)" strokeWidth="6" strokeLinecap="round" />
              {/* Pot rim & dark soil */}
              <rect x="134" y="338" width="132" height="16" rx="8" fill="url(#potGrad)" />
              <ellipse cx="200" cy="342" rx="56" ry="7" fill="var(--pa-soil)" />
            </g>

            {/* Falling water droplets */}
            {DROPS.map((dr, i) => (
              <path
                key={i}
                className="pa-drop"
                style={{ '--dd': dr.dd }}
                d={`M ${dr.x} ${dr.y} C ${dr.x - 4} ${dr.y + 7} ${dr.x - 4} ${dr.y + 12} ${dr.x} ${dr.y + 12} C ${dr.x + 4} ${dr.y + 12} ${dr.x + 4} ${dr.y + 7} ${dr.x} ${dr.y} Z`}
                fill="var(--pa-drop)"
              />
            ))}

            {/* 4-point yellow sparkles */}
            {SPARKLES.map((sp, i) => (
              <path
                key={i}
                className="pa-sparkle"
                style={{ '--td': sp.td, '--tdel': sp.tdel }}
                transform={`translate(${sp.x}, ${sp.y}) scale(${sp.s})`}
                d="M 0 -9 Q 1.5 -1.5 9 0 Q 1.5 1.5 0 9 Q -1.5 1.5 -9 0 Q -1.5 -1.5 0 -9 Z"
                fill="var(--pa-sparkle)"
              />
            ))}
          </svg>
        </div>

        {/* Pink Butterfly (figure-8 flight) */}
        <div
          ref={butterflyRef}
          className={`pa-butterfly-wrap${butterflyVisible ? ' is-visible' : ''}`}
          aria-hidden="true"
        >
          <svg viewBox="0 0 34 30" width="34" height="30">
            <g className="pa-wing-left">
              <ellipse cx="10" cy="11" rx="8" ry="6" fill="#f48fb1" transform="rotate(-20 10 11)" />
              <ellipse cx="11" cy="20" rx="5.5" ry="4.5" fill="#f8bbd0" transform="rotate(15 11 20)" />
            </g>
            <g className="pa-wing-right">
              <ellipse cx="24" cy="11" rx="8" ry="6" fill="#f48fb1" transform="rotate(20 24 11)" />
              <ellipse cx="23" cy="20" rx="5.5" ry="4.5" fill="#f8bbd0" transform="rotate(-15 23 20)" />
            </g>
            <rect x="16" y="8" width="2" height="14" rx="1" fill="#4a2c38" />
          </svg>
        </div>
      </div>

      <p className="pa-hint">Tap the plant to water it</p>
    </div>
  )
}
