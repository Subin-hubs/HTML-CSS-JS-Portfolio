import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'

// Milliseconds of animation time. Each step ends with a 150ms pause.
const DRAWN = 1000
const RISE = 1150
const RISEN = 1950
const OPEN = 2100
const OPENED = 3200
const LEAVE = 3350
// The screen comes on 200ms after the lid is fully open.
const LIGHT = OPENED + 200
const LIT = LIGHT + 200
const GLIDE = 700
const SKIP_GLIDE = 350
// Wall-clock limit on waiting for slow assets.
const MAX_WAIT = 5000
// Longest wait for the page to finish mounting before the pen starts.
const PATIENCE = 400
// A stalled frame advances the animation by no more than this, so nothing snaps.
const MAX_STEP = 100
// The staggered reveal in index.css outlives the glide; keep its rules until it ends.
const REVEAL = 1400
const LID_DEPTH = 460 / 666
// Wall-clock length of the whole sequence on phones.
const PHONE_TOTAL = 3000
const FONTS = ['400 1em "Bricolage Grotesque"', '600 1em "Bricolage Grotesque"', '700 1em "Bricolage Grotesque"', '400 1em Caveat']
const IMAGES = ['laptop-base.webp', 'desk-phone.webp']
// Pen strokes in writing order, with the share of the drawing time each one takes.
const STROKES = [
  { d: 'M80 40C72 23 42 23 38 45C34 68 77 71 75 97C73 123 36 128 23 108', from: 0, to: .3 },
  { d: 'M98 77C93 97 92 118 106 118C120 118 129 97 132 78C129 97 129 114 142 116', from: .33, to: .52 },
  { d: 'M170 25C162 58 157 92 156 117C161 93 177 78 189 86C203 96 191 120 173 120C164 120 158 116 156 109', from: .55, to: .76 },
  { d: 'M217 79C213 95 212 113 223 117', from: .78, to: .84 },
  { d: 'M246 80C245 94 243 106 242 118C247 96 259 77 271 82C283 88 270 115 290 116', from: .85, to: .94 },
  { d: 'M222 54L223 56', from: .95, to: .98 },
]
const LAPTOP_VARS = ['--laptop-x', '--laptop-y', '--laptop-scale', '--lid-angle', '--lid-perspective', '--lid-word-size', '--lid-signature', '--lid-sweep', '--lid-glint', '--screen-dim']

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
const span = (t: number, from: number, to: number) => clamp01((t - from) / (to - from))
const mix = (from: number, to: number, p: number) => from + (to - from) * p
/** cubic-bezier(.65, 0, .35, 1) */
function ease(p: number) {
  if (p <= 0 || p >= 1) return clamp01(p)
  let lo = 0, hi = 1
  for (let i = 0; i < 16; i++) {
    const t = (lo + hi) / 2, u = 1 - t
    if (3 * u * u * t * .65 + 3 * u * t * t * .35 + t ** 3 < p) lo = t
    else hi = t
  }
  const t = (lo + hi) / 2
  return 3 * (1 - t) * t * t + t ** 3
}

/**
 * Plays on every page load. On Home it drives the hero's own laptop, so the landing is exact.
 * Elsewhere pass a `laptop` to animate; the whole layer then slides up to uncover the page.
 */
export default function Preloader({ laptop: ownLaptop, onDone }: { laptop?: ReactNode; onDone: () => void }) {
  const layer = useRef<HTMLDivElement>(null)
  const signature = useRef<SVGSVGElement>(null)
  const counter = useRef<HTMLSpanElement>(null)
  const line = useRef<HTMLDivElement>(null)
  const edges = useRef<HTMLDivElement>(null)
  const done = useRef(onDone)
  done.current = onDone

  useLayoutEffect(() => {
    const root = document.documentElement
    const overlay = layer.current
    const own = overlay?.querySelector<HTMLElement>('[data-layer="Laptop"]')
    const stage = own ? null : document.getElementById('scene-01')
    const laptop = own ?? stage?.querySelector<HTMLElement>('[data-layer="Laptop"]')
    const frame = laptop?.parentElement
    if (!overlay || !signature.current || !counter.current || !line.current || !edges.current || !laptop || !frame) { done.current(); return }

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      overlay.style.background = '#ececea'
      // The Web Animations API is not shortened by the reduced-motion rule in index.css.
      const fade = overlay.animate({ opacity: [1, 0] }, { duration: 400, easing: 'ease-in-out', fill: 'forwards' })
      const end = () => done.current()
      fade.onfinish = end
      window.addEventListener('keydown', end)
      overlay.addEventListener('click', end)
      return () => { fade.cancel(); window.removeEventListener('keydown', end); overlay.removeEventListener('click', end) }
    }

    let alive = true
    let raf = 0, timer = 0
    let first = 0, last = 0, started = false
    let t = 0, glideFrom = -1, glideStart = 0, glideTime = GLIDE, skipped = false, hurried = false
    let ready = 0
    // Off Home the layer slides away with the laptop on it, so wait for the screen to come on first.
    const leaveAt = own ? LIT : LEAVE
    const phone = matchMedia('(max-width: 767px)').matches
    // Animation milliseconds per real millisecond.
    const pace = phone ? (leaveAt + (own ? GLIDE : REVEAL)) / PHONE_TOTAL : 1
    const strokes = Array.from(signature.current.querySelectorAll('path'))

    const settled = () => { ready += 1 }
    FONTS.forEach(font => document.fonts.load(font).then(settled, settled))
    IMAGES.forEach(name => {
      const image = new Image()
      image.onload = image.onerror = settled
      image.src = `${import.meta.env.BASE_URL}${name}`
    })

    const release = () => {
      root.style.overflow = ''
      root.style.scrollbarGutter = ''
      if (!phone) root.style.removeProperty('--intro-pace')
      if (stage) {
        history.scrollRestoration = 'auto'
        stage.style.overflow = ''
        stage.style.removeProperty('--intro-mask')
      }
      laptop.style.opacity = ''
      LAPTOP_VARS.forEach(name => laptop.style.removeProperty(name))
      overlay.style.display = 'none'
      window.removeEventListener('keydown', skip)
      window.dispatchEvent(new Event('grid-scene'))
    }

    function skip() { skipped = true }

    function paint(now: number) {
      first ||= now
      const dt = now - (last || now)
      const quiet = last > 0 && dt < 40
      last = now
      // Mounting the page blocks the first frames, so draw after them.
      if (!started) {
        if (!quiet && !skipped && now - first < PATIENCE) { raf = requestAnimationFrame(paint); return }
        started = true
      } else t += Math.min(dt, MAX_STEP) * pace

      const loaded = ready === FONTS.length + IMAGES.length || now - first >= MAX_WAIT
      // Slow assets hold the open laptop in the center.
      if (glideFrom < 0 && (skipped || (loaded && t >= leaveAt))) {
        glideFrom = t
        hurried = skipped
        glideStart = t
        if (hurried) glideTime = SKIP_GLIDE
        if (hurried || phone) root.style.setProperty('--intro-pace', String((hurried ? .5 : 1) / pace))
        if (stage) root.dataset.intro = 'reveal'
      }
      const gliding = glideFrom >= 0
      // Skipping freezes the pose and glides home from there.
      const at = hurried ? glideFrom : t
      const glide = gliding ? clamp01((t - glideStart) / glideTime) : 0
      const land = ease(glide)
      const leave = 1 - ease(clamp01(glide * 2))

      const drawn = ease(span(at, 0, DRAWN))
      strokes.forEach((stroke, i) => {
        const p = span(drawn, STROKES[i].from, STROKES[i].to)
        stroke.style.visibility = p ? 'visible' : 'hidden'
        stroke.style.strokeDashoffset = String(1 - p)
      })
      const gone = ease(span(at, RISE, RISE + 350))
      signature.current!.style.opacity = String((1 - gone) * leave)
      signature.current!.style.transform = `scale(${1 - .45 * gone})`

      const share = Math.min(span(at, 0, leaveAt), loaded ? 1 : .99)
      counter.current!.textContent = String(Math.floor(share * 100)).padStart(3, '0')
      line.current!.style.transform = `scaleX(${share})`
      edges.current!.style.opacity = String(ease(span(at, 0, 300)) * leave)

      if (own && gliding) {
        overlay!.style.transform = `translateY(${-100 * land}%)`
      } else {
        // Same hinge geometry as the scroll effect in Hero: 0 is open (-68deg), 1 is closed (-180deg).
        const rise = ease(span(at, RISE, RISEN))
        const close = 1 - ease(span(at, OPEN, OPENED))
        const box = frame!.getBoundingClientRect()
        const scale = Math.min(innerWidth * (phone ? .75 : .7), innerHeight * .72, 560) / box.width
        const angle = -68 - 112 * close
        const radians = angle * Math.PI / 180
        const lidTop = Math.min(0, -box.width * LID_DEPTH * Math.cos(radians) / (1 + LID_DEPTH * Math.sin(radians) / 3.4))
        const hinge = (innerHeight - (box.width * LID_DEPTH + lidTop) * scale) / 2 + innerHeight * .22 * (1 - rise)
        const vars = {
          '--laptop-x': `${mix(innerWidth / 2 - box.left - box.width / 2, 0, land)}px`,
          '--laptop-y': `${mix(hinge - box.top - box.height * .31, 0, land)}px`,
          '--laptop-scale': mix(scale, 1, land),
          '--lid-angle': `${mix(angle, -68, land)}deg`,
          '--lid-perspective': `${box.width * 3.4}px`,
          '--lid-word-size': `${Math.max(22, box.width * .08)}px`,
          '--lid-signature': span(close, .85, 1),
          '--lid-sweep': `${-110 + 300 * close}%`,
          '--lid-glint': Math.sin(close * Math.PI) * .55,
          '--screen-dim': (1 - ease(span(at, LIGHT, LIT))) * (hurried ? 1 - land : 1),
        }
        for (const [name, value] of Object.entries(vars)) laptop!.style.setProperty(name, String(value))
        laptop!.style.opacity = String(mix(ease(span(at, RISE + 150, RISE + 550)), 1, land))
      }

      if (stage && scrollY && !gliding) window.scrollTo({ top: 0, behavior: 'instant' })
      if (stage && gliding) {
        stage.style.setProperty('--intro-mask', String(land))
        window.dispatchEvent(new Event('grid-scene'))
      }
      if (glide < 1) { raf = requestAnimationFrame(paint); return }
      release()
      if (!stage) { done.current(); return }
      timer = window.setTimeout(() => { delete root.dataset.intro; root.style.removeProperty('--intro-pace'); done.current() }, (REVEAL - glideTime) / pace)
    }

    root.style.overflow = 'hidden'
    // Keep the scrollbar's space so the page does not shift when scrolling returns.
    root.style.scrollbarGutter = 'stable'
    if (stage) {
      // A refresh halfway down Home still ends at the hero.
      history.scrollRestoration = 'manual'
      window.scrollTo({ top: 0, behavior: 'instant' })
      root.dataset.intro = 'hold'
      stage.style.overflow = 'visible'
      stage.style.setProperty('--intro-mask', '0')
    }
    laptop.style.opacity = '0'
    overlay.style.display = ''
    overlay.style.transform = ''
    window.addEventListener('keydown', skip)
    overlay.addEventListener('click', skip)
    raf = requestAnimationFrame(now => { if (alive) paint(now) })
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      overlay.removeEventListener('click', skip)
      delete root.dataset.intro
      release()
      root.style.removeProperty('--intro-pace')
    }
  }, [])

  return <div ref={layer} aria-hidden="true" className="fixed inset-0 z-[60] grid touch-none place-items-center text-[#111111]">
    {/* On its own compositor layer, so the moving laptop never repaints the dots. */}
    {ownLaptop && <div className="absolute inset-0 will-change-transform bg-[#ececea] bg-[radial-gradient(circle,rgb(17_17_17/.18)_.75px,transparent_1.25px)] bg-size-[28px_28px]" />}
    {ownLaptop && <div className="absolute top-1/2 left-1/2 aspect-square w-[min(70vw,72vh,560px)] max-md:w-[min(75vw,72vh)] -translate-1/2">{ownLaptop}</div>}
    <svg ref={signature} viewBox="0 0 312 144" className="relative w-[min(62vw,340px)] overflow-visible max-md:w-[60vw]" fill="none" stroke="#ff5a1f" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      {STROKES.map(({ d }) => <path key={d} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1} visibility="hidden" />)}
    </svg>
    <div ref={edges} className="absolute inset-0 opacity-0">
      <span ref={counter} className="site-label absolute right-5 bottom-5 leading-none tabular-nums md:right-8 md:bottom-8 lg:right-10 xl:right-14">000</span>
      <div ref={line} className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#111111]" />
    </div>
  </div>
}
