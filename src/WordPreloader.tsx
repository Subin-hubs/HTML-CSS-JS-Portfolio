// The word-cycling preloader (words + laptop sketch), kept so it can be switched back on.
// To restore it:
//   1. Uncomment everything below the line here and in LaptopSketch.tsx, and delete both `export {}` lines.
//   2. In App.tsx, swap the two lines marked "Word preloader" with the active ones next to them.
//   3. In index.css, swap the block marked "Word preloader" with the active one above it, and add
//      `&family=Anek+Devanagari:wght@700` to the Google Fonts import for the Nepali word.
export {}
// ----------------------------------------------------------------------------
// import { useLayoutEffect, useRef } from 'react'
// import type { ReactNode } from 'react'
// import LaptopSketch, { sketchParts } from './LaptopSketch'
//
// // Every word but the last draws the matching entry of sketchParts.
// const WORDS = ['नमस्ते', 'Hello', 'Apps', 'Websites', 'Interfaces', 'Ideas', 'made with care.']
// const LAST = WORDS.length - 1
// // Milliseconds of animation time.
// const BEAT = 600
// const ROLL = 450
// const FINAL = LAST * BEAT
// const NOTE = FINAL + 430
// const LAND = FINAL + 800
// const GLIDE = 700
// // When the cursor on the sketched screen blinks: after Apps, Interfaces and Ideas.
// const BLINKS = [2, 4, 5].flatMap(word => [word * BEAT + 180, word * BEAT + 420])
// const BLINK = 130
// const SKIP = 350
// // Wall-clock limit on waiting for slow assets.
// const MAX_WAIT = 5000
// // Longest wait for the headline font and the page mount before the first word.
// const PATIENCE = 800
// // A stalled frame advances the animation by no more than this, so nothing snaps.
// const MAX_STEP = 100
// // The staggered reveal in index.css outlives the glide; keep its rules until it ends.
// const REVEAL = 1050
// const WORD_FONTS = [['700 1em "Anek Devanagari"', WORDS[0]], ['700 1em "Bricolage Grotesque"', WORDS[1]]]
// const FONTS = ['400 1em "Bricolage Grotesque"', '600 1em "Bricolage Grotesque"', '400 1em Caveat']
// const IMAGES = ['laptop-base.webp', 'desk-phone.webp']
//
// const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
// const span = (t: number, from: number, to: number) => clamp01((t - from) / (to - from))
// const mix = (from: number, to: number, p: number) => from + (to - from) * p
// /** cubic-bezier(.65, 0, .35, 1) */
// function ease(p: number) {
//   if (p <= 0 || p >= 1) return clamp01(p)
//   let lo = 0, hi = 1
//   for (let i = 0; i < 16; i++) {
//     const t = (lo + hi) / 2, u = 1 - t
//     if (3 * u * u * t * .65 + 3 * u * t * t * .35 + t ** 3 < p) lo = t
//     else hi = t
//   }
//   const t = (lo + hi) / 2
//   return 3 * (1 - t) * t * t + t ** 3
// }
// /** Boxes of each space-separated word inside an element, even where the line wraps. */
// function wordBoxes(element: Element) {
//   const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
//   const boxes: DOMRect[] = []
//   for (let node = walker.nextNode(); node; node = walker.nextNode()) {
//     for (const match of (node.textContent ?? '').matchAll(/\S+/g)) {
//       const range = document.createRange()
//       range.setStart(node, match.index)
//       range.setEnd(node, match.index + match[0].length)
//       boxes.push(range.getBoundingClientRect())
//     }
//   }
//   return boxes
// }
//
// /**
//  * Plays on every page load. On Home the last words travel into the headline
//  * and the laptop sketch becomes the hero laptop. `laptop` is a second copy of that laptop, so the hand-over is exact.
//  * On the other pages there is nothing to land on, so the whole layer slides up instead.
//  */
// export default function Preloader({ laptop, onDone }: { laptop: ReactNode; onDone: () => void }) {
//   const overlay = useRef<HTMLDivElement>(null)
//   const layer = useRef<HTMLDivElement>(null)
//   const edges = useRef<HTMLDivElement>(null)
//   const reel = useRef<HTMLDivElement>(null)
//   const device = useRef<HTMLDivElement>(null)
//   const note = useRef<HTMLDivElement>(null)
//   const counter = useRef<HTMLSpanElement>(null)
//   const line = useRef<HTMLDivElement>(null)
//   const done = useRef(onDone)
//   done.current = onDone
//
//   useLayoutEffect(() => {
//     const root = document.documentElement
//     const cover = overlay.current!, gray = layer.current!, rim = edges.current!, frame = reel.current!, aside = note.current!, body = device.current!
//     const words = Array.from(frame.children) as HTMLElement[]
//     const parts = Array.from(words[LAST].querySelectorAll<HTMLElement>('[data-part]'))
//     const strokes = Array.from(aside.querySelectorAll('path'))
//     const script = aside.querySelector<HTMLElement>('[data-script]')!
//     const landing = document.querySelector<HTMLElement>('#scene-01 .intro-land > span')
//     const heroLaptop = document.querySelector<HTMLElement>('#scene-01 [data-layer="Laptop"]')
//     const sketch = body.querySelector<SVGSVGElement>('[data-sketch]')!
//     const lines = sketch.querySelector<SVGGElement>('[data-lines]')!
//     const caret = sketch.querySelector<SVGPathElement>('[data-caret]')!
//     const copy = body.querySelector<HTMLElement>('[data-layer="Laptop"]')!
//     const pens = Array.from(sketch.querySelectorAll<SVGPathElement>('[data-stroke]'))
//     const plan = sketchParts.flatMap((part, word) => part.map(stroke => ({ ...stroke, word })))
//     const drawn = plan.map(() => -1)
//     const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
//     // StrictMode runs this effect twice, so begin from a clean slate.
//     cover.style.cssText = gray.style.cssText = rim.style.cssText = ''
//     parts.forEach(part => { part.style.transform = '' })
//
//     /** `go` is the way to the hero, `solid` the cross-fade to the real laptop, `light` its screen. */
//     function placeLaptop(go: number, solid: number, light: number) {
//       const wide = innerWidth >= 1024 && !reduced
//       const middle = cover.clientHeight / 2
//       const under = middle + parseFloat(getComputedStyle(frame).fontSize) * .65 + 52
//       // The laptop's outline is 1.232 frames wide and 1.01 tall.
//       const size = wide
//         ? Math.min(innerHeight * .6 / 1.01, innerWidth * .6 / 1.232)
//         : Math.max(80, Math.min(innerWidth * .8 / 1.232, (cover.clientHeight - under - 72) / 1.01))
//       const x = (cover.clientWidth - size) / 2
//       const y = wide ? middle + innerHeight * .045 - size * .495 : under + size * .01
//       const target = heroLaptop?.parentElement?.getBoundingClientRect() ?? new DOMRect(x, y, size, size)
//       const shown = mix(size, target.width, go)
//       // Laid out at its landing size, so it ends with no scaling at all.
//       body.style.left = `${target.left}px`
//       body.style.top = `${target.top}px`
//       body.style.width = body.style.height = `${target.width}px`
//       body.style.transform = go === 1 ? 'none' : `translate(${mix(x, target.left, go) - target.left}px, ${mix(y, target.top, go) - target.top}px) scale(${shown / target.width})`
//       body.style.setProperty('--lid-perspective', `${target.width * 3.4}px`)
//       body.style.setProperty('--screen-dim', String(1 - light))
//       sketch.style.strokeWidth = String(150 / shown)
//       sketch.style.opacity = String(1 - solid)
//       copy.style.opacity = String(solid)
//     }
//     function paintSketch() {
//       plan.forEach(({ word, from, to }, i) => {
//         const p = span(ease(span(t, word * BEAT, word * BEAT + ROLL)), from, to)
//         if (p === drawn[i]) return
//         drawn[i] = p
//         const pen = pens[i].style
//         pen.visibility = p ? 'visible' : 'hidden'
//         pen.strokeDasharray = p === 1 ? 'none' : '1 1'
//         pen.strokeDashoffset = String(1 - p)
//       })
//       lines.style.opacity = String(mix(.25, 1, ease(span(t, FINAL + ROLL, LAND - 40))))
//       caret.style.visibility = BLINKS.some(start => t >= start && t < start + BLINK) ? 'visible' : 'hidden'
//     }
//
//     if (reduced) {
//       placeLaptop(0, 1, 1)
//       words.forEach((word, i) => { word.style.visibility = i === LAST ? 'visible' : 'hidden' })
//       frame.style.width = `${words[LAST].offsetWidth}px`
//       rim.style.visibility = 'hidden'
//       // The Web Animations API is not shortened by the reduced-motion rule in index.css.
//       const fade = cover.animate({ opacity: [1, 0] }, { delay: 600, duration: 400, easing: 'ease-in-out', fill: 'forwards' })
//       const end = () => done.current()
//       fade.onfinish = end
//       window.addEventListener('keydown', end)
//       cover.addEventListener('click', end)
//       return () => { fade.cancel(); window.removeEventListener('keydown', end); cover.removeEventListener('click', end) }
//     }
//
//     let raf = 0, timer = 0
//     let first = 0, last = 0, started = false
//     let t = 0, leaveAt = -1, skipped = false
//     let ready = 0, fontReady = false
//     let origins: DOMRect[] = []
//
//     const settled = () => { ready += 1 }
//     const fontSettled = () => { fontReady = true; settled() }
//     Promise.all(WORD_FONTS.map(([font, text]) => document.fonts.load(font, text))).then(fontSettled, fontSettled)
//     FONTS.forEach(font => document.fonts.load(font).then(settled, settled))
//     IMAGES.forEach(name => {
//       const image = new Image()
//       image.onload = image.onerror = settled
//       image.src = `${import.meta.env.BASE_URL}${name}`
//     })
//     const assets = 1 + FONTS.length + IMAGES.length
//
//     function skip() { skipped = true }
//     function release() {
//       root.style.overflow = ''
//       root.style.scrollbarGutter = ''
//       if (landing) {
//         history.scrollRestoration = 'auto'
//         landing.style.visibility = ''
//         if (heroLaptop) heroLaptop.style.visibility = ''
//       }
//       cover.style.display = 'none'
//       window.removeEventListener('keydown', skip)
//     }
//
//     function leave() {
//       leaveAt = t
//       if (!landing) return
//       root.dataset.intro = skipped ? 'skip' : 'reveal'
//       if (skipped) {
//         landing.style.visibility = ''
//         if (heroLaptop) heroLaptop.style.visibility = ''
//         return
//       }
//       frame.style.clipPath = 'none'
//       words[LAST].style.transform = 'none'
//       origins = wordBoxes(words[LAST])
//     }
//
//     function paintLeave() {
//       const p = clamp01((t - leaveAt) / (skipped ? SKIP : GLIDE))
//       const e = ease(p)
//       if (!skipped) placeLaptop(landing ? e : 0, ease(span(p, .08, .5)), ease(span(p, .28, .62)))
//       if (!landing) cover.style.transform = `translateY(${-100 * e}%)`
//       else if (skipped) cover.style.opacity = String(1 - e)
//       else {
//         gray.style.opacity = rim.style.opacity = String(1 - ease(clamp01(p / .7)))
//         aside.style.opacity = String(1 - ease(clamp01(p / .35)))
//         const size = parseFloat(getComputedStyle(landing).fontSize) / parseFloat(getComputedStyle(frame).fontSize)
//         const targets = wordBoxes(landing)
//         targets.forEach((to, i) => {
//           const from = origins[i], part = parts[i]
//           if (!from || !part) return
//           const x = to.left + to.width / 2 - from.left - from.width / 2
//           const y = to.top + to.height / 2 - from.top - from.height / 2
//           // A word that wraps to the next line sets off a little later, so it passes under the others.
//           const go = to.top - targets[0].top > to.height / 2 ? ease(span(p, .22, 1)) : e
//           part.style.transform = `translate(${x * go}px, ${y * go}px) scale(${mix(1, size, go)})`
//         })
//       }
//       return p
//     }
//
//     function paintWords() {
//       const em = parseFloat(getComputedStyle(frame).fontSize)
//       let width = words[0].offsetWidth
//       words.forEach((word, i) => {
//         const enter = ease(span(t, i * BEAT, i * BEAT + ROLL))
//         const exit = i === LAST ? 0 : ease(span(t, (i + 1) * BEAT, (i + 1) * BEAT + ROLL))
//         if (i) width = mix(width, word.offsetWidth, enter)
//         word.style.visibility = enter > 0 && exit < 1 ? 'visible' : 'hidden'
//         // The first word slides up. The rest sit a quarter turn apart on a drum that rolls upwards.
//         word.style.transform = i === 0 && !exit
//           ? `translateY(${110 * (1 - enter)}%)`
//           : `perspective(${em * 8}px) translateZ(${-.8 * em}px) rotateX(${90 * (enter - 1 + exit)}deg) translateZ(${.8 * em}px)`
//       })
//       frame.style.width = `${width}px`
//
//       strokes.forEach((stroke, i) => {
//         const p = ease(span(t, NOTE + i * 90, NOTE + 100 + i * 90))
//         stroke.style.visibility = p ? 'visible' : 'hidden'
//         stroke.style.strokeDashoffset = String(1 - p)
//       })
//       script.style.clipPath = `inset(-20% ${100 - 105 * ease(span(t, NOTE + 120, LAND - 20))}% -20% -5%)`
//     }
//
//     function paint(now: number) {
//       first ||= now
//       const dt = now - (last || now)
//       const quiet = last > 0 && dt < 40
//       last = now
//       if (!started) {
//         if (!(quiet && fontReady) && !skipped && now - first < PATIENCE) { raf = requestAnimationFrame(paint); return }
//         started = true
//       } else t += Math.min(dt, MAX_STEP)
//
//       const loaded = ready === assets || now - first >= MAX_WAIT
//       if (leaveAt < 0) {
//         // Every word has played by LAND; slow assets hold it there.
//         if (!loaded) t = Math.min(t, LAND)
//         const share = Math.min(span(t, 0, LAND), loaded ? 1 : .99)
//         counter.current!.textContent = String(Math.floor(share * 100)).padStart(3, '0')
//         line.current!.style.transform = `scaleX(${share})`
//         paintWords()
//         paintSketch()
//         placeLaptop(0, 0, 0)
//         if (landing && scrollY) window.scrollTo({ top: 0, behavior: 'instant' })
//         if (skipped || (loaded && t >= LAND)) leave()
//       }
//       if (leaveAt < 0 || paintLeave() < 1) { raf = requestAnimationFrame(paint); return }
//       release()
//       if (!landing) { done.current(); return }
//       timer = window.setTimeout(() => { delete root.dataset.intro; done.current() }, REVEAL - (skipped ? SKIP : GLIDE))
//     }
//
//     root.style.overflow = 'hidden'
//     // Keep the scrollbar's space so the page does not shift when scrolling returns.
//     root.style.scrollbarGutter = 'stable'
//     if (landing) {
//       // A refresh halfway down Home still ends at the hero.
//       history.scrollRestoration = 'manual'
//       window.scrollTo({ top: 0, behavior: 'instant' })
//       root.dataset.intro = 'hold'
//       landing.style.visibility = 'hidden'
//       if (heroLaptop) heroLaptop.style.visibility = 'hidden'
//     }
//     window.addEventListener('keydown', skip)
//     cover.addEventListener('click', skip)
//     raf = requestAnimationFrame(paint)
//     return () => {
//       cancelAnimationFrame(raf)
//       clearTimeout(timer)
//       cover.removeEventListener('click', skip)
//       delete root.dataset.intro
//       release()
//     }
//   }, [])
//
//   return <div ref={overlay} aria-hidden="true" className="fixed inset-0 z-[60] touch-none overflow-hidden text-[#111111]">
//     {/* On its own compositor layer, so the moving words never repaint the dots. */}
//     <div ref={layer} className="absolute inset-0 will-change-[opacity] bg-[#ececea] bg-[radial-gradient(circle,rgb(17_17_17/.18)_.75px,transparent_1.25px)] bg-size-[28px_28px]" />
//     <div ref={edges}>
//       <span className="absolute bottom-5 left-5 text-[20px] leading-none font-semibold tracking-[-.09em] sm:bottom-8 sm:left-10 xl:left-14">Subin.</span>
//       <span ref={counter} className="site-label absolute right-5 bottom-5 leading-none tabular-nums sm:right-10 sm:bottom-8 xl:right-14">000</span>
//       <div ref={line} className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#111111]" />
//     </div>
//     <div ref={device} className="absolute origin-top-left">
//       <LaptopSketch />
//       {laptop}
//     </div>
//     <div className="absolute inset-0 grid place-items-center">
//       <div className="relative">
//         <div ref={reel} className="grid h-[1.3em] grid-cols-[minmax(0,1fr)] justify-items-center text-[min(52px,14vw)] leading-[1.3] font-bold tracking-[-.04em] whitespace-nowrap [clip-path:inset(0_-100vw)] [font-optical-sizing:none] [font-variation-settings:'opsz'_96] lg:text-[120px]">
//           {WORDS.map((word, i) => <span key={word} lang={i ? undefined : 'ne'} className={`invisible col-start-1 row-start-1 w-max ${i ? '' : "translate-y-[.05em] text-[.84em] leading-[1.548] font-['Anek_Devanagari',sans-serif] tracking-normal"}`}>{i === LAST ? word.split(' ').map((part, j) => <span key={part}>{j > 0 && ' '}<span data-part className="inline-block">{part}</span></span>) : word}</span>)}
//         </div>
//         <div ref={note} className="absolute top-full right-0 mt-1 flex rotate-[-3deg] items-center gap-1.5 font-hand text-2xl leading-[.92] tracking-normal whitespace-nowrap text-accent xl:top-1/2 xl:right-auto xl:left-full xl:mt-0 xl:ml-5">
//           <svg viewBox="0 0 40 24" className="h-6 w-7 shrink-0 rotate-90 xl:rotate-0" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
//             <path pathLength={1} strokeDasharray="1 1" visibility="hidden" d="M37 6c-4 1-9 5-15 7-6 2-11 2-18 1" strokeWidth="1.85" />
//             <path pathLength={1} strokeDasharray="1 1" visibility="hidden" d="M13 6C9 8 6 11 3 14c3 3 7 4 10 5" strokeWidth="2.25" />
//           </svg>
//           <span data-script className="[clip-path:inset(0_100%_0_0)]">that’s the promise</span>
//         </div>
//       </div>
//     </div>
//   </div>
// }
