import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, PointerEvent, ReactNode } from 'react'
import {
  siFlutter, siDart, siFirebase, siFigma, siReact, siJavascript, siTypescript, siHtml5,
  siCss3, siTailwindcss, siPython, siGit, siGithub, siAndroid, siGoogleplay,
  siGooglegemini, siMicrosoftazure, siFastapi, siVisualstudiocode,
} from 'simple-icons'

const tools = [
  ['Flutter', siFlutter, 'Mobile'],
  ['Dart', siDart, 'Mobile'],
  ['Firebase', siFirebase, 'Backend'],
  ['Figma', siFigma, 'Design'],
  ['React', siReact, 'Web'],
  ['JavaScript', siJavascript, 'Web'],
  ['TypeScript', siTypescript, 'Web'],
  ['HTML5', siHtml5, 'Web'],
  ['CSS3', siCss3, 'Web'],
  ['Tailwind CSS', siTailwindcss, 'Web'],
  ['Python', siPython, 'Backend'],
  ['Git', siGit, 'Web'],
  ['GitHub', siGithub, 'Web'],
  ['Android', siAndroid, 'Mobile'],
  ['Google Play', siGoogleplay, 'Mobile'],
  ['Google Gemini', siGooglegemini, 'AI'],
  ['Microsoft Azure', siMicrosoftazure, 'Backend'],
  ['FastAPI', siFastapi, 'Backend'],
  ['VS Code', siVisualstudiocode, 'Web'],
] as const
const alternate = [3, 9, 10, 15, 7, 14, 0, 12, 5, 16, 1, 4, 17, 6, 2, 8, 18, 13, 11].map(i => tools[i])
const wrap = (n: number) => ((n % 1) + 1) % 1
const speed = 40

function ToolList({ items, secondary = false, duplicate = false, highlight, onItem, onLeave, onTap }: {
  items: readonly (typeof tools)[number][]; secondary?: boolean; duplicate?: boolean; highlight: string | null
  onItem: (event: PointerEvent<HTMLLIElement>, item: string, category: string) => void
  onLeave: (event: PointerEvent<HTMLLIElement>, item: string) => void
  onTap?: (event: MouseEvent<HTMLLIElement>, item: string, name: string) => void
}) {
  return <ul aria-hidden="true" className={`flex w-max shrink-0 items-center gap-9 pr-9 lg:gap-16 lg:pr-16 ${duplicate ? 'motion-reduce:hidden' : 'motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:gap-x-8 motion-reduce:gap-y-1 motion-reduce:pr-0'}`}>
    {items.map(([name, icon, category], i) => {
      const id = `${secondary}-${duplicate}-${i}`
      const active = highlight === id
      return <li key={name} onPointerEnter={event => onItem(event, id, category)} onPointerMove={event => onItem(event, id, category)} onPointerLeave={event => onLeave(event, id)} onClick={event => onTap?.(event, id, name)} className={`site-label flex h-11 shrink-0 items-center gap-3 whitespace-nowrap motion-safe:transition-transform ${active ? 'scale-110' : ''}`}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className={`shrink-0 fill-current text-ink motion-safe:transition-opacity ${secondary ? 'size-[22px]' : 'size-[22px] lg:size-7'} ${active ? 'opacity-100' : highlight ? 'opacity-25' : secondary ? 'opacity-50' : 'opacity-45'}`}><path d={icon.path} /></svg>
        <span>{name}</span>
      </li>
    })}
  </ul>
}

export default function TechMarquee({ note }: { note?: ReactNode }) {
  const section = useRef<HTMLElement>(null)
  const first = useRef<HTMLDivElement>(null)
  const second = useRef<HTMLDivElement>(null)
  const playing = useRef(true)
  const hovering = useRef(false)
  const resync = useRef<(() => void) | null>(null)
  const tipTimer = useRef(0)
  const [paused, setPaused] = useState(false)
  const [hover, setHover] = useState<{ id: string; label: string } | null>(null)

  useEffect(() => {
    const host = section.current
    if (!host) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const compact = matchMedia('(max-width: 1023px)')
    let inView = false, frame = 0, lastScroll = scrollY, lastInput = -Infinity, direction = 1, boost = 0
    let rate = 1, lastTick = 0
    const rows = [first.current, second.current].flatMap((track, index) => {
      const copy = track?.firstElementChild
      return track && copy ? [{ track, copy, sign: index === 0 ? 1 : -1, cycle: null as Animation | null, duration: 0 }] : []
    })
    const canPlay = () => inView && !document.hidden && !reduced.matches && playing.current
    const request = () => { if (!frame && canPlay()) frame = requestAnimationFrame(tick) }
    function tick(now: number) {
      frame = 0
      if (!canPlay()) return
      const decay = Math.exp(-Math.max(0, now - lastInput) / 210)
      const target = (1 + boost * decay) * (direction < 0 && decay > .36 ? -1 : 1) * (hovering.current ? .20 : 1)
      const dt = lastTick ? Math.min(48, now - lastTick) : 16
      rate += (target - rate) * (1 - Math.exp(-dt / 110))
      if (Math.abs(target - rate) < .006) rate = target
      rows.forEach(({ cycle }) => cycle?.updatePlaybackRate(rate))
      if (rate !== target || decay > .004) { lastTick = now; request() }
      else lastTick = 0
    }
    function sync() {
      if (canPlay()) {
        rows.forEach(({ cycle }) => cycle?.play())
        request()
      } else {
        cancelAnimationFrame(frame); frame = 0; lastTick = 0
        rows.forEach(({ cycle }) => cycle?.pause())
      }
    }
    function measure() {
      for (const row of rows) {
        const width = row.copy.getBoundingClientRect().width
        const duration = width / speed * 1000
        if (reduced.matches || !width) {
          row.cycle?.cancel()
          row.cycle = null
        } else if (!row.cycle || row.duration !== duration) {
          const phase = row.cycle && row.duration ? wrap(Number(row.cycle.currentTime ?? 0) / row.duration) : 0
          row.cycle?.cancel()
          const shifted = `translateX(${-width}px)`
          const home = 'translateX(0px)'
          row.cycle = row.track.animate([{ transform: row.sign > 0 ? shifted : home }, { transform: row.sign > 0 ? home : shifted }], { duration, iterations: Infinity, easing: 'linear' })
          // Start well inside the timeline so a reverse runs through the seam too.
          row.cycle.currentTime = (100 + phase) * duration
          row.cycle.playbackRate = rate
          row.duration = duration
        }
      }
      sync()
    }
    function scroll() {
      const y = Math.max(0, scrollY), delta = y - lastScroll
      lastScroll = y
      // Phones and tablets keep one slow, steady speed.
      if (!canPlay() || compact.matches || Math.abs(delta) < 2) return
      lastInput = performance.now()
      direction = delta < 0 ? -1 : 1
      boost = Math.min(2, .35 + Math.abs(delta) / 22)
      request()
    }
    const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync() })
    const sizes = new ResizeObserver(measure)
    rows.forEach(({ copy }) => sizes.observe(copy))
    visibility.observe(host)
    window.addEventListener('scroll', scroll, { passive: true })
    document.addEventListener('visibilitychange', sync)
    reduced.addEventListener('change', measure)
    resync.current = sync
    measure()
    return () => {
      visibility.disconnect(); sizes.disconnect()
      window.removeEventListener('scroll', scroll)
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', measure)
      rows.forEach(({ cycle }) => cycle?.cancel())
      cancelAnimationFrame(frame)
      clearTimeout(tipTimer.current)
      resync.current = null
    }
  }, [])

  const fine = (event: PointerEvent) => event.pointerType === 'mouse' && matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches
  function showTip(event: PointerEvent<HTMLLIElement> | MouseEvent<HTMLLIElement>, id: string, label: string) {
    if (!section.current) return
    const bounds = section.current.getBoundingClientRect()
    section.current.style.setProperty('--tech-tip-x', `${Math.max(60, Math.min(bounds.width - 60, event.clientX - bounds.left))}px`)
    section.current.style.setProperty('--tech-tip-y', `${event.currentTarget.getBoundingClientRect().top - bounds.top - 3}px`)
    setHover(previous => previous?.id === id ? previous : { id, label })
  }
  function onItem(event: PointerEvent<HTMLLIElement>, id: string, category: string) {
    if (fine(event)) showTip(event, id, category)
  }
  function onTap(event: MouseEvent<HTMLLIElement>, id: string, name: string) {
    if (matchMedia('(min-width: 1024px) and (hover: hover)').matches) return
    showTip(event, id, name)
    clearTimeout(tipTimer.current)
    tipTimer.current = window.setTimeout(() => setHover(null), 1500)
  }
  const leaveItem = (event: PointerEvent, id: string) => { if (fine(event)) setHover(previous => previous?.id === id ? null : previous) }
  // A tap's tooltip has its own timer; lifting the finger must not close it.
  const leave = (event: PointerEvent) => { if (fine(event)) setHover(null) }
  const viewport = 'overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] motion-reduce:overflow-visible motion-reduce:[mask-image:none]'
  const track = 'flex w-max will-change-transform motion-reduce:w-full motion-reduce:will-change-auto'
  return <section ref={section} aria-labelledby="tech-marquee-heading" className="relative grid h-[92px] content-center border-y border-line lg:h-[140px] motion-reduce:h-auto motion-reduce:px-5 motion-reduce:pb-4 md:motion-reduce:px-8 lg:motion-reduce:px-10 xl:motion-reduce:px-14" onPointerEnter={event => {
    if (fine(event)) { hovering.current = true; resync.current?.() }
  }} onPointerLeave={event => { hovering.current = false; leave(event); resync.current?.() }}>
    <div className="flex h-11 items-center justify-between gap-3 px-5 md:px-8 lg:px-10 xl:px-14 motion-reduce:px-0 md:max-lg:motion-reduce:px-0">
      <h2 id="tech-marquee-heading" className="site-label text-muted">— Tools I build with</h2>
      {note && <div className="relative z-10 ml-auto">{note}</div>}
      <button type="button" className="site-label min-h-11 rounded-sm px-2 text-muted underline-offset-4 hover:text-ink hover:underline motion-reduce:hidden" aria-label={paused ? 'Play tech stack marquee' : 'Pause tech stack marquee'} onClick={() => {
        playing.current = !playing.current
        setPaused(!playing.current)
        resync.current?.()
      }}>{paused ? 'Play' : 'Pause'}</button>
    </div>
    <ul className="sr-only">{tools.map(([name, , category]) => <li key={name}>{name} — {category}</li>)}</ul>
    <div className={viewport} onPointerLeave={leave}>
      <div ref={first} className={track}>
        <ToolList items={tools} highlight={hover?.id ?? null} onItem={onItem} onLeave={leaveItem} onTap={onTap} />
        <ToolList items={tools} duplicate highlight={hover?.id ?? null} onItem={onItem} onLeave={leaveItem} onTap={onTap} />
      </div>
    </div>
    <div className={`${viewport} hidden lg:block motion-reduce:hidden`} onPointerLeave={leave}>
      <div ref={second} className={track}>
        <ToolList items={alternate} secondary highlight={hover?.id ?? null} onItem={onItem} onLeave={leaveItem} />
        <ToolList items={alternate} secondary duplicate highlight={hover?.id ?? null} onItem={onItem} onLeave={leaveItem} />
      </div>
    </div>
    <span aria-hidden="true" className={`site-label pointer-events-none absolute top-[var(--tech-tip-y,0px)] left-[var(--tech-tip-x,0px)] z-20 -translate-x-1/2 -translate-y-full rounded-md border border-line bg-card px-2.5 py-1 text-ink ${hover ? 'visible' : 'invisible'}`}>{hover?.label}</span>
  </section>
}
