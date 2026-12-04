import { useEffect, useRef } from 'react'

export default function LeafCursor() {
  const wrapRef = useRef(null)
  const leafRef = useRef(null)
  const ringRef = useRef(null)
  const trailRef = useRef(null)

  useEffect(() => {
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!finePointer || reducedMotion) return undefined

    const root = document.documentElement
    root.classList.add('has-leaf-cursor')

    let targetX = -100
    let targetY = -100
    let curX = -100
    let curY = -100
    let prevX = -100
    let prevY = -100
    let visible = false
    let hovering = false
    let pressing = false
    let lastTrailTime = 0
    let rafId = 0

    const spawnTrail = (x, y) => {
      const layer = trailRef.current
      if (!layer) return
      const dot = document.createElement('span')
      dot.className = 'leaf-trail-dot'
      const ox = (Math.random() - 0.5) * 10
      const oy = (Math.random() - 0.5) * 10
      dot.style.left = `${x + 12 + ox}px`
      dot.style.top = `${y + 14 + oy}px`
      layer.appendChild(dot)
      setTimeout(() => dot.remove(), 650)
    }

    const onMove = (e) => {
      targetX = e.clientX
      targetY = e.clientY
      if (!visible) {
        curX = targetX
        curY = targetY
        prevX = targetX
        prevY = targetY
        visible = true
        if (wrapRef.current) wrapRef.current.style.opacity = '1'
      }

      const now = performance.now()
      if (now - lastTrailTime > 38) {
        lastTrailTime = now
        spawnTrail(targetX, targetY)
      }

      const el = e.target
      const isInteractive = Boolean(
        el?.closest?.('a, button, [role="button"], input, select, textarea, label, .card, .cat')
      )
      if (isInteractive !== hovering) {
        hovering = isInteractive
        wrapRef.current?.classList.toggle('is-hover', hovering)
      }
    }

    const onDown = () => {
      pressing = true
      wrapRef.current?.classList.add('is-press')
      if (ringRef.current) {
        ringRef.current.classList.remove('is-ripple')
        void ringRef.current.offsetWidth
        ringRef.current.classList.add('is-ripple')
      }
    }

    const onUp = () => {
      pressing = false
      wrapRef.current?.classList.remove('is-press')
    }

    const onLeave = () => {
      visible = false
      if (wrapRef.current) wrapRef.current.style.opacity = '0'
    }

    const tick = () => {
      rafId = requestAnimationFrame(tick)
      if (!visible || !wrapRef.current || !leafRef.current) return

      curX += (targetX - curX) * 0.32
      curY += (targetY - curY) * 0.32
      const vx = curX - prevX
      const vy = curY - prevY
      prevX = curX
      prevY = curY

      const tilt = Math.max(-22, Math.min(22, vx * 1.4 - vy * 0.3))
      const scale = pressing ? 0.84 : hovering ? 1.18 : 1

      wrapRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`
      leafRef.current.style.transform = `rotate(${tilt}deg) scale(${scale})`
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('mousedown', onDown)
    window.addEventListener('mouseup', onUp)
    document.addEventListener('mouseleave', onLeave)
    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      root.classList.remove('has-leaf-cursor')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mousedown', onDown)
      window.removeEventListener('mouseup', onUp)
      document.removeEventListener('mouseleave', onLeave)
    }
  }, [])

  return (
    <>
      <div ref={trailRef} className="leaf-trail-layer" aria-hidden="true" />
      <div ref={wrapRef} className="leaf-cursor" aria-hidden="true">
        <span ref={ringRef} className="leaf-cursor-ring" />
        <img ref={leafRef} src="/leaf-cursor.png" alt="" className="leaf-cursor-img" />
      </div>
    </>
  )
}
