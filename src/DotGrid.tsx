import { useEffect, useRef } from 'react'

const STEP = 28
const HOVER = 160
const GLOW = 220
const RIPPLE_MS = 900
const clamp = (value: number) => Math.max(0, Math.min(1, value))
const smooth = (value: number) => {
  const t = clamp(value)
  return t * t * (3 - 2 * t)
}
type Point = { x: number; y: number }
type Ripple = Point & { start: number }
type Band = { top: number; bottom: number; color: string; theme: 'section' | 'dark' | 'light' }
type Dot = Point & { vx: number; vy: number; hot: number }

export default function DotGrid({ dark, route }: { dark: boolean; route: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    const backing = document.createElement('canvas')
    const cache = backing.getContext('2d')
    if (!canvas || !ctx || !cache) return

    const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const hero = document.getElementById('scene-01')
    const headline = hero?.querySelector('h1')
    const laptop = hero?.querySelector('[data-layer="Laptop"]')
    const tint = document.querySelector<HTMLElement>('[data-grid-tint]')
    const surface = canvas.parentElement
    const darkSections = Array.from(document.querySelectorAll('[data-grid-dark]'))
    const theme = getComputedStyle(canvas)
    const sectionPaper = theme.getPropertyValue('--dark-paper').trim()
    const sectionOpacity = Number(theme.getPropertyValue('--dark-section-grid-opacity'))
    let width = 0, height = 0, ratio = 1, cols = 0, rows = 0, offset = 0
    let phase = 0
    let raf = 0, lastFrame = 0, dirty = true, tintChanging = false
    let pointer: Point | null = null, glow: Point | null = null, pastGlow: Point | null = null, glowLevel = 0
    let ripples: Ripple[] = []
    let bands: Band[] = []
    let heroRect: DOMRect | undefined, titleRect: DOMRect | undefined, titleWeight = 0, maskWeight = 1
    let field: (Point & { radius: number; strength: number }) | null = null
    const dots = new Map<number, Dot>()
    const request = () => {
      if (!raf && !document.hidden) raf = requestAnimationFrame(draw)
    }
    const refresh = () => { dirty = true; request() }

    function layout() {
      const w = canvas!.clientWidth, h = canvas!.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (width !== w || height !== h || ratio !== dpr) {
        dots.clear()
        width = w; height = h; ratio = dpr
        canvas!.width = backing.width = Math.max(1, Math.round(w * ratio))
        canvas!.height = backing.height = Math.max(1, Math.round(h * ratio))
      }
      const travel = motion.matches ? Math.max(0, scrollY) * -.3 : 0
      const nextPhase = Math.floor(travel / STEP)
      const nextOffset = travel - nextPhase * STEP - STEP / 2
      if (phase !== nextPhase && dots.size) {
        const carry = [...dots]
        dots.clear()
        for (const [id, dot] of carry) {
          const row = Math.floor(id / cols) + nextPhase - phase
          if (row >= 0 && row < rows) dots.set(row * cols + id % cols, dot)
        }
      }
      phase = nextPhase
      offset = nextOffset
      cols = Math.ceil(width / STEP) + 1
      rows = Math.ceil(height / STEP) + 1
      heroRect = hero?.getBoundingClientRect()
      titleRect = headline?.getBoundingClientRect()
      titleWeight = Number(hero?.style.getPropertyValue('--hero-chrome') || 1)
      // The preloader starts on an even grid, then eases the hero's vignette in.
      maskWeight = Number(hero?.style.getPropertyValue('--intro-mask') || 1)
      const strength = motion.matches ? Number(hero?.style.getPropertyValue('--grid-pull') || 0) : 0
      const device = strength ? laptop?.getBoundingClientRect() : undefined
      field = device && heroRect && heroRect.bottom > 0
        ? { x: device.left + device.width / 2, y: device.top + device.height / 2, radius: Math.max(220, device.width * .82), strength }
        : null
      bands = []
      const addBand = (element: Element, color: string, theme: Band['theme']) => {
        const box = element.getBoundingClientRect()
        if (box.top < height && box.bottom > 0) bands.push({ top: box.top, bottom: box.bottom, color, theme })
      }
      if (tint) addBand(tint, getComputedStyle(tint).backgroundColor, dark ? tint.hasAttribute('data-grid-deep') ? 'section' : 'dark' : 'light')
      darkSections.forEach(section => addBand(section, sectionPaper, 'section'))
    }

    const mask = (x: number, y: number) => 1 - (1 - heroMask(x, y)) * maskWeight
    function heroMask(x: number, y: number) {
      if (!heroRect || y < heroRect.top - 60 || y > heroRect.bottom + 60) return 1
      const edgeY = Math.min(y - heroRect.top, heroRect.bottom - y)
      const edgeFade = .64 * (1 - smooth(Math.abs(edgeY) / (edgeY < 0 ? 60 : 100)))
      const radial = Math.hypot((x - width / 2) / (width * .55), (y - heroRect.top - heroRect.height / 2) / (heroRect.height * .62))
      const vignette = 1 - Math.max(edgeFade, smooth(edgeY / 80) * .72 * smooth((radial - .62) / .48))
      if (!titleRect || !titleWeight) return vignette
      const tx = (x - titleRect.left - titleRect.width / 2) / (titleRect.width * .59 + 16)
      const ty = (y - titleRect.top - titleRect.height / 2) / (titleRect.height * .74 + 23)
      return vignette * (1 - .83 * titleWeight * (1 - smooth((Math.hypot(tx, ty) - .4) / .65)))
    }

    function paintBands(context: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
      for (const band of bands) {
        const top = Math.max(y, band.top), end = Math.min(y + h, band.bottom)
        if (end <= top) continue
        context.fillStyle = band.color
        context.fillRect(x, top, w, end - top)
      }
    }

    const toneAt = (y: number) => bands.find(b => b.top <= y && b.bottom > y)?.theme ?? (dark ? 'dark' : 'light')
    const baseOpacity = (tone: Band['theme']) => tone === 'section' ? sectionOpacity : tone === 'dark' ? .14 : .18

    function paintDot(context: CanvasRenderingContext2D, x: number, y: number, dx = 0, dy = 0, hot = 0) {
      const tone = toneAt(y)
      const base = tone === 'light' ? 17 : 255
      const alpha = baseOpacity(tone) + hot * (tone === 'section' ? 0 : .66)
      context.fillStyle = `rgba(${base},${base},${base},${alpha * mask(x, y)})`
      context.beginPath()
      context.arc(x + dx, y + dy, .75 + hot * 1.25, 0, Math.PI * 2)
      context.fill()
    }

    function paintBase(context: CanvasRenderingContext2D) {
      // Batch the static circles by shade rather than issuing a fill for each dot on scroll.
      const paths = new Map<string, Path2D>()
      for (let row = 0; row < rows; row++) {
        const y = row * STEP + offset
        const tone = toneAt(y)
        const color = tone === 'light' ? '17,17,17' : '255,255,255'
        for (let col = 0; col < cols; col++) {
          const x = col * STEP + STEP / 2
          const shade = Math.round(mask(x, y) * 48)
          if (!shade) continue
          const fill = `rgba(${color},${shade * baseOpacity(tone) / 48})`
          let path = paths.get(fill)
          if (!path) { path = new Path2D(); paths.set(fill, path) }
          path.moveTo(x + .75, y)
          path.arc(x, y, .75, 0, Math.PI * 2)
        }
      }
      for (const [fill, path] of paths) {
        context.fillStyle = fill
        context.fill(path)
      }
    }

    function restore(x: number, y: number, w: number, h: number) {
      const left = Math.max(0, Math.floor(x * ratio)), top = Math.max(0, Math.floor(y * ratio))
      const right = Math.min(backing.width, Math.ceil((x + w) * ratio)), bottom = Math.min(backing.height, Math.ceil((y + h) * ratio))
      if (right <= left || bottom <= top) return
      ctx!.clearRect(left, top, right - left, bottom - top)
      ctx!.drawImage(backing, left, top, right - left, bottom - top, left, top, right - left, bottom - top)
    }

    function draw(now: number) {
      raf = 0
      if (document.hidden) return
      const dt = lastFrame ? Math.min(2, (now - lastFrame) / (1000 / 60)) : 1
      lastFrame = now
      ctx!.setTransform(1, 0, 0, 1, 0, 0)
      if (dirty || tintChanging) {
        layout()
        ctx!.setTransform(1, 0, 0, 1, 0, 0)
        cache!.setTransform(ratio, 0, 0, ratio, 0, 0)
        cache!.clearRect(0, 0, width, height)
        paintBands(cache!, 0, 0, width, height)
        paintBase(cache!)
        restore(0, 0, width, height)
        if (surface && !surface.hasAttribute('data-grid-ready')) surface.setAttribute('data-grid-ready', '')
        dirty = false
      } else {
        if (pastGlow) restore(pastGlow.x - GLOW, pastGlow.y - GLOW, GLOW * 2, GLOW * 2)
        for (const id of dots.keys()) restore((id % cols) * STEP + STEP / 2 - 13, Math.floor(id / cols) * STEP + offset - 13, 26, 26)
      }
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
      if (!motion.matches) return

      ripples = ripples.filter(ripple => now - ripple.start < RIPPLE_MS)
      const rings = ripples.map(ripple => {
        const progress = clamp((now - ripple.start) / RIPPLE_MS)
        return { ...ripple, radius: progress * (Math.hypot(width, height) * .7), power: (1 - progress) ** 1.4 }
      })
      const active = new Set(dots.keys())
      // Enumerate only lattice cells intersecting each disc or ripple annulus.
      const cells = ({ x, y }: Point, outer: number, inner = 0) => {
        for (let row = Math.max(0, Math.ceil((y - outer - offset) / STEP)); row < rows && row * STEP + offset <= y + outer; row++) {
          const dy = row * STEP + offset - y
          const outerX = Math.sqrt(Math.max(0, outer * outer - dy * dy))
          const innerX = Math.sqrt(Math.max(0, inner * inner - dy * dy))
          const add = (from: number, to: number) => {
            for (let col = Math.max(0, Math.ceil((from - STEP / 2) / STEP)); col < cols && col * STEP + STEP / 2 <= to; col++) active.add(row * cols + col)
          }
          if (innerX) { add(x - outerX, x - innerX); add(x + innerX, x + outerX) }
          else add(x - outerX, x + outerX)
        }
      }
      if (pointer) cells(pointer, HOVER)
      if (field) cells(field, field.radius)
      rings.forEach(ring => cells(ring, ring.radius + 34, Math.max(0, ring.radius - 34)))
      let settling = false
      for (const id of active) {
        const x = (id % cols) * STEP + STEP / 2, y = Math.floor(id / cols) * STEP + offset
        let targetX = 0, targetY = 0, targetHot = 0, rippleHot = 0
        if (pointer) {
          const dx = x - pointer.x, dy = y - pointer.y
          const distance = Math.hypot(dx, dy)
          targetHot = smooth(1 - distance / HOVER)
          const push = (6 * targetHot) / Math.max(distance, .001)
          targetX = dx * push; targetY = dy * push
        }
        if (field) {
          const dx = field.x - x, dy = field.y - y
          const distance = Math.hypot(dx, dy)
          const pull = 5 * field.strength * smooth(1 - distance / field.radius) / Math.max(distance, .001)
          targetX += dx * pull; targetY += dy * pull
        }
        for (const ring of rings) {
          const distance = Math.abs(Math.hypot(x - ring.x, y - ring.y) - ring.radius)
          rippleHot = Math.max(rippleHot, smooth(1 - distance / 34) * ring.power)
        }
        if (!dots.has(id) && !targetX && !targetY && !targetHot && !rippleHot) continue
        const dot = dots.get(id) ?? { x: 0, y: 0, vx: 0, vy: 0, hot: 0 }
        // Damped spring for displacement; interpolate color and size separately.
        const step = dt / 2
        for (let i = 0; i < 2; i++) {
          dot.vx = (dot.vx + (targetX - dot.x) * .15 * step) * .70 ** step
          dot.vy = (dot.vy + (targetY - dot.y) * .15 * step) * .70 ** step
          dot.x += dot.vx * step; dot.y += dot.vy * step
        }
        dot.hot += (targetHot - dot.hot) * (1 - .78 ** dt)
        const moving = Math.abs(dot.x - targetX) + Math.abs(dot.y - targetY) + Math.abs(dot.vx) + Math.abs(dot.vy) > .025 || Math.abs(dot.hot - targetHot) > .006
        settling ||= moving
        if (!moving) { dot.x = targetX; dot.y = targetY; dot.hot = targetHot; dot.vx = dot.vy = 0 }
        const hot = Math.max(dot.hot, rippleHot)
        if (!dot.x && !dot.y && !hot) { dots.delete(id); continue }
        dots.set(id, dot)
        ctx!.clearRect(x - 2, y - 2, 4, 4)
        paintBands(ctx!, x - 2, y - 2, 4, 4)
        const length = Math.hypot(dot.x, dot.y)
        const limit = Math.min(1, 9 / (length || 1))
        paintDot(ctx!, x, y, dot.x * limit, dot.y * limit, hot)
      }

      if (pointer) {
        glow ??= { ...pointer }
        const follow = 1 - .88 ** dt
        glow.x += (pointer.x - glow.x) * follow
        glow.y += (pointer.y - glow.y) * follow
        settling ||= Math.abs(pointer.x - glow.x) + Math.abs(pointer.y - glow.y) > .5
      }
      glowLevel += ((pointer ? 1 : 0) - glowLevel) * (1 - .88 ** dt)
      if (glow && glowLevel > .003) {
        const { x, y } = glow
        const gradient = ctx!.createRadialGradient(x, y, 0, x, y, GLOW)
        const tone = toneAt(y) === 'light' ? 17 : 255
        gradient.addColorStop(0, `rgba(${tone},${tone},${tone},${.06 * glowLevel * mask(x, y)})`)
        gradient.addColorStop(1, `rgba(${tone},${tone},${tone},0)`)
        ctx!.fillStyle = gradient
        ctx!.fillRect(x - GLOW, y - GLOW, GLOW * 2, GLOW * 2)
        pastGlow = { ...glow }
        settling ||= pointer ? glowLevel < .994 : glowLevel > .003
      } else { pastGlow = null; if (!pointer) glow = null }
      if (settling || rings.length || tintChanging) request()
      else lastFrame = 0
    }

    const leave = () => { pointer = null; request() }
    const move = (event: PointerEvent) => {
      if (!motion.matches || event.pointerType !== 'mouse') return
      pointer = { x: event.clientX, y: event.clientY }
      request()
    }
    const click = (event: MouseEvent) => {
      if (!motion.matches || event.detail === 0 || ('pointerType' in event && event.pointerType !== 'mouse')) return
      ripples = [...ripples.slice(-2), { x: event.clientX, y: event.clientY, start: performance.now() }]
      request()
    }
    const reset = () => {
      cancelAnimationFrame(raf); raf = 0; lastFrame = 0
      pointer = glow = pastGlow = null; glowLevel = 0; ripples = []; dots.clear()
      refresh()
    }
    const tintMotion = (event: TransitionEvent) => {
      if (event.target !== tint || event.propertyName !== 'background-color') return
      tintChanging = event.type === 'transitionrun'
      refresh()
    }
    const resize = new ResizeObserver(refresh)
    resize.observe(canvas)
    if (hero) resize.observe(hero)
    if (headline) resize.observe(headline)
    if (tint) resize.observe(tint)
    window.addEventListener('scroll', refresh, { passive: true })
    window.addEventListener('resize', refresh)
    window.addEventListener('grid-scene', refresh)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('click', click, { passive: true, capture: true })
    window.addEventListener('blur', leave)
    document.documentElement.addEventListener('pointerleave', leave)
    document.addEventListener('visibilitychange', reset)
    document.addEventListener('transitionrun', tintMotion)
    document.addEventListener('transitionend', tintMotion)
    document.addEventListener('transitioncancel', tintMotion)
    motion.addEventListener('change', reset)
    refresh()
    return () => {
      cancelAnimationFrame(raf)
      surface?.removeAttribute('data-grid-ready')
      resize.disconnect()
      window.removeEventListener('scroll', refresh)
      window.removeEventListener('resize', refresh)
      window.removeEventListener('grid-scene', refresh)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('click', click, true)
      window.removeEventListener('blur', leave)
      document.documentElement.removeEventListener('pointerleave', leave)
      document.removeEventListener('visibilitychange', reset)
      document.removeEventListener('transitionrun', tintMotion)
      document.removeEventListener('transitionend', tintMotion)
      document.removeEventListener('transitioncancel', tintMotion)
      motion.removeEventListener('change', reset)
    }
  }, [dark, route])

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 size-full" />
}
