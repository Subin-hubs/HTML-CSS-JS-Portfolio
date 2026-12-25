import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, ReactNode, PointerEvent } from 'react'
import DotGrid from './DotGrid'
import Preloader from './Preloader'
// Word preloader: import Preloader from './WordPreloader'
import TechMarquee from './TechMarquee'
import { responsiveImage } from './data/images'
import { certificates as realCerts, education as realEducation, emailjsConfig, featuredProject, profile, projects as realProjects } from './data/portfolio'

const pages = ['Home', 'Work', 'About', 'Blog', 'Contact']
const url = (name: string) => name === 'Home' ? '/' : `/${name.toLowerCase()}`
const shell = 'mx-auto w-full max-w-[1600px] px-5 md:px-8 lg:px-10 xl:px-14'
const label = 'site-label'
const activeChip = 'border-accent'
// Each adjacent section contributes half of the 72px / 96px / 120px gap.
const sectionSpace = 'py-9 md:py-12 lg:py-[60px]'
const sectionEnd = 'pb-9 md:pb-12 lg:pb-[60px]'
const section = `border-t border-line ${sectionSpace}`
const card = 'rounded-xl border border-line bg-card shadow-[0_4px_20px_#00000008]'
const lift = 'motion-safe:transition-transform motion-safe:hover:-translate-y-1'
const email = 'subintamang008@gmail.com'
const socials = [['GitHub @Subin-hubs', profile.github], ['LinkedIn', profile.linkedin]]
// Dribbble shows up here once its URL is filled in.
const menuSocials = [['GitHub', profile.github], ['LinkedIn', profile.linkedin], ['Dribbble', profile.dribbble]].filter(([, href]) => href)
type Project = { name: string; slug: string; type: string; note: string; subtitle: string; summary: string; status: string; year?: string }
const projects: Project[] = [
  { name: 'Afforda', slug: 'afforda', type: 'Apps', note: 'Finance app · Live on Google Play', subtitle: 'your price, in hours of work', summary: 'A personal finance app that translates prices into hours of work, giving everyday purchases a more meaningful frame of reference.', status: 'Play Store launch' },
  { name: 'AGROVA', slug: 'agrova', type: 'Apps', note: 'AI crop disease detection · Hackathon', subtitle: 'a closer look at crop health', summary: 'A hackathon concept that helps growers make sense of crop symptoms through a camera-first experience.', status: 'Hackathon prototype' },
  { name: 'Wearli', slug: 'wearli', type: 'UI/UX', note: 'AI wardrobe · Product concept', subtitle: 'get more from what you own', summary: 'A wardrobe concept designed to make choosing an outfit easier, starting with the clothes you already own.', status: 'Design concept' },
  { name: 'Aether', slug: 'aether', type: 'Apps', note: 'AI assistant', subtitle: 'a quieter space to think', summary: 'An assistant concept that keeps the conversation at the center of the interface.', status: 'Project overview' },
  { name: 'SMART CONNECT', slug: 'smart-connect', type: 'Websites', note: 'Education consultancy website', subtitle: 'a clearer path to studying abroad', summary: 'A consultancy website organized around the questions students ask before taking the next step.', status: 'Website' },
  { name: 'Betzy', slug: 'betzy', type: 'Apps', note: 'Real-time challenge app', subtitle: 'make a challenge of it', summary: 'An app concept for creating challenges and following their progress in real time.', status: 'Project overview' },
  { name: 'Aadan Pradan', slug: 'aadan-pradan', type: 'Apps', note: 'Book exchange · Built in one day', subtitle: 'give a good book another life', summary: 'A book-exchange concept built in a day around a simple idea: pass on what you’ve finished reading.', status: 'One-day build' },
  { name: 'Facebook Clone', slug: 'facebook-clone', type: 'Apps', note: 'Social app · Practice build', subtitle: 'learning by rebuilding the familiar', summary: 'A practice build exploring familiar social patterns such as feeds and profiles.', status: 'Practice build' },
]
projects.splice(5, 0, { name: 'Portfolio Website', slug: 'portfolio', type: 'Websites', note: 'Personal site · React + TypeScript', subtitle: 'the site you are on', summary: 'My personal portfolio, rebuilt from plain HTML, CSS and JavaScript into React, TypeScript and Tailwind.', status: 'Live' })
const realBySlug: Record<string, typeof featuredProject> = { afforda: featuredProject, agrova: realProjects[0], wearli: realProjects[1], aether: realProjects[2], 'aadan-pradan': realProjects[3], betzy: realProjects[4], 'facebook-clone': realProjects[5], portfolio: realProjects[6] }
const realOf = (p: { slug: string }) => realBySlug[p.slug] as typeof featuredProject | undefined
const casePath = (p: Project) => `/work/${p.slug}`
const featured = [projects[0], projects[1], projects[2], projects[4]]
const services = [
  { short: 'App', title: 'App Development', desc: 'Useful, dependable mobile apps, from the first screen to a Play Store release.', deliver: 'Flutter app, Firebase integration, testing and Play Store release support.', tools: 'Flutter · Dart · Firebase', time: '4–8 weeks' },
  { short: 'Website', title: 'Web Development', desc: 'Fast, responsive websites and landing pages.', deliver: 'Responsive pages, accessible interactions and handoff documentation.', tools: 'React · JavaScript · HTML/CSS', time: '2–4 weeks' },
  { short: 'UI/UX', title: 'UI/UX Design', desc: 'Research and design that make complicated ideas easier to use.', deliver: 'Research, wireframes, a clickable prototype and a reusable design system.', tools: 'Figma · Prototyping', time: '2–5 weeks' },
]
const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
const compactScreen = matchMedia('(max-width: 1023px)')
// Little memory, few cores or data saver: phones and tablets skip the hero's pinned scene.
const lowEnd = (() => {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  return (device.deviceMemory ?? 8) <= 2 || (device.hardwareConcurrency || 8) <= 2 || Boolean(device.connection?.saveData)
})()
const syncLite = () => { document.documentElement.toggleAttribute('data-lite', lowEnd && compactScreen.matches) }
syncLite()
compactScreen.addEventListener('change', syncLite)
const pinAllowed = () => !matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.hasAttribute('data-lite')
const wideMotion = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'
let stopScroll: (() => void) | undefined
function scrollToY(top: number) {
  stopScroll?.()
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { window.scrollTo({ top, behavior: 'instant' }); return }
  const from = scrollY, start = performance.now()
  let tick = 0
  const stop = () => { cancelAnimationFrame(tick); window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); window.removeEventListener('keydown', stop); if (stopScroll === stop) stopScroll = undefined }
  stopScroll = stop
  window.addEventListener('wheel', stop, { passive: true }); window.addEventListener('touchstart', stop, { passive: true }); window.addEventListener('keydown', stop)
  function frame(now: number) {
    const p = clamp01((now - start) / 850)
    let lo = 0, hi = 1
    for (let i = 0; i < 12; i++) { const t = (lo + hi) / 2, u = 1 - t; if (3 * u * u * t * .22 + 3 * u * t * t * .36 + t ** 3 < p) lo = t; else hi = t }
    window.scrollTo({ top: from + (top - from) * (p === 1 ? 1 : 1 - (1 - hi) ** 3), behavior: 'instant' })
    if (p < 1) tick = requestAnimationFrame(frame); else stop()
  }
  tick = requestAnimationFrame(frame)
}
function useScrollSample(update: () => void) {
  const sample = useRef(update)
  sample.current = update
  useEffect(() => {
    let raf = 0
    const queue = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; sample.current() }) }
    queue()
    window.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('resize', queue)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', queue); window.removeEventListener('resize', queue) }
  }, [])
}
const Route = createContext<(to: string) => void>(() => {})
function Link({ to, children, className = '', current, title, magnetic = false, cursor }: { to: string; children: ReactNode; className?: string; current?: boolean; title?: string; magnetic?: boolean; cursor?: string }) {
  const go = useContext(Route)
  function click(e: MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    go(to)
  }
  function magnet(e: PointerEvent<HTMLAnchorElement>) {
    if (!magnetic || e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches) return
    const b = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.translate = `${(e.clientX - b.left - b.width / 2) * .14}px ${(e.clientY - b.top - b.height / 2) * .23}px`
  }
  return <a href={`#${to}`} onClick={click} aria-current={current ? 'page' : undefined} className={className} title={title} data-cursor={cursor} onPointerMove={magnetic ? magnet : undefined} onPointerLeave={magnetic ? e => { e.currentTarget.style.translate = '' } : undefined}>{children}</a>
}
const primary = 'body-copy inline-flex min-h-12 items-center justify-center gap-4 rounded-full bg-ink px-5 py-3 text-paper transition-transform duration-300 hover:bg-accent hover:text-on-accent';
const secondary = 'body-copy inline-flex min-h-11 items-center gap-2 underline decoration-line underline-offset-4 transition hover:decoration-accent';
const chip = 'site-label inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 transition disabled:opacity-50';
const arrowButton = 'body-copy inline-flex size-11 items-center justify-center rounded-full border border-line transition hover:border-accent disabled:opacity-50'
const arrow = <span aria-hidden="true">↗</span>
function Button({ to, children, quiet = false, magnetic = false }: { to: string; children: ReactNode; quiet?: boolean; magnetic?: boolean }) {
  return <Link to={to} className={quiet ? secondary : primary} magnetic={magnetic}>{children} {arrow}</Link>
}
function MarginNote({ children, className = '', pointing = 'left', angle = -2 }: { children: ReactNode; className?: string; pointing?: 'left' | 'up' | 'down'; angle?: number }) {
  return <span className={`pointer-events-none inline-flex items-center gap-1.5 font-hand text-2xl leading-[.92] text-accent ${className}`} style={{ rotate: `${angle}deg` }}>
    <svg aria-hidden="true" viewBox="0 0 40 24" className={`h-6 w-7 shrink-0 ${pointing === 'up' ? 'rotate-90' : pointing === 'down' ? '-rotate-90' : ''}`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      <path d="M37 6c-4 1-9 5-15 7-6 2-11 2-18 1" strokeWidth="1.85" />
      <path d="M13 6C9 8 6 11 3 14c3 3 7 4 10 5" strokeWidth="2.25" />
    </svg>
    <span>{children}</span>
  </span>
}
function WorkspacePhoto({ className = '', devices = false, browser = false, phone = false, decorative = false }: { className?: string; devices?: boolean; browser?: boolean; phone?: boolean; decorative?: boolean }) {
  const [failed, setFailed] = useState(false)
  return failed ? <span className={`${className} card-title grid place-items-center bg-card`} role="img" aria-hidden={decorative} aria-label="Workspace image unavailable">Workspace</span> : <img {...responsiveImage(`/${phone ? 'workspace-phone' : browser ? 'workspace-browser' : devices ? 'workspace-devices' : 'workspace'}.webp`)} alt={decorative ? '' : phone ? 'Black-and-white photo of a phone showing Afforda on a desk' : browser ? 'Monochrome workspace with a website open in a laptop browser' : devices ? 'An overhead view of a laptop beside a phone showing Afforda' : 'Paper wireframes, a pencil and coffee on a desk'} loading="lazy" onError={() => setFailed(true)} className={`${className} grayscale`} />
}
function Burger({ open }: { open: boolean }) {
  const bar = 'absolute left-0 h-0.5 w-full bg-current transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]'
  return <span aria-hidden="true" className="relative block h-2.5 w-6"><span className={`${bar} top-0 ${open ? 'translate-y-1 rotate-45' : ''}`} /><span className={`${bar} bottom-0 ${open ? '-translate-y-1 -rotate-45' : ''}`} /></span>
}
// Shorter than the page transition's cover, so the menu is gone before the next page takes focus.
const MENU_FADE = 200
function Navbar({ active, time, dark, toggle, darkScene }: { active: string; time: string; dark: boolean; toggle: () => void; darkScene: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [compact, setCompact] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const closing = useRef(0)
  function openMenu() {
    if (!dialog.current || dialog.current.open) return
    dialog.current.showModal()
    document.documentElement.style.overflow = 'hidden'
    // Settle the closed state first, so the menu fades in from it.
    void dialog.current.offsetWidth
    setMenuOpen(true)
  }
  function closeMenu() {
    setMenuOpen(false)
    clearTimeout(closing.current)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) dialog.current?.close()
    else closing.current = window.setTimeout(() => dialog.current?.close(), MENU_FADE)
  }
  function menuClosed() { clearTimeout(closing.current); setMenuOpen(false); document.documentElement.style.overflow = '' }
  useEffect(() => { dialog.current?.close(); setHidden(false) }, [active])
  useEffect(() => {
    const leave = () => { if (!compactScreen.matches) dialog.current?.close() }
    compactScreen.addEventListener('change', leave)
    return () => { compactScreen.removeEventListener('change', leave); clearTimeout(closing.current) }
  }, [])
  useEffect(() => {
    let previous = Math.max(0, scrollY)
    const update = () => {
      const current = Math.max(0, scrollY)
      setCompact(current > 48)
      if ((active !== 'Home' && !compactScreen.matches) || current < 96 || dialog.current?.open) setHidden(false)
      else if (Math.abs(current - previous) > 3) setHidden(current > previous)
      previous = current
    }
    update(); window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [active])
  return <><header data-theme={darkScene ? 'dark-section' : undefined} className={`intro-item sticky top-0 z-40 border-b border-line text-ink transition-[translate] duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${hidden ? 'max-lg:has-[:focus-visible]:translate-y-0 lg:focus-within:translate-y-0 hover:translate-y-0 motion-safe:-translate-y-full' : ''} ${darkScene || !compact ? 'bg-paper' : 'bg-card'}`}>
    <div className={`${shell} grid grid-cols-[1fr_auto] items-center gap-4 lg:transition-[height] lg:grid-cols-[minmax(0,1fr)_auto_minmax(max-content,1fr)] ${compact ? 'h-16' : 'h-16 lg:h-20'}`}>
      <div className="flex items-center gap-5 xl:gap-8"><Link to="/" className="inline-flex min-h-11 items-center text-[29px] font-semibold tracking-[-.09em]">Subin.</Link><span className={`${label} hidden whitespace-nowrap text-muted xl:inline`}>Kathmandu <span className="text-ink">{time}</span></span></div>
      <nav aria-label="Main navigation" className="relative isolate hidden grid-cols-5 items-center rounded-full border border-line bg-card p-1 lg:grid">
        {active && <span aria-hidden="true" className="absolute inset-y-1 left-1 -z-10 w-[calc((100%_-_8px)_/_5)] rounded-full bg-ink transition-transform duration-300" style={{ transform: `translateX(${pages.indexOf(active) * 100}%)` }} />}
        {pages.map(p => <Link key={p} to={url(p)} current={p === active} className={`site-label inline-flex min-h-11 items-center justify-center rounded-full px-4 transition ${p === active ? 'text-paper' : 'hover:bg-paper'}`}>{p}</Link>)}
      </nav>
      <div className="flex items-center justify-end gap-2 sm:gap-3">
        <button type="button" onClick={toggle} aria-label={dark ? 'Use light mode' : 'Use dark mode'} className="body-copy grid size-11 shrink-0 place-items-center rounded-full border border-line transition hover:bg-card max-lg:hidden" aria-pressed={dark}>{dark ? '☀' : '◐'}</button>
        <div className="hidden items-center gap-3 whitespace-nowrap lg:flex">
          <Button to="/contact" magnetic>Let’s talk</Button>
        </div>
        <button type="button" className="-mr-2.5 grid size-11 place-items-center lg:hidden" aria-label="Open menu" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={openMenu}><Burger open={false} /></button>
      </div>
    </div>
  </header>
    <dialog ref={dialog} aria-label="Menu" onClose={menuClosed} onCancel={e => { e.preventDefault(); closeMenu() }} className={`fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-y-auto overscroll-contain bg-paper text-ink transition-opacity duration-200 open:flex ${menuOpen ? 'opacity-100' : 'opacity-0'}`}>
      <div className="shrink-0 border-b border-line"><div className={`${shell} flex h-16 items-center justify-between`}><span className="text-[29px] font-semibold tracking-[-.09em]">Subin.</span><button type="button" className="-mr-2.5 grid size-11 place-items-center" aria-label="Close menu" onClick={closeMenu} autoFocus><Burger open={menuOpen} /></button></div></div>
      <nav aria-label="Mobile navigation" className={`${shell} grid gap-3 py-7 [@media(max-height:700px)]:py-1.5`}>{pages.map((p, i) => <div key={p} className="overflow-hidden" onClick={closeMenu}><div className={menuOpen ? 'motion-safe:animate-mask-rise' : ''} style={{ animationDelay: `${60 + i * 70}ms` }}><Link to={url(p)} current={p === active} className="display-type flex min-h-[52px] w-full items-center gap-3 text-[48px] focus-visible:-outline-offset-2">{p}{p === active && <span aria-hidden="true" className="size-2.5 rounded-full bg-accent" />}</Link></div></div>)}</nav>
      <div className={`${shell} mt-auto grid gap-3 pb-[max(20px,env(safe-area-inset-bottom))]`}>
        <div className="flex items-center justify-between gap-3 border-t border-line pt-3"><button type="button" onClick={toggle} aria-pressed={dark} className={`${chip} border-line`}><span aria-hidden="true" className="text-base leading-none">{dark ? '☀' : '◐'}</span>{dark ? 'Light mode' : 'Dark mode'}</button><p className={`${label} text-muted`}>Kathmandu {time}</p></div>
        <a href={`mailto:${email}`} className="body-copy flex min-h-11 items-center break-all underline decoration-line underline-offset-4">{email}</a>
        <div className="flex flex-wrap gap-x-6 gap-y-3">{menuSocials.map(([name, href]) => <a key={name} href={href} target="_blank" rel="noreferrer" className="body-copy inline-flex min-h-11 items-center gap-2">{name} {arrow}</a>)}</div>
        <div onClick={closeMenu}><Link to="/contact" className={`${primary} min-h-[52px] w-full`}>Let’s talk {arrow}</Link></div>
      </div>
    </dialog>
  </>
}
function Footer({ closing = false }: { closing?: boolean }) {
  const { ref, seen } = useInView<HTMLDivElement>()
  const footerLink = 'body-copy inline-flex min-h-11 items-center underline-offset-4 transition-colors hover:underline hover:decoration-accent'
  return <footer className="overflow-hidden border-t border-line">
    <div className={`${shell} grid grid-cols-2 gap-7 py-8 lg:grid-cols-[1.2fr_1fr_1.15fr_auto]`}>
      <div className="min-w-0 max-lg:col-span-2"><p className={`${label} inline-block bg-paper text-label-ink`}>Kathmandu, Nepal</p><div><a className={`${footerLink} [overflow-wrap:anywhere] underline decoration-line underline-offset-4`} href={`mailto:${email}`}>{email}</a></div></div>
      <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-4 max-lg:flex-col max-lg:items-start max-lg:gap-3">{pages.map(p => <Link key={p} to={url(p)} className="site-label inline-flex min-h-11 items-center underline-offset-4 hover:underline hover:decoration-accent max-lg:min-w-11">{p}</Link>)}</nav>
      <div className="flex flex-wrap gap-x-4 max-lg:flex-col max-lg:items-start max-lg:gap-3">{socials.map(([name, href]) => <a key={name} className={footerLink} href={href}><span className="max-md:hidden">{name} ↗</span><span className="md:hidden">{name.split(' @')[0]} ↗</span></a>)}</div>
      <div className="max-lg:col-span-2 max-lg:flex max-lg:items-center max-lg:justify-between"><button className={`${footerLink} underline decoration-line underline-offset-4`} onClick={() => scrollToY(0)}>Back to top ↑</button><p className={`${label} w-fit bg-paper text-label-ink`}>© 2026</p></div>
    </div>
    <div ref={ref} aria-hidden="true" className="mx-auto w-full max-w-[1600px] overflow-hidden lg:px-10 xl:px-14"><p className={`display-type translate-y-[17%] whitespace-nowrap max-lg:text-center max-lg:text-[18vw] max-lg:tracking-[-.065em] text-[14vw] text-ink/[.08] min-[1600px]:text-[220px] ${closing && seen ? 'motion-safe:animate-mask-rise' : ''}`}>Subin Tamang</p></div>
  </footer>
}
function Banner({ name, to, project }: { name: string; to: string; project?: boolean }) {
  return <Link to={to} className={`group block border-t border-line text-ink ${project ? 'max-lg:mb-3' : ''}`}><div className={`${shell} ${sectionSpace} flex flex-wrap items-center justify-between gap-3`}><span className={`${label} text-muted`}>{project ? 'Next project' : 'Next'} →</span><span className={project ? 'card-title' : 'section-title'}>{name}</span><span aria-hidden="true" className="grid size-12 place-items-center rounded-full border border-line text-xl group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent lg:size-16">↗</span></div></Link>
}
function PageHeader({ title, children }: { title: ReactNode; children: ReactNode }) {
  return <header className={`${shell} ${sectionEnd} pt-12 md:pt-16`}>
    <div className="grid items-end gap-5 lg:grid-cols-12 lg:gap-8">
      <h1 className="section-title lg:col-span-9">{title}</h1>
      <p className="max-w-xs text-muted max-lg:max-w-lg lg:col-span-3 lg:pb-1">{children}</p>
    </div>
  </header>
}
const heroSkills = [['Flutter apps', projects[0]], ['Web development', projects[4]], ['UI/UX design', projects[2]]] as const
function LaptopScreen() {
  return <svg aria-hidden="true" viewBox="0 0 700 157" preserveAspectRatio="none" className="block size-full" fill="#111111">
    <rect width="700" height="157" fill="#e1e1e1" />
    <path d="M0 40h700" stroke="#111111" opacity=".25" />
    <text x="34" y="27" fontSize="19">Price to time</text>
    <text x="665" y="27" textAnchor="end" fontSize="19">NPR</text>
    <text x="51" y="76" fontSize="12" letterSpacing="2">TIME TO EARN</text>
    <text x="51" y="118" fontSize="34" fontWeight="600">What’s it worth in time?</text>
    <rect x="447" y="52" width="167" height="89" rx="11" fill="#333333" />
    <text x="530.5" y="108" textAnchor="middle" fill="var(--dark-ink)" fontSize="34" fontWeight="600">4h 20m</text>
  </svg>
}
function heroBeat(progress: number, from: number, to: number) {
  const p = clamp01((progress - from) / (to - from))
  if (p === 0 || p === 1) return p
  // Invert the x-curve of cubic-bezier(.22, 1, .36, 1) before sampling y.
  let lo = 0, hi = 1
  for (let i = 0; i < 14; i++) {
    const t = (lo + hi) / 2, u = 1 - t
    if (3 * u * u * t * .22 + 3 * u * t * t * .36 + t ** 3 < p) lo = t
    else hi = t
  }
  return 1 - (1 - (lo + hi) / 2) ** 3
}
function HeroLaptop() {
  const [baseMissing, setBaseMissing] = useState(false)
  const [baseReady, setBaseReady] = useState(false)
  return <div data-layer="Laptop" aria-hidden="true" className="pointer-events-none absolute inset-0 origin-[50%_31%] [transform:translate3d(var(--laptop-x,0px),var(--laptop-y,0px),0)_scale(var(--laptop-scale,1))]">
    <div className="absolute inset-x-0 bottom-0 aspect-[666/460] rounded-[4%] bg-[#303030] shadow-[0_14px_27px_-9px_#0007,0_2px_4px_#0006]">
      {baseMissing ? <><div className="absolute inset-x-[5%] top-[9%] h-[48%] rounded-md border border-[#555] bg-[repeating-linear-gradient(90deg,transparent_0_6%,#333_6%_7%),repeating-linear-gradient(0deg,#121212_0_15%,#444_15%_19%)]" /><div className="absolute inset-x-[28%] bottom-[4%] h-[38%] rounded-md border border-[#191919] bg-[#363636]" /></> :
        <img src={`${import.meta.env.BASE_URL}laptop-base.webp`} alt="" className={`block size-full grayscale transition-opacity duration-300 ${baseReady ? '' : 'opacity-0'}`} onLoad={() => setBaseReady(true)} onError={() => setBaseMissing(true)} />}
    </div>
    <div className="absolute inset-x-0 bottom-[69%] aspect-[666/460] origin-bottom [transform:perspective(var(--lid-perspective,1800px))_rotateX(var(--lid-angle,-68deg))] [transform-style:preserve-3d]">
      <div className="absolute inset-0 rounded-[4%] border border-[#71716d] bg-[linear-gradient(145deg,#777773_0%,#3d3d3b_40%,#4f4f4c_76%,#272726_100%)] shadow-[inset_0_1px_1px_#fff6] [backface-visibility:hidden] [transform:rotateX(180deg)]">
        <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
          <div className="absolute inset-y-0 left-0 w-3/5 skew-x-[-24deg] bg-[linear-gradient(90deg,transparent,#fff5,transparent)] opacity-[var(--lid-glint,0)] [translate:var(--lid-sweep,-140%)_0]" />
          <span className="absolute inset-0 grid place-items-center font-bold tracking-[-.085em] text-[var(--dark-ink)] opacity-[var(--lid-signature,0)]" style={{ fontSize: 'var(--lid-word-size, 2rem)' }}>Subin.</span>
        </div>
      </div>
      <div className="absolute inset-0 rounded-[3%] border border-[#454545] bg-[#121212] shadow-[inset_0_2px_2px_#ffffff38] [backface-visibility:hidden]">
        <div className="absolute inset-x-[2.2%] inset-y-[5.5%] overflow-hidden rounded-[1%] bg-black">
          <LaptopScreen />
          <div className="absolute inset-0 bg-black opacity-[var(--screen-dim,0)]" />
        </div>
      </div>
    </div>
  </div>
}
function HeroPhone() {
  const [missing, setMissing] = useState(false)
  const [ready, setReady] = useState(false)
  return <div data-layer="Phone" aria-hidden="true" className="intro-item [--intro-i:4] pointer-events-none absolute aspect-[178/361] max-lg:right-[-11%] max-lg:bottom-[-4%] max-lg:w-[28%] lg:left-[108%] lg:top-[42%] lg:w-[26.7%] rounded-[17%] bg-[#141414] shadow-[0_10px_17px_-4px_#0007] [translate:0_var(--phone-y,0px)] opacity-[var(--phone-opacity,1)]">
    {missing ? <span className="site-label absolute inset-1 grid place-items-center rounded-[inherit] border border-white/30 text-center text-[var(--dark-ink)]">Afforda</span> :
      <img src={`${import.meta.env.BASE_URL}desk-phone.webp`} alt="" className={`block size-full grayscale transition-opacity duration-300 ${ready ? '' : 'opacity-0'}`} onLoad={() => setReady(true)} onError={() => setMissing(true)} />}
  </div>
}
function Hero({ children }: { children: ReactNode }) {
  const [pinned, setPinned] = useState(pinAllowed)
  const [engaged, setEngaged] = useState(false)
  const [workVisible, setWorkVisible] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const pinnedShell = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const runway = useRef<HTMLDivElement>(null)
  const mediaChange = useRef<() => void>(() => {})
  useScrollSample(() => mediaChange.current())
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const render = () => {
      if (!track.current || !pinnedShell.current || !stage.current || !frame.current || !runway.current) return
      const animated = pinAllowed()
      const compact = compactScreen.matches
      const outer = stage.current.getBoundingClientRect()
      const device = frame.current.getBoundingClientRect()
      const fixedBar = document.getElementById('mobile-contact-bar')?.offsetHeight ?? 0
      const stripHeight = pinnedShell.current.offsetHeight - stage.current.offsetHeight
      const stickyTop = Math.min(64, innerHeight - fixedBar - pinnedShell.current.offsetHeight)
      pinnedShell.current.style.setProperty('--hero-pin-top', `${stickyTop}px`)
      pinnedShell.current.style.setProperty('--hero-strip-height', `${stripHeight}px`)
      const p = animated ? clamp01((stickyTop - track.current.getBoundingClientRect().top) / Math.max(1, runway.current.offsetHeight)) : 0
      const enter = heroBeat(p, 0, .40)
      const close = heroBeat(p, .40, .80)
      const exit = heroBeat(p, .84, 1)
      const glint = heroBeat(p, .47, .80)
      const reveal = heroBeat(p, .86, 1)
      const width = device.width
      const scale = 1 - .18 * exit
      const hingeX = device.left - outer.left + width / 2
      const hingeY = device.top - outer.top + device.height * .31
      const visibleTop = Math.max(0, 64 - outer.top)
      const visibleEnd = Math.min(outer.height, innerHeight - fixedBar - outer.top)
      const visibleHeight = Math.max(0, visibleEnd - visibleTop)
      // Center the projected silhouette as the lid passes from behind the hinge to over the base.
      const angle = -68 - 112 * close
      const lidDepth = 460 / 666
      const radians = angle * Math.PI / 180
      const lidTop = Math.min(0, -width * lidDepth * Math.cos(radians) / (1 + lidDepth * Math.sin(radians) / 3.4))
      const centeredHinge = visibleTop + (visibleHeight - (width * lidDepth + lidTop) * scale) / 2
      const exitHinge = -width * lidDepth * scale - 35
      const targetHinge = centeredHinge + (exitHinge - centeredHinge) * exit
      const vars = {
        '--hero-chrome': 1 - enter,
        '--hero-lift': `${-28 * enter}px`,
        '--phone-opacity': 1 - enter,
        '--phone-y': `${24 * enter}px`,
        '--laptop-scale': scale,
        '--laptop-x': `${(outer.width / 2 - hingeX) * enter}px`,
        '--laptop-y': `${(targetHinge - hingeY) * enter}px`,
        '--lid-angle': `${angle}deg`,
        '--lid-perspective': `${width * 3.4}px`,
        '--lid-word-size': `${Math.max(22, width * .08)}px`,
        '--lid-signature': heroBeat(p, .80, .84),
        '--lid-sweep': `${-110 + 300 * glint}%`,
        '--lid-glint': compact ? 0 : Math.sin(glint * Math.PI) * .55,
        // Without the pinned scene, the laptop fades as it scrolls under the navbar.
        '--laptop-fade': compact && !animated ? clamp01((device.bottom - 64) / (device.height * .9)) : 1,
        '--grid-pull': Math.sin(Math.PI * clamp01((p - .40) / .40)) ** 2,
        '--screen-dim': heroBeat(p, .40, .47),
        '--work-reveal': reveal,
        '--work-rise': `${90 * (1 - reveal)}px`,
      }
      for (const [key, value] of Object.entries(vars)) stage.current.style.setProperty(key, String(value))
      pinnedShell.current.style.setProperty('--work-reveal', vars['--work-reveal'].toString())
      pinnedShell.current.style.setProperty('--work-rise', vars['--work-rise'])
      window.dispatchEvent(new Event('grid-scene'))
      setPinned(animated)
      setEngaged(enter > .8)
      setWorkVisible(reveal > .8)
    }
    mediaChange.current = render
    render()
    const observer = new ResizeObserver(render)
    if (pinnedShell.current) observer.observe(pinnedShell.current)
    if (frame.current) observer.observe(frame.current)
    reduced.addEventListener('change', render)
    compactScreen.addEventListener('change', render)
    return () => { mediaChange.current = () => {}; observer.disconnect(); reduced.removeEventListener('change', render); compactScreen.removeEventListener('change', render) }
  }, [])
  function scrollToWork() {
    const target = document.getElementById('selected-projects')
    if (!target) return
    target.focus({ preventScroll: true })
    const workHeading = document.getElementById('selected-work')
    const destination = pinned || !workHeading ? target : workHeading
    scrollToY(scrollY + destination.getBoundingClientRect().top - 64)
  }
  return <div className={`relative isolate ${sectionEnd}`}>
    <div id="hero-track" ref={track} className="relative">
    <div ref={pinnedShell} className="relative pin:sticky pin:top-[var(--hero-pin-top,0px)]">
    <section id="scene-01" ref={stage} tabIndex={-1} aria-label="Introduction" className="relative isolate overflow-hidden">
      <div className={`${shell} grid gap-y-3 pt-4 pb-8 max-lg:min-h-[100svh] max-lg:grid-cols-[minmax(0,1fr)] max-lg:content-start max-lg:gap-y-4 md:max-lg:pt-8 lg:min-h-[calc(100svh-221px)] lg:grid-cols-[minmax(190px,1fr)_minmax(0,2fr)_minmax(152px,1fr)] lg:grid-rows-[auto_minmax(150px,1fr)] lg:gap-x-5 lg:pt-7 lg:pb-12`}>
        <h1 className="hero-title relative z-0 min-w-0 translate-y-[var(--hero-lift,0px)] text-ink opacity-[var(--hero-chrome,1)] lg:col-span-3">
          <span className="intro-line block"><span className="block">Apps &amp; websites,{' '}</span></span>
          <span className="intro-line intro-land block lg:mt-2 [--intro-i:1]"><span className="block">made with care.</span></span>
        </h1>
        <div inert={engaged} className="relative z-20 grid translate-y-[var(--hero-lift,0px)] gap-4 opacity-[var(--hero-chrome,1)] lg:col-start-1 lg:row-start-2 lg:mb-5 lg:self-center">
          <p className="intro-item max-w-xs text-muted [--intro-i:2]">Flutter developer, web developer &amp; UI/UX designer — Kathmandu.</p>
          <div className="intro-item flex flex-wrap items-center gap-x-4 gap-y-2 [--intro-i:3] max-md:grid max-md:gap-3 max-md:[&>a]:min-h-[52px]"><Button to="/contact">Start a project</Button><button type="button" onClick={scrollToWork} className={`${secondary} max-lg:justify-center`}>See the work <span aria-hidden="true">↓</span></button></div>
        </div>
        <div className="relative isolate flex items-end justify-center max-lg:mt-[19px] lg:[container-type:size] lg:col-start-2 lg:row-start-2">
          {/* The open lid projects 1.23 times as wide as the base, so a 73vw base fills 90% of a phone. */}
          <div ref={frame} className="intro-laptop relative aspect-square w-[73vw] shrink-0 opacity-[var(--laptop-fade,1)] md:max-lg:w-[min(64vw,560px,max(260px,80svh))] lg:w-[min(74%,100cqh,570px)] lg:shrink lg:-translate-x-[12%]">
            <HeroLaptop />
            <HeroPhone />
            <div inert={engaged} className="absolute inset-0">
              <Link to="/work/afforda" cursor="View" title="View Afforda case study" className="absolute inset-0 block rounded-lg motion-safe:pointer-fine:cursor-none"><span className="sr-only">View Afforda case study</span></Link>
            </div>
          </div>
        </div>
        <div inert={engaged} className="relative z-20 flex min-w-0 translate-y-[var(--hero-lift,0px)] flex-col gap-2 opacity-[var(--hero-chrome,1)] max-lg:mt-2 max-lg:gap-3 lg:col-start-3 lg:row-start-2 lg:w-[152px] lg:self-center lg:justify-self-end">
          <ul aria-label="Projects by skill" className="intro-item [--intro-i:4] flex max-lg:gap-3 max-lg:overflow-x-auto max-lg:[scrollbar-width:none] max-md:-mx-5 max-md:px-5 md:max-lg:justify-center lg:flex-col lg:flex-wrap lg:items-start lg:gap-1">
            {heroSkills.map(([skill, project], i) => <li key={skill}><Link to={casePath(project)} className={`${label} inline-flex min-h-11 items-center rounded-full border bg-white px-3 text-on-accent transition hover:border-[#909090] max-lg:whitespace-nowrap ${i === 0 ? 'border-accent' : 'border-[#d9d9d6]'}`}>{skill}</Link></li>)}
          </ul>
          <MarginNote pointing="up" className="intro-item self-center [--intro-i:5] lg:hidden">my first app is live on Play Store!</MarginNote>
          <MarginNote className="intro-item [--intro-i:5] max-lg:hidden xl:-ml-16">my first app is live on Play Store!</MarginNote>
        </div>
      </div>
    </section>
      <div className="intro-item [--intro-i:6]"><TechMarquee note={<MarginNote pointing="down" angle={2} className="max-md:hidden">still learning every day</MarginNote>} /></div>
      <div inert={pinned && !workVisible} className="relative z-20 border-t border-line bg-paper pin:absolute pin:inset-x-0 pin:bottom-[var(--hero-strip-height,0px)] pin:translate-y-[var(--work-rise,90px)] pin:opacity-[var(--work-reveal,0)]">
        <WorkHeading />
      </div>
    </div>
    <div id="hero-runway" ref={runway} aria-hidden="true" className="hidden pin:block pin:h-[100svh] lg:pin:h-[150svh]" />
    </div>
    {children}
  </div>
}
const plates = [
  ['How much time?', '4h 20m', 'Time to earn', 'Afforda'],
  ['Scan a leaf', 'Check crop', 'Image analysis', 'AGROVA'],
  ['Today’s outfit', 'The daily edit', 'Your closet', 'Wearli'],
  ['A place to start', 'Ask Aether', 'New conversation', 'Aether'],
  ['Study abroad', 'Find your next step', 'Explore destinations', 'SMART CONNECT'],
  ['Hello', 'Subin Tamang', 'View work', 'Portfolio'],
  ['This week', '3 of 5', 'Active challenges', 'Betzy'],
  ['Books near you', 'Find a book', 'Community library', 'Aadan Pradan'],
  ['Your feed', 'What’s new?', 'Start a post', 'Facebook Clone'],
]
function Leaf({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} fill="none" stroke="currentColor" strokeWidth="2.3">
    <path d="M-44 40C-64 5-34-43 55-50 55 29 12 52-37 37M-54 56 37-34M-31 30l-6-28M-12 12l32 2M6-4l-5-21M21-18l15-1" />
  </g>
}
function ProjectPlate({ p, mode = 'cover', palette }: { p: Project; mode?: 'cover' | 'wire' | 'final' | 'feature'; palette?: { art: string; ink: string; accent: string } }) {
  const i = projects.indexOf(p)
  const real = realOf(p)
  if (real?.image && mode !== 'wire') return <div className="relative grid aspect-[720/450] w-full place-items-center overflow-hidden" style={{ background: real.bg }}>
    <img {...responsiveImage(real.image)} alt={`${p.name} screenshot`} loading="lazy" className={real.iconThumb ? 'size-2/5 rounded-[22%] object-contain shadow-2xl' : 'absolute inset-0 size-full object-cover'} />
  </div>
  const [title, value, caption, name] = plates[i]
  const wire = mode === 'wire'
  const darkPlate = !wire && mode !== 'feature' && i % 3 !== 2
  const browser = i === 4
  return <svg className="block h-auto w-full" viewBox="0 0 720 450" role="img" aria-label={`${name} ${wire ? 'wireframe' : 'illustrative interface mockup'}`} style={{ color: palette?.ink ?? (darkPlate ? 'var(--dark-ink)' : 'var(--light-ink)') }}>
    <rect width="720" height="450" fill={palette?.art ?? (darkPlate ? '#202020' : '#e3e3df')} />
    <g fill="none" stroke="currentColor" opacity=".15">
      <path d="M18 34V18h16m652 0h16v16M18 416v16h16m652 0h16v-16M0 225h720M360 0v450" />
      <ellipse cx="360" cy="225" rx="309" ry="131" transform="rotate(-15 360 225)" /><circle cx="360" cy="225" r="186" />
    </g>
    <text x="34" y="407" fill="currentColor" opacity=".25" fontWeight="600" fontSize={i === 4 || i > 5 ? 76 : 132} letterSpacing="-3">{name}</text>
    {browser ? <g transform="translate(118 89)">
      <rect x="8" y="10" width="485" height="271" rx="9" fill="#111" opacity=".3" />
      <rect width="485" height="271" rx="9" fill="#f5f5f2" stroke="#aaaaa6" />
      <path d="M0 31h485" stroke="#d1d1cc" />
      {[16, 26, 36].map(x => <circle key={x} cx={x} cy="15" r="2.6" fill="#777771" />)}
      <text x="24" y="61" fill="var(--light-ink)" fontWeight="700" fontSize="12">SMART CONNECT</text>
      {wire ? <g fill="none" stroke="#969690"><rect x="23" y="86" width="230" height="35" /><rect x="23" y="133" width="145" height="15" /><rect x="23" y="170" width="106" height="30" /><rect x="295" y="74" width="167" height="159" /><path d="m295 74 167 159m0-159L295 233" /></g> : <g>
        <rect x="288" y="77" width="174" height="163" rx="2" fill={palette?.accent ?? '#252525'} />
        <path d="M299 219 350 129l27 45 23-34 54 79m-109-82 5-8 7 12m32 15 11-16 8 12" stroke="#e3e3df" strokeWidth="1.5" fill="none" /><circle cx="420" cy="116" r="11" fill="none" stroke="#e3e3df" />
        <text x="23" y="127" fill="var(--light-ink)" fontSize="40" fontWeight="600">Study abroad.</text>
        <text x="24" y="154" fill="var(--light-ink)" fontSize="14">{value}</text>
        <rect x="23" y="178" width="147" height="34" rx="17" fill="#161616" /><text x="37" y="199" fill="var(--dark-ink)" fontSize="11">{caption} ↗</text>
      </g>}
    </g> : (mode === 'feature' ? [0, 1, 2] : mode === 'final' || wire || i === 0 ? [0, 1] : [0]).map((j, _, screens) => {
      const invert = !wire && j === 1
      const x = screens.length === 3 ? 91 + j * 184 : screens.length === 1 ? 275 : j === 0 ? 186 : 374
      return <g key={j} transform={`translate(${x} ${mode === 'feature' ? j === 1 ? 65 : 87 : j === 1 ? 110 : 68})`} style={{ color: invert ? 'var(--dark-ink)' : 'var(--light-ink)' }}>
        <rect x="7" y="9" width="163" height="292" rx="17" fill="#080808" opacity=".26" />
        <rect width="163" height="292" rx="17" fill={invert ? '#171717' : '#f8f8f6'} stroke={invert ? '#717171' : '#bababa'} />
        <text x="14" y="26" fill="currentColor" fontSize="8">9:41</text><path d="M132 22h15v5h-15z" stroke="currentColor" fill="none" />
        <path d="M14 44h135M14 244h135" stroke="currentColor" opacity=".22" />
        {wire ? <g fill="none" stroke="#91918b"><rect x="17" y="61" width="93" height="16" /><rect x="17" y="94" width="129" height="78" /><path d="m17 94 129 78m0-78L17 172" /><rect x="17" y="185" width="129" height="17" /><rect x="17" y="212" width="99" height="15" /></g> : <>
          <text x="15" y="67" fill="currentColor" fontWeight="600" fontSize="13">{j === 2 ? 'Preferences' : j ? i === 0 ? 'Your history' : name : title}</text>
          <rect x="15" y="85" width="133" height="115" rx="7" fill={invert ? palette?.accent ?? '#282828' : palette ? `${palette.art}b8` : '#e8e8e4'} />
          {i === 1 && j === 0 ? <g transform="translate(81 138) scale(.65)"><Leaf x={0} y={0} /></g> : i === 2 && j === 0 ? <path d="m70 107-22 12 9 20 12-6v43h25v-43l12 6 9-20-22-12c-5 9-18 9-23 0Z" fill="none" stroke="currentColor" strokeWidth="1.6" /> : <>
            <text x="81" y="117" textAnchor="middle" fill="currentColor" fontSize="9">{j === 2 ? 'LANGUAGE & CURRENCY' : j && i === 0 ? 'THIS WEEK' : caption}</text>
            <text x="81" y="150" textAnchor="middle" fill="currentColor" fontWeight="600" fontSize={j === 2 || i === 0 || i === 5 ? 30 : value.length > 11 ? 18 : 22}>{j === 2 ? 'NPR' : j && i === 0 ? '7h 45m' : value}</text>
            <path d="M34 174h94" stroke="currentColor" opacity=".22" /><path d="M34 174h48" stroke="currentColor" />
          </>}
          <rect x="15" y="211" width="133" height="22" rx="11" fill={invert ? '#e9e9e6' : palette?.accent ?? 'var(--light-ink)'} /><text x="81" y="225.5" textAnchor="middle" fill={invert ? 'var(--light-ink)' : 'var(--dark-ink)'} fontSize="8.5">{j ? 'View details' : 'Continue'}</text>
        </>}
        {[37, 81, 125].map((cx, k) => <circle key={cx} cx={cx} cy="259" r="3" fill="currentColor" opacity={k === 0 ? 1 : .35} />)}
        <rect x="59" y="278" width="45" height="3" rx="1.5" fill="currentColor" opacity=".55" />
      </g>
    })}
  </svg>
}
const projectTags = [['Flutter', 'Riverpod', 'i18n'], ['Flutter', 'FastAPI', 'Gemini'], ['ML Kit', 'UI/UX'], ['AI assistant'], ['Responsive web'], ['React', 'TypeScript'], ['Real-time'], ['One-day build'], ['Real-time social']]
function WorkRow({ p, i }: { p: Project; i: number }) {
  return <Link to={casePath(p)} cursor="View" className="group relative border-line transition hover:border-accent hover:bg-card focus-visible:z-10 focus-visible:bg-card focus-visible:text-ink motion-safe:pointer-fine:cursor-none max-lg:flex max-lg:h-full max-lg:flex-col max-lg:gap-2 max-lg:rounded-[24px] max-lg:border max-lg:bg-card max-lg:p-2 max-lg:pb-5 max-lg:[&>*:not(:first-child)]:mx-3 lg:grid lg:min-h-24 lg:grid-cols-[3rem_minmax(0,1.2fr)_minmax(0,1fr)_4rem_minmax(0,1.1fr)_auto] lg:items-center lg:gap-3 lg:border-b lg:px-4 lg:py-4">
    <span className="block aspect-[16/10] overflow-hidden rounded-2xl lg:hidden"><ProjectPlate p={p} /></span>
    <span className={`${label} max-lg:mt-2`}>{String(i + 1).padStart(2, '0')}</span>
    <span><span className="card-title block">{p.name}</span>{p.slug === 'aadan-pradan' && <MarginNote pointing="up" angle={-3} className="mt-2 max-md:hidden">built this in one day</MarginNote>}</span>
    <span className="block">{p.note}</span>
    {p.year ? <span className={`${label} block`}>{p.year}</span> : <span className={`${label} block max-lg:hidden`} title="Project year not provided">—<span className="sr-only">Year not provided</span></span>}
    <span className="flex flex-wrap gap-1.5 max-lg:mt-1">{projectTags[projects.indexOf(p)].map(t => <Tag key={t}>{t}</Tag>)}</span>
    <span aria-hidden="true" className="grid size-11 place-items-center rounded-full border border-current text-lg max-lg:hidden">↗</span>
  </Link>
}
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!ref.current || !('IntersectionObserver' in window)) { setSeen(true); return }
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setSeen(true); observer.disconnect() } })
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return { ref, seen }
}
function SectionHead({ title, action }: { title: ReactNode; action?: ReactNode }) {
  const { ref, seen } = useInView<HTMLDivElement>()
  return <div ref={ref} className="mb-8 flex flex-wrap items-end justify-between gap-4"><div className="overflow-hidden py-[.09em]"><h2 className={`section-title ${seen ? 'motion-safe:animate-mask-rise' : ''}`}>{title}</h2></div>{action}</div>
}
function StatItem({ value, name, more, delay }: { value: number; name: string; more?: boolean; delay: number }) {
  const { ref, seen } = useInView<HTMLDivElement>()
  const [count, setCount] = useState(value)
  useEffect(() => {
    if (!seen || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const start = performance.now() + delay
    let id = 0
    const tick = (time: number) => { const progress = clamp01((time - start) / 800); setCount(Math.round(value * (1 - (1 - progress) ** 2))); if (progress < 1) id = requestAnimationFrame(tick) }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [seen, value, delay])
  return <div ref={ref} className="border-l border-line py-4 pl-4 md:pl-7"><div className="overflow-hidden"><p aria-hidden="true" className={`display-type text-[clamp(4rem,11vw,11rem)] ${seen ? 'motion-safe:animate-mask-rise' : ''}`} style={{ animationDelay: `${delay}ms` }}>{count}{more && '+'}</p></div><p className={`${label} mt-4 text-muted`}><span className="sr-only">{value}{more && '+'} </span>{name}</p></div>
}
function Tag({ children }: { children: ReactNode }) {
  return <span className={`${label} inline-flex rounded-full border border-line px-3 py-1.5`}>{children}</span>
}
const storyProjects = [
  { p: projects[0], tint: '#ececea', night: '#0e0e0e', art: '#a6cbb3', ink: 'var(--light-ink)', accent: '#205846', role: 'Research, design & Flutter', stack: 'Flutter · Riverpod · i18n' },
  { p: projects[1], tint: '#e8eadc', night: '#22281a', art: '#c1d48c', ink: 'var(--light-ink)', accent: '#4a6721', role: 'Hackathon prototype', stack: 'Flutter · FastAPI · Gemini' },
  { p: projects[4], tint: '#e1e6ee', night: '#192231', art: '#a9bae0', ink: 'var(--light-ink)', accent: '#253e72', role: 'Website design & build', stack: 'Responsive web' },
  { p: projects[2], tint: '#eee3dc', night: '#2c221f', art: '#e1ab94', ink: 'var(--light-ink)', accent: '#873f2d', role: 'Product concept & UI', stack: 'UI/UX · ML Kit' },
]
function WorkHeading() {
  return <div id="selected-work" className={`${shell} flex flex-wrap items-end justify-between gap-x-4 gap-y-2 py-4 md:py-6`}><h2 className="section-title">Selected work.</h2><Button to="/work" quiet>All work</Button></div>
}
function WorkPanel({ index, unavailable = false }: { index: number; unavailable?: boolean }) {
  const item = storyProjects[index]
  return <article inert={unavailable} className="flex w-full shrink-0 snap-start items-center max-lg:relative max-lg:items-start [@media(hover:none)]:transition-[scale] [@media(hover:none)]:has-[a:active]:scale-[.98] motion-reduce:border-t motion-reduce:border-line"><div className={`${shell} grid items-center gap-7 py-6 md:py-8 lg:grid-cols-[.85fr_1.15fr] lg:gap-12`}>
    {/* Below 1024px the case-study link stretches over the panel, so all of it can be tapped.
        Scaling the link itself would shrink that area mid-tap, so the panel takes the pressed state. */}
    <div className="max-lg:[&>a:last-child:active]:scale-none max-lg:[&>a:last-child]:after:absolute max-lg:[&>a:last-child]:after:inset-0"><p className={`${label} mb-4`}>{item.p.note}</p><h3 className="card-title">{item.p.name}</h3><dl className="mb-3 mt-6 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 border-t border-line pt-4"><dt className={label}>Role</dt><dd>{item.role}</dd><dt className={label}>Stack</dt><dd>{item.stack}</dd></dl>{realOf(item.p) && <a className={`${secondary} mb-3 mr-5 max-lg:relative max-lg:z-10`} href={realOf(item.p)!.demo ?? realOf(item.p)!.github} target="_blank" rel="noreferrer">{realOf(item.p)!.demo ? realOf(item.p)!.demoLabel ?? 'Live demo' : 'GitHub'} {arrow}</a>}<Button to={casePath(item.p)} quiet>View case study</Button></div>
    <figure className="mx-auto w-full max-w-[760px] overflow-hidden rounded-lg border max-lg:order-first max-lg:rounded-2xl border-black/15 lg:motion-safe:max-w-[min(100%,88svh)]"><ProjectPlate p={item.p} mode={index === 0 ? 'feature' : 'final'} palette={item} /><figcaption className={`${label} bg-card px-4 py-2 text-muted`}>Fig. 0{index + 1} / {realOf(item.p)?.image ? 'Screenshot' : 'Illustrative interface'}</figcaption></figure>
  </div></article>
}
function WorkStory() {
  const track = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; width: number } | null>(null)
  const [active, setActive] = useState(0)
  const [pinned, setPinned] = useState(false)
  const sample = () => {
    if (!rail.current || !pin.current || !track.current) return
    const desktop = matchMedia(wideMotion).matches
    const run = Math.max(1, track.current.offsetHeight - pin.current.offsetHeight)
    if (desktop) rail.current.scrollLeft = clamp01((65 - track.current.getBoundingClientRect().top) / run) * (rail.current.scrollWidth - rail.current.clientWidth)
    const progress = clamp01(rail.current.scrollLeft / Math.max(1, rail.current.scrollWidth - rail.current.clientWidth))
    setActive(Math.round(progress * 3))
    setPinned(desktop)
  }
  useScrollSample(sample)
  function choose(index: number) {
    if (!rail.current || !track.current || !pin.current) return
    const i = Math.max(0, Math.min(3, index))
    if (pinned) scrollToY(scrollY + track.current.getBoundingClientRect().top - 65 + (track.current.offsetHeight - pin.current.offsetHeight) * i / 3)
    else rail.current.scrollTo({ left: rail.current.clientWidth * i, behavior: 'smooth' })
  }
  return <section ref={track} id="selected-projects" tabIndex={-1} aria-label="Selected work project panels" className="relative z-20 scroll-mt-16 focus:outline-none lg:motion-safe:h-[335svh]">
    <div ref={pin} className="relative isolate lg:motion-safe:sticky lg:motion-safe:top-16 lg:motion-safe:flex lg:motion-safe:h-[calc(100svh-64px)] lg:motion-safe:min-h-[530px] lg:motion-safe:flex-col" style={{ '--work-tint': storyProjects[active].tint, '--work-night': storyProjects[active].night } as CSSProperties}>
      <div aria-hidden="true" data-grid-tint data-grid-deep={active === 0 ? '' : undefined} className="pointer-events-none absolute inset-0 -z-10 bg-[var(--work-tint)] transition-colors duration-700 ease-[cubic-bezier(.22,1,.36,1)] in-data-[grid-ready]:invisible in-data-[theme=dark]:bg-[var(--work-night)]" />
      <div ref={rail} onScroll={!pinned ? sample : undefined} data-cursor="Drag" className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] motion-safe:pointer-fine:cursor-none motion-reduce:block lg:motion-safe:snap-none lg:motion-safe:overflow-hidden"
        onPointerDown={e => { if (!pinned || e.pointerType !== 'mouse' || e.button !== 0 || (e.target as Element).closest('a,button')) return; drag.current = { x: e.clientX, y: scrollY, width: e.currentTarget.clientWidth }; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerMove={e => { if (drag.current && track.current && pin.current) { const d = drag.current; window.scrollTo({ top: d.y + (d.x - e.clientX) * (track.current.offsetHeight - pin.current.offsetHeight) / (d.width * 3), behavior: 'instant' }) } }}
        onLostPointerCapture={() => { drag.current = null }}>
        {storyProjects.map((item, i) => <WorkPanel key={item.p.slug} index={i} unavailable={pinned && i !== active} />)}
      </div>
      <div role="group" aria-label="Browse selected projects" className={`${shell} relative z-10 flex justify-end gap-3 pb-2 motion-reduce:hidden lg:gap-2`}>
        <button className={arrowButton} aria-label="Previous project panel" disabled={active === 0} onClick={() => choose(active - 1)}>←</button>
        <button className={arrowButton} aria-label="Next project panel" disabled={active === storyProjects.length - 1} onClick={() => choose(active + 1)}>→</button>
      </div>
    </div>
  </section>
}
function Statement() {
  return <section id="scene-03" className={section}><div className={shell}>
    <h2 className="section-title max-w-[1300px]">I turn ideas into products people actually use.</h2>
  </div></section>
}
function Numbers() {
  return <section id="scene-04" className={section}><div className={shell}><SectionHead title="Work in numbers." /><div className="grid grid-cols-2 gap-y-6 border-y border-line md:grid-cols-4">{[[4, 'Apps shipped', true], [5, 'Languages', false], [realCerts.length, 'Certifications', false], [2, 'Years', true]].map(([n, text, more], i) => <StatItem key={String(text)} name={String(text)} value={Number(n)} more={Boolean(more)} delay={i * 100} />)}</div></div></section>
}
const serviceTags = [['Flutter apps', 'Firebase integration', 'Play Store release'], ['Responsive websites', 'Landing pages', 'Developer handoff'], ['Research', 'Wireframes', 'Figma prototypes', 'Design systems']]
const serviceTop = (index: number) => 120 + index * 20
function ServiceStory() {
  const stack = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  useScrollSample(() => {
    const list = stack.current
    const wide = list && matchMedia(wideMotion).matches
    const listTop = wide ? list.getBoundingClientRect().top : 0
    const gap = wide ? parseFloat(getComputedStyle(list).rowGap) : 0
    const cardHeight = cards.current[0]?.offsetHeight ?? 0
    cards.current.forEach((element, i) => {
      // Measure the incoming card's flow position, not its already-clamped sticky position.
      const nextTop = listTop + (i + 1) * (cardHeight + gap)
      const amount = wide && cards.current[i + 1] && cardHeight > 20 ? clamp01((serviceTop(i) + cardHeight - nextTop) / (cardHeight - 20)) : 0
      const eased = amount * amount * (3 - 2 * amount)
      element?.style.setProperty('--stack-scale', String(1 - eased * .05))
      element?.style.setProperty('--stack-shade', String(1 - eased * .15))
      element?.style.setProperty('--stack-copy', amount > .20 ? 'hidden' : 'visible')
    })
  })
  return <section id="scene-05" className={section}><div className={shell}><SectionHead title="What I do." />
    <div ref={stack} className="isolate flex flex-col gap-5 lg:motion-safe:gap-[40vh]">
      {services.map((s, i) => <div ref={el => { cards.current[i] = el }} key={s.title} style={{ '--stack-top': `${serviceTop(i)}px`, '--stack-layer': i + 1 } as CSSProperties} className="lg:motion-safe:sticky lg:motion-safe:top-[var(--stack-top)] lg:motion-safe:z-[var(--stack-layer)]">
        <article className="grid origin-top overflow-hidden rounded-[24px] border border-[#d9d9d6] bg-[#f4f4f2] text-on-accent lg:h-[560px] lg:grid-cols-[minmax(0,45%)_minmax(0,55%)] lg:grid-rows-[minmax(0,1fr)] lg:motion-safe:scale-[var(--stack-scale,1)] lg:motion-safe:brightness-[var(--stack-shade,1)]">
          <div className="@container order-2 flex min-w-0 flex-col justify-center bg-[#f4f4f2] p-6 sm:p-8 lg:order-1 xl:p-10">
            <div className="flex flex-col gap-6 lg:motion-safe:[visibility:var(--stack-copy,visible)]">
              <p aria-hidden="true" className="display-type text-[clamp(4rem,7vw,6rem)] leading-[.85]">0{i + 1}</p>
              <h3 className="card-title text-balance">{s.title}</h3>
              <p className="max-w-[420px]">{s.desc}</p>
              <ul aria-label={`${s.title} services`} className="flex flex-wrap gap-2">{serviceTags[i].map(tag => <li key={tag} className="site-label rounded-full border border-[#d9d9d6] px-3 py-1.5">{tag}</li>)}</ul>
            </div>
          </div>
          <div className="order-1 aspect-[4/3] min-h-0 md:max-lg:aspect-[3/2] min-w-0 overflow-hidden bg-[#d9d9d6] lg:order-2 lg:aspect-auto">
            <WorkspacePhoto phone={i === 0} browser={i === 1} className="block size-full object-cover grayscale" />
          </div>
        </article>
      </div>)}
    </div></div></section>
}
const marqueeTools = [
  ['Flutter', 'Dart', 'Firebase', 'Riverpod', 'Bloc', 'React'],
  ['Figma', 'UI/UX', 'JavaScript', 'Python', 'Gemini AI', 'Azure'],
]
// The activity graph scrolls sideways inside its card on phones.
const graph = 'my-5 max-md:-mx-5 max-md:overflow-x-auto max-md:px-5 max-md:[scrollbar-width:none]'
function SkillsMarquee({ paused, toggleMotion }: { paused: boolean; toggleMotion: () => void }) {
  const stage = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let timer = 0
    const speed = () => {
      const anims = stage.current?.getAnimations({ subtree: true }).filter(a => a.playState === 'running') ?? []
      anims.forEach(a => a.updatePlaybackRate(2))
      clearTimeout(timer)
      timer = window.setTimeout(() => anims.forEach(a => a.updatePlaybackRate(1)), 180)
    }
    window.addEventListener('scroll', speed, { passive: true })
    return () => { clearTimeout(timer); window.removeEventListener('scroll', speed) }
  }, [])
  useEffect(() => {
    const host = stage.current
    if (!host) return
    let inView = false
    const sync = () => { if (inView && !document.hidden) host.style.removeProperty('--home-motion'); else host.style.setProperty('--home-motion', 'paused') }
    const visibility = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync() })
    visibility.observe(host)
    document.addEventListener('visibilitychange', sync)
    return () => { visibility.disconnect(); document.removeEventListener('visibilitychange', sync) }
  }, [])
  const { ref, seen } = useInView<HTMLDivElement>()
  return <section id="scene-06" className={section}><div className={shell}><SectionHead title="Tools of the trade." action={<button className={`${chip} hidden border-line motion-safe:inline-flex`} aria-label="Pause home page motion" aria-pressed={paused} onClick={toggleMotion}>{paused ? 'Resume motion' : 'Pause motion'}</button>} /></div>
    <div ref={stage} className="overflow-hidden border-y border-line">
      {marqueeTools.map((row, i) => <div key={i} className={`display-type flex w-max motion-safe:[animation-play-state:var(--home-motion,running)]! ${i === 0 ? 'motion-safe:animate-marquee' : 'font-normal motion-safe:animate-marquee-reverse'} text-[clamp(3.1rem,8vw,8.5rem)] motion-reduce:w-full`}>
        {[0, 1].map(copy => <div key={copy} aria-hidden={copy !== 0} className={`flex gap-8 py-2 pr-8 motion-reduce:flex-wrap motion-reduce:px-5 ${copy ? 'motion-reduce:hidden' : ''}`}>{row.map(word => <span key={word} className="whitespace-nowrap">{word} <span aria-hidden="true">·</span></span>)}</div>)}
      </div>)}
    </div>
    <div className={`${shell} mt-10`}><div ref={ref} className={`${card} mx-auto max-w-[690px] p-5 md:p-8`}><div className="flex flex-wrap items-center justify-between gap-2"><div><p className={`${label} text-muted`}>GitHub / Sample activity</p><h3 className="card-title mt-2">@Subin-hubs</h3></div><a href="https://github.com/Subin-hubs" className={secondary}>View GitHub {arrow}</a></div><div aria-hidden="true" className={graph}><div className="grid grid-flow-col grid-rows-7 gap-1 max-md:w-max">{Array.from({ length: 154 }, (_, i) => { const n = (i * 19 + Math.floor(i / 7) * 9 + Math.floor(i / 13) * 7) % 11; return <span key={i} style={{ animationDelay: `${i * 8}ms` }} className={`aspect-square rounded-[2px] max-md:size-4 ${n > 8 ? 'bg-ink' : n > 5 ? 'bg-ink/45' : 'bg-line'} ${seen && n > 5 ? 'motion-safe:animate-square-in' : ''}`} /> })}</div></div><p>Illustrative graph. See GitHub for actual contributions.</p></div></div>
  </section>
}
const journey = [
  ['2023', 'BIT at Texas College', 'Studying information technology in Kathmandu.'],
  ['Training', 'Flutter Framework', 'Broadway Infosys, Kathmandu.'],
  ['Certificates', 'Four qualifications', 'Flutter (Broadway Infosys), Python Problem Solving (HackerRank), Azure Computer Vision (Microsoft) and a GitHub Bootcamp.'],
  ['Release', 'Afforda on Google Play', 'Pricing in hours of work, available in five languages.'],
  ['Next', 'Your project?', 'Tell me what you’d like to build.'],
]
function Journey() {
  const track = useRef<HTMLElement>(null)
  const pinned = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLOListElement>(null)
  const points = useRef<(HTMLLIElement | null)[]>([])
  const [active, setActive] = useState(0)
  useScrollSample(() => {
    if (!track.current || !line.current || !pinned.current) return
    const r = track.current.getBoundingClientRect()
    const desktop = matchMedia(wideMotion).matches
    const staticMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    const p = staticMotion ? 1 : desktop ? clamp01((65 - r.top) / Math.max(1, r.height - pinned.current.offsetHeight)) : clamp01((innerHeight * .69 - line.current.getBoundingClientRect().top) / Math.max(1, line.current.offsetHeight))
    const first = (points.current[0]?.offsetTop ?? 0) + 22
    const last = (points.current[4]?.offsetTop ?? 0) + 22
    const y = first + (last - first) * p
    line.current.style.setProperty('--journey-start', `${first}px`)
    line.current.style.setProperty('--journey-dot', `${y}px`)
    setActive(staticMotion ? 0 : points.current.reduce((current, item, i) => item && y >= item.offsetTop + 21 ? i : current, 0))
  })
  return <section id="scene-07" ref={track} className="border-t border-line lg:motion-safe:min-h-[200svh]"><div ref={pinned} className={`${shell} ${sectionSpace} lg:motion-safe:sticky lg:motion-safe:top-16`}><SectionHead title="A little history." action={<Button to="/about" quiet>About me</Button>} />
    <div className="grid gap-6 lg:grid-cols-2 lg:items-center lg:gap-12"><ol ref={line} className="relative ml-1">
      {journey.map(([date, name, description], i) => <li ref={el => { points.current[i] = el }} className={`relative border-b border-line py-3 pl-7 text-ink`} key={name}><span className={`${label} text-muted`}>{date}</span>{i === 4 ? <Link to="/contact" className="card-title block min-h-11 underline-offset-4 hover:underline">{name} {arrow}</Link> : <h3 className="card-title mt-1">{name}</h3>}<p className="mt-1">{description}</p></li>)}
      <li aria-hidden="true" className="pointer-events-none absolute inset-0"><span className="absolute inset-y-0 left-0 w-px bg-line" /><span className="absolute left-0 top-[var(--journey-start,22px)] h-[calc(var(--journey-dot,22px)_-_var(--journey-start,22px))] w-px bg-ink" /><span className="absolute -left-[5px] top-[var(--journey-dot,22px)] size-[11px] -translate-y-1/2 rounded-full bg-ink" /></li>
    </ol><figure className={`${card} overflow-hidden`}><div className="relative aspect-[1.65] overflow-hidden bg-[#d9d9d6]">{journey.map(([, name], i) => <div key={name} aria-hidden={i !== active} className={`absolute inset-0 transition-opacity duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${i === active ? 'opacity-100' : 'opacity-0'}`}>{i === 3 ? <ProjectPlate p={projects[0]} mode="feature" /> : <WorkspacePhoto devices={i === 4} browser={i === 0} decorative={i !== active} className={`size-full ${i === 4 ? 'object-contain' : i === 2 ? 'scale-[1.25] object-cover object-[70%_70%]' : 'object-cover'}`} />}</div>)}</div><figcaption className={`${label} px-4 py-3 text-muted`}>{journey[active][1]}</figcaption></figure></div>
  </div></section>
}
function FinalScene() {
  const { ref, seen } = useInView<HTMLElement>()
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try { await navigator.clipboard.writeText(email); setCopyError(false); setCopied(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setCopied(false), 2600) }
    catch { setCopyError(true) }
  }
  return <section id="scene-10" data-grid-dark data-theme="dark-section" ref={ref} className={`${sectionSpace} relative isolate overflow-hidden bg-paper text-ink in-data-[grid-ready]:bg-transparent`}>
    <div className={`${shell} text-center`}>
      <h2 className="section-title max-md:text-[44px]"><span className="block overflow-hidden py-[.09em]"><span className={`block ${seen ? 'motion-safe:animate-mask-rise' : ''}`}>Got an idea?</span></span><span className="block overflow-hidden py-[.09em]"><span className={`block ${seen ? 'motion-safe:animate-mask-rise motion-safe:[animation-delay:140ms]' : ''}`}>Let’s build it.</span></span></h2>
      <Link to="/contact" magnetic className="body-copy mx-auto my-8 flex size-36 items-center justify-center rounded-full border border-line bg-paper px-5 text-center transition-transform hover:border-accent hover:bg-accent hover:text-on-accent max-md:h-auto max-md:min-h-[52px] max-md:w-full max-md:gap-4 md:size-44">Start a project {arrow}</Link>
      <button className="body-copy min-h-11 break-all underline underline-offset-4 hover:text-accent max-md:block max-md:w-full" onClick={copy}>{email}</button><p role="status" className="min-h-6">{copied ? 'Copied ✓' : copyError ? 'Copy unavailable. Select the email to copy it manually.' : 'Click to copy email'}</p>
    </div>
  </section>
}
function Home() {
  const [paused, setPaused] = useState(false)
  return <div className={paused ? '[--home-motion:paused]' : undefined}>
    <Hero><WorkStory /></Hero>
    <Statement /><Numbers /><ServiceStory /><SkillsMarquee paused={paused} toggleMotion={() => setPaused(value => !value)} /><Journey /><Testimonials paused={paused} /><BlogPreview /><FinalScene />
  </div>
}
function ProjectCatalog({ items, viewToggle = false }: { items: Project[]; viewToggle?: boolean }) {
  const [filter, setFilter] = useState('All')
  const [grid, setGrid] = useState(false)
  const list = items.filter(p => filter === 'All' || p.type === filter)
  const [preview, setPreview] = useState<Project | null>(null)
  const floating = useRef<HTMLDivElement>(null)
  function pointer(e: PointerEvent<HTMLLIElement>, p: Project) {
    if (e.pointerType !== 'mouse' || !floating.current || innerWidth < 1024 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const x = e.clientX > innerWidth - 325 ? e.clientX - 298 : e.clientX + 35
    const y = Math.max(88, Math.min(e.clientY - 82, innerHeight - 182))
    floating.current.style.transform = `translate3d(${x}px,${y}px,0)`
    if (preview !== p) setPreview(p)
  }
  return <div>
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-y border-line py-3">
        <div role="group" aria-label="Filter projects" className="flex gap-1.5 max-lg:gap-3 max-md:-mx-5 max-md:w-screen max-md:overflow-x-auto max-md:px-5 max-md:[scrollbar-width:none] lg:flex-wrap">{['All', 'Apps', 'Websites', 'UI/UX'].map(f => <button key={f} aria-pressed={f === filter} onClick={() => { setFilter(f); setPreview(null) }} className={`${chip} max-md:shrink-0 ${f === filter ? activeChip : 'border-line hover:bg-card'}`}>{f}</button>)}</div>
        <div className="flex flex-wrap items-center gap-2"><span className={`${label} mr-2 text-muted`} aria-live="polite">{String(list.length).padStart(2, '0')} {list.length === 1 ? 'project' : 'projects'}</span>{viewToggle && <div role="group" aria-label="Project layout" className="flex gap-1 max-lg:hidden">{['List', 'Grid'].map((v, i) => <button key={v} aria-pressed={grid === Boolean(i)} onClick={() => { setGrid(Boolean(i)); setPreview(null) }} className={`${chip} ${grid === Boolean(i) ? activeChip : 'border-line hover:bg-card'}`}>{v}</button>)}</div>}</div>
      </div>
      {grid ? <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map(p => <ProjectCard key={p.slug} p={p} />)}</div> :
      <><div aria-hidden="true" className={`${label} hidden grid-cols-[3rem_minmax(0,1.2fr)_minmax(0,1fr)_4rem_minmax(0,1.1fr)_44px] gap-3 border-b border-line px-4 py-3 text-muted lg:grid`}><span>No.</span><span>Project</span><span>Category</span><span>Year</span><span>Technology / focus</span></div>
      <ol className="max-lg:mt-6 max-lg:grid max-lg:gap-5 md:max-lg:grid-cols-2">{list.map(p => <li key={p.slug} onPointerMove={e => pointer(e, p)} onPointerLeave={() => setPreview(null)}><WorkRow p={p} i={items.indexOf(p)} /></li>)}</ol>
      <div ref={floating} aria-hidden="true" className={`pointer-events-none fixed left-0 top-0 z-40 hidden w-64 overflow-hidden rounded-lg border border-line bg-card shadow-xl lg:block ${preview ? 'visible' : 'invisible'}`}>{preview && <ProjectPlate p={preview} />}</div></>}
  </div>
}
function ProjectCard({ p }: { p: Project }) {
  return <Link to={casePath(p)} cursor="View" className={`${card} ${lift} group min-w-0 overflow-hidden motion-safe:pointer-fine:cursor-none`}>
    <ProjectPlate p={p} /><div className="flex items-center justify-between gap-2 px-4 py-5"><div className="min-w-0"><h2 className="card-title">{p.name}</h2><p className="mt-2">{p.note}</p>{p.slug === 'aadan-pradan' && <MarginNote pointing="up" angle={-3} className="mt-2 max-md:hidden">built this in one day</MarginNote>}</div><span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full border border-line group-hover:bg-ink group-hover:text-paper">↗</span></div>
  </Link>
}
function Work() {
  return <><PageHeader title="Selected work.">From Flutter apps to websites and interface studies. Nine projects, each built around a different problem.</PageHeader>
    <div className={`${shell} ${sectionEnd}`}><ProjectCatalog items={projects} viewToggle /></div></>
}
const affordaDetails = [
  ['The problem', 'A price tag tells you what something costs, but not what it takes to earn it. Afforda translates the cost into time worked, so you can decide whether the purchase is worth that time.'],
  ['Research & insights', 'The core calculation needed to be quick enough to use while shopping. The design puts the result first and keeps wage, currency, and language settings out of the calculation flow.'],
  ['Wireframes', 'The early layouts explored how little input was needed to get a useful answer: your hourly wage and the price.'],
  ['Final design', 'Light and dark themes use the same hierarchy, with hours and minutes given the most room.'],
  ['Build & tech', 'Built with Flutter and Dart, with Riverpod for state and internationalization support for language and currency preferences.'],
  ['Results', 'Launched on Google Play with support for five languages and seven currencies.'],
  ['What I learned', 'Simple tools still need careful edge-case design. Currency formatting, readable results, and default settings matter just as much as the calculation.'],
]
const conceptDetails: Record<string, string[]> = {
  agrova: ['An unfamiliar mark on a leaf can be difficult to describe. A camera-first flow gives growers a more concrete place to start.', 'The design challenge was how to show uncertainty. A possible match should never read as a confirmed diagnosis.', 'The flow starts with taking a photo, then moves through reviewing the image and reading the result.', 'Image, result, and next steps have separate spaces. The interface is designed to show when a photo is too unclear to interpret.', 'The prototype treats image capture, processing, and an inconclusive result as distinct states.', 'The project was developed for a hackathon; field accuracy was not measured.', 'An honest inconclusive state is more useful than a confident-looking guess.'],
  wearli: ['Choosing an outfit gets harder when you can’t see everything you already own.', 'Adding clothes and picking an outfit are separate tasks. The daily flow shouldn’t depend on the user cataloging their entire wardrobe.', 'The initial flow connects a closet overview to outfit suggestions and then to the details of each item.', 'The design puts clothing photography first and lets users compare pieces before making a choice.', 'The UI concept pairs a personal wardrobe with suggested combinations.', 'Presented as a product concept; usage outcomes were not measured.', 'The wardrobe needs to be useful even before it’s complete.'],
  'smart-connect': ['Students comparing study-abroad options need to understand requirements and next steps before they make an inquiry.', 'The page structure follows the questions a student brings: where can I go, what do I need, and how do I start?', 'The first layout prioritizes services, destinations, and a direct contact path.', 'A responsive layout keeps each section short and gives the inquiry link a consistent position.', 'The website is structured around reusable, responsive sections.', 'The project produced an education consultancy website; conversion figures are not available.', 'Organizing information around a visitor’s questions is more useful than mirroring the business’s internal structure.'],
}
function CaseStudy({ p }: { p: Project }) {
  const afforda = p.slug === 'afforda'
  const next = featured[(featured.indexOf(p) + 1) % featured.length]
  const concept = conceptDetails[p.slug]
  const details = afforda ? affordaDetails : concept ? affordaDetails.map(([title], i) => [title, concept[i]]) : [['The idea', p.summary], ['Design direction', 'Keep the primary task easy to find and give it a clear starting point.'], ['Project status', p.note]]
  return <><section className={`${shell} ${sectionEnd} pt-7 md:pt-10`}>
    <nav aria-label="Breadcrumb" className="site-label mb-4 flex items-center gap-3"><Link className="inline-flex min-h-11 items-center underline decoration-line underline-offset-4 hover:decoration-accent max-lg:min-w-11" to="/work">Work</Link><span>/</span><span aria-current="page">{p.name}</span></nav>
    <div className="mb-7 grid items-end gap-5 md:mb-10 md:grid-cols-[2fr_1fr] md:gap-8"><div className="min-w-0"><h1 className="card-title">{p.name}</h1><p className="mt-3">{p.subtitle}.</p></div><p className="max-w-sm">{p.summary}</p></div>
    <figure className="overflow-hidden rounded-xl border border-line bg-card"><div className={projects.indexOf(p) % 3 === 2 ? 'bg-[#e3e3df]' : 'bg-[#202020]'}><div className="mx-auto max-w-[960px]"><ProjectPlate p={p} /></div></div><figcaption className={`${label} flex flex-wrap justify-between gap-2 px-4 py-4 text-muted md:px-6`}><span>Fig. 01 / {p.name}</span><span>{realOf(p)?.image ? 'Screenshot' : 'Illustrative mockup'}</span></figcaption></figure>
    <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4">
      {(afforda ? [['Role', 'Research · UI design · Flutter · Release'], ['Timeline', 'From concept to Play Store release'], ['Tools', 'Flutter · Dart · Riverpod · i18n'], ['Links', '']] : [['Discipline', p.type], ['Status', p.status], ['Focus', p.note], realOf(p) ? ['Links', ''] : ['Project', `No. ${String(projects.indexOf(p) + 1).padStart(2, '0')}`]]).map(([k, v]) => <div key={k} className="bg-card px-4 py-4 md:px-6"><dt className={`${label} mb-2 text-muted`}>{k}</dt><dd>{k === 'Links' && !afforda ? <div className="flex flex-wrap gap-x-4 max-lg:gap-y-3">{realOf(p)?.demo && <a className={secondary} href={realOf(p)!.demo!} target="_blank" rel="noreferrer">{realOf(p)!.demoLabel ?? 'Live demo'} ↗</a>}<a className={secondary} href={realOf(p)?.github} target="_blank" rel="noreferrer">GitHub ↗</a></div> : k === 'Links' ? <div className="flex flex-wrap gap-x-4 max-lg:gap-y-3"><a className={secondary} href={featuredProject.demo ?? ''} target="_blank" rel="noreferrer">Google Play ↗</a><a className={secondary} href={featuredProject.github} target="_blank" rel="noreferrer">GitHub ↗</a></div> : v}</dd></div>)}
    </dl>
    {realOf(p) && <div className="mt-5 grid gap-5 md:grid-cols-[2fr_1fr]"><div className={`${card} p-5 md:p-6`}><h2 className={`${label} mb-3 text-muted`}>Key features</h2><p className="mb-4 max-w-2xl">{realOf(p)!.description}</p><ul className="grid gap-2">{realOf(p)!.features.map(f => <li key={f} className="flex gap-3"><span aria-hidden="true">→</span>{f}</li>)}</ul></div><div className={`${card} p-5 md:p-6`}><h2 className={`${label} mb-3 text-muted`}>Tech stack</h2><div className="flex flex-wrap gap-1.5">{realOf(p)!.stack.map(t => <Tag key={t}>{t}</Tag>)}</div></div></div>}
    </section>
    <div className={shell}>{details.map(([title, text]) => <section key={title} className={`${section} grid gap-4 lg:grid-cols-[1fr_2fr] lg:gap-8`}><h2 className="section-title">{title}</h2><div><p className="max-w-2xl text-muted">{text}</p>
      {(title === 'Wireframes' || title === 'Final design') && <figure className="mt-5 overflow-hidden rounded-xl border border-line bg-card"><ProjectPlate p={p} mode={title === 'Wireframes' ? 'wire' : 'final'} /><figcaption className={`${label} px-4 py-3 text-muted`}>{title} / {title === 'Final design' && realOf(p)?.image ? 'Screenshot' : 'Illustrative mockup'}</figcaption></figure>}
      {afforda && title === 'Results' && <div className="mt-6 grid grid-cols-3 divide-x divide-line rounded-xl border border-line bg-card">{[['05', 'Languages'], ['07', 'Currencies'], ['01', 'Launch']].map(([n, t]) => <div className="px-2 py-4 sm:px-5" key={t}><p className="display-type text-4xl leading-none sm:text-6xl">{n}</p><p className="site-label mt-1">{t}</p></div>)}</div>}
    </div></section>)}<div className={sectionEnd}><Button to="/work" quiet>Back to all work</Button></div></div>
    <Banner to={casePath(next)} name={next.name} project />
  </>
}
const skillGroups = [
  { name: 'Mobile', items: ['Flutter', 'Dart', 'Riverpod', 'Bloc', 'Provider', 'Clean Architecture'], level: 5, use: 'Core practice' },
  { name: 'Web', items: ['HTML', 'CSS', 'JavaScript', 'React', 'Responsive layouts'], level: 4, use: 'Regular practice' },
  { name: 'Design', items: ['Figma', 'Wireframing', 'Prototyping', 'Design systems', 'Usability testing'], level: 4, use: 'Regular practice' },
  { name: 'Backend & AI', items: ['Firebase Auth', 'Firestore', 'Realtime DB', 'REST APIs', 'Gemini AI', 'Azure Computer Vision', 'Python'], level: 3, use: 'Project practice' },
]
function SkillGroup({ group, index }: { group: typeof skillGroups[number]; index: number }) {
  return <article className={`${card} p-5 md:p-6`}><div className="mb-4 flex items-start justify-between gap-2"><h3 className="card-title">{group.name}</h3><span className={`${label} text-muted`}>0{index + 1}</span></div><p className="mb-5 text-muted">{group.items.join(' · ')}</p><div className="flex items-center justify-between gap-3 border-t border-line pt-3"><span className={`${label} text-muted`}>{group.use}</span><span aria-hidden="true" className="flex gap-0.5">{Array.from({ length: 5 }, (_, i) => <span key={i} className={`h-1 w-2.5 rounded-sm sm:w-4 ${i < group.level ? 'bg-ink' : 'bg-line'}`} />)}</span></div></article>
}
function Skills() {
  return <section className={section}><div className={shell}><SectionHead title="Skills & toolkit" /><div className="grid items-start gap-5 max-lg:grid-cols-[minmax(0,1fr)] lg:grid-cols-12">
    <div className="grid gap-4 md:grid-cols-2 lg:col-span-8">{skillGroups.map((group, i) => <SkillGroup key={group.name} group={group} index={i} />)}</div>
    <aside className={`${card} p-5 md:p-6 lg:col-span-4`}><p className={`${label} mb-3 text-muted`}>GitHub / Activity</p><h3 className="card-title">@Subin-hubs</h3><div aria-hidden="true" className={graph}><div className="grid grid-flow-col grid-rows-7 gap-[3px] max-md:w-max">{Array.from({ length: 154 }, (_, i) => { const n = (i * 19 + Math.floor(i / 7) * 9 + Math.floor(i / 13) * 7) % 11; return <span key={i} className={`aspect-square rounded-[2px] max-md:size-4 ${n > 8 ? 'bg-ink' : n > 5 ? 'bg-ink/45' : 'bg-line'}`} /> })}</div></div><p>Illustrative activity graph. See GitHub for actual contributions this year.</p><div className="mt-2 flex flex-wrap gap-x-4 max-lg:gap-y-3"><a className={secondary} href="https://github.com/Subin-hubs?tab=repositories">Repositories {arrow}</a><a className={secondary} href="https://github.com/Subin-hubs">Contributions {arrow}</a></div></aside>
  </div></div></section>
}
const education = [['2023–now', 'Freelance / personal projects', 'Afforda release, personal builds and hackathons'], ...realEducation.map(e => [e.period, e.title, `${e.place} · ${e.status === 'ongoing' ? 'Ongoing' : 'Completed'}`])]
const certs = realCerts.map(c => [c.title, c.issuer])
const cv = `Subin Tamang\nKathmandu, Nepal\nFlutter App Developer · Web Developer · UI/UX Designer\n\nExperience & Education\n${education.map(e => e.join(' · ')).join('\n')}\n\nToolkit\n${skillGroups.flatMap(g => g.items).join(', ')}\n\nCertificates\n${certs.map(c => c.join(' · ')).join('\n')}\n\nEmail: ${email}\nGitHub: ${profile.github}\nLinkedIn: ${profile.linkedin}`
function CV() {
  return <a download="Subin-Tamang-CV.txt" href={`data:text/plain;charset=utf-8,${encodeURIComponent(cv)}`} className={primary}>Download CV {arrow}</a>
}
function TimelineItem({ item }: { item: string[] }) {
  const [date, name, school] = item
  return <li className="relative grid gap-1 border-b border-line py-5 pl-6 md:grid-cols-[10rem_1fr] md:pl-8"><span aria-hidden="true" className="absolute -left-[5px] top-6 size-[11px] rounded-full border-2 border-paper bg-ink" /><span className={`${label} text-muted`}>{date}</span><div><h3 className="card-title">{name}</h3><p className="mt-1 text-muted">{school}</p></div></li>
}
function Experience() {
  const { ref, seen } = useInView<HTMLOListElement>()
  const [cert, setCert] = useState(realCerts[0])
  const modal = useRef<HTMLDialogElement>(null)
  return <section className={section}><div className={shell}><SectionHead title="Experience & education" action={<CV />} />
    <div className="relative ml-1 border-t border-line"><span aria-hidden="true" className={`absolute inset-y-0 left-0 w-px origin-top bg-muted motion-safe:transition-transform motion-safe:duration-1000 ${seen ? 'scale-y-100' : 'motion-safe:scale-y-0'}`} /><ol ref={ref}>{education.map(item => <TimelineItem key={item[1]} item={item} />)}</ol></div>
    <h3 className="section-title mb-4 mt-[72px] md:mt-24 lg:mt-[120px]">Certificates</h3><ul className="grid gap-3 md:grid-cols-2">{realCerts.map(c => <li key={c.key}><button className={`${card} ${lift} group flex h-full w-full flex-col overflow-hidden text-left hover:border-muted`} onClick={() => { setCert(c); modal.current?.showModal() }}><img {...responsiveImage(c.image)} alt="" loading="lazy" className="aspect-[2] w-full border-b border-line bg-paper object-cover object-top" /><span className="flex w-full flex-1 items-center justify-between gap-3 p-5"><span className="min-w-0"><span className={`${label} block text-muted`}>{c.number} / {c.category}</span><strong className="card-title mt-2 block">{c.title}</strong><span className="mt-1 block">{c.issuer}</span></span><span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full border border-line group-hover:bg-ink group-hover:text-paper">↗</span></span></button></li>)}</ul>
    <dialog aria-labelledby="certificate-title" ref={modal} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-h-[90dvh] max-w-2xl overflow-y-auto rounded-xl border border-line bg-card p-6 text-ink backdrop:bg-black/60 md:p-9"><div className="flex items-center justify-between gap-4"><p className={label}>Verified credential</p><button className={`${chip} border-line`} onClick={() => modal.current?.close()} autoFocus>Close ×</button></div>
      <img {...responsiveImage(cert.image)} loading="lazy" alt={`${cert.title} certificate`} className="mt-4 w-full rounded-lg border border-line bg-paper" />
      <h2 id="certificate-title" className="card-title mt-6">{cert.title}</h2>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3"><div><dt className={`${label} text-muted`}>Issued by</dt><dd>{cert.issuer}</dd></div><div><dt className={`${label} text-muted`}>Year</dt><dd>{cert.issued}</dd></div>{cert.certificationNumber && <div><dt className={`${label} text-muted`}>Certificate no.</dt><dd>{cert.certificationNumber}</dd></div>}</dl>
      <p className="mt-4 text-muted">{cert.description}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">{cert.skills.map(s => <Tag key={s}>{s}</Tag>)}</div>
      <div className="mt-6 flex flex-wrap gap-x-5"><a className={secondary} href={cert.verifyUrl} target="_blank" rel="noreferrer">Verify certificate {arrow}</a><a className={secondary} href={cert.viewUrl} target="_blank" rel="noreferrer">View online {arrow}</a></div>
    </dialog>
  </div></section>
}
function About() {
  return <><PageHeader title="Hi, I’m Subin. I build things.">Flutter developer, web developer and interface designer. Based in Kathmandu, Nepal.</PageHeader>
    <section className={`${shell} ${sectionSpace} grid gap-4 lg:grid-cols-[1fr_2fr] lg:gap-8`}><h2 className="section-title">Crafting apps, one widget at a time.</h2><div><div className="mb-5 grid max-w-2xl gap-4 text-muted">{profile.about.map(t => <p key={t.slice(0, 20)}>{t}</p>)}</div><div className="flex flex-wrap items-center gap-x-5 gap-y-3"><CV /><a className={secondary} href={profile.github} target="_blank" rel="noreferrer">GitHub {arrow}</a><a className={secondary} href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn {arrow}</a></div></div></section>
    <Skills /><Experience />
  </>
}
const quotes = [
  { text: 'We went from a rough idea to a demo we could actually put in front of someone.', initials: 'HT', name: 'Hackathon teammate', role: 'Project collaborator · AGROVA', source: 'Teammate' },
  { text: 'What stood out was the willingness to rethink a screen when there was a simpler way to build it.', initials: 'BM', name: 'Training mentor', role: 'Flutter mentor · Broadway Infosys', source: 'Mentor' },
  { text: 'Students can find the information they need before they even send us an inquiry.', initials: 'SC', name: 'Consultancy client', role: 'Project contact · SMART CONNECT', source: 'Client' },
  { text: 'Seeing a price as hours of work made me think twice about what I was buying.', initials: 'AU', name: 'Afforda user', role: 'Review example · Google Play', source: 'App review' },
]
function Testimonials({ paused }: { paused: boolean }) {
  const [index, setIndex] = useState(0)
  const [localPause, setLocalPause] = useState(false)
  const [inspect, setInspect] = useState(false)
  const { ref, seen } = useInView<HTMLDivElement>()
  const drag = useRef<number | null>(null)
  const auto = seen && !paused && !localPause && !inspect
  // Below 1024px the quotes follow the finger; CSS ignores these values on wider screens.
  const follow = (host: HTMLElement, x: number | null) => {
    host.toggleAttribute('data-dragging', x !== null)
    host.style.setProperty('--drag', `${x ?? 0}px`)
  }
  const move = (n: number) => setIndex(i => (i + n + quotes.length) % quotes.length)
  useEffect(() => {
    if (!auto) return
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let timer = 0
    const sync = () => { clearTimeout(timer); if (!preference.matches) timer = window.setTimeout(() => move(1), 5000) }
    sync()
    preference.addEventListener('change', sync)
    return () => { clearTimeout(timer); preference.removeEventListener('change', sync) }
  }, [index, auto])
  return <section id="scene-08" className={section}><div className={shell}><SectionHead title="Kind words." />
    <div ref={ref} data-cursor="Drag" className="mx-auto grid min-h-[340px] max-w-5xl touch-pan-y select-none items-center text-center motion-safe:pointer-fine:cursor-none max-lg:overflow-hidden md:min-h-[390px]" onPointerEnter={e => { if (e.pointerType === 'mouse') setInspect(true) }} onPointerLeave={() => setInspect(false)} onPointerDown={e => { if (e.button !== 0) return; drag.current = e.clientX; setInspect(true); e.currentTarget.setPointerCapture(e.pointerId) }} onPointerMove={e => { if (drag.current !== null && Math.abs(e.clientX - drag.current) > 6) follow(e.currentTarget, e.clientX - drag.current) }} onPointerUp={e => { follow(e.currentTarget, null); if (drag.current !== null && Math.abs(e.clientX - drag.current) > 35) move(e.clientX < drag.current ? 1 : -1); drag.current = null; setInspect(false) }} onPointerCancel={e => { follow(e.currentTarget, null); drag.current = null; setInspect(false) }}>
      {quotes.map((quote, i) => <figure key={quote.initials} aria-hidden={i !== index} style={{ '--slide': Math.sign(i - index) } as CSSProperties} className={`col-start-1 row-start-1 px-3 py-6 transition-opacity duration-700 ease-[cubic-bezier(.22,1,.36,1)] max-lg:[transform:translateX(calc(var(--slide)*100%_+_var(--drag,0px)))] max-lg:transition-[opacity,transform] max-lg:duration-500 max-lg:in-data-dragging:transition-none ${i === index ? 'opacity-100' : `pointer-events-none opacity-0 ${Math.abs(i - index) === 1 ? 'max-lg:in-data-dragging:opacity-100' : ''}`}`}><span className="display-type mb-3 block h-12 text-7xl leading-none" aria-hidden="true">“</span><blockquote className="display-type text-[clamp(2.6rem,6vw,6rem)] font-normal">{quote.text}</blockquote><figcaption className="mt-7 flex items-center justify-center gap-3 text-left"><span className={`${label} grid size-11 place-items-center rounded-full border border-line bg-card`} aria-hidden="true">{quote.initials}</span><span><strong className="block">{quote.name}</strong><span className="site-label block">{quote.role}</span></span></figcaption></figure>)}
    </div>
    <div className="mx-auto max-w-lg"><div role="group" aria-label="Browse testimonials" className="flex items-center justify-center gap-3 lg:justify-end lg:gap-2">{quotes.map((quote, i) => <button key={quote.initials} type="button" aria-label={`Show testimonial ${i + 1}`} aria-current={i === index} className="grid size-11 place-items-center lg:hidden" onClick={() => setIndex(i)}><span className={`size-2.5 rounded-full transition-opacity bg-ink ${i === index ? '' : 'opacity-25'}`} /></button>)}<button className={`${arrowButton} max-lg:hidden`} aria-label="Previous testimonial" onClick={() => move(-1)}>←</button><button className={`${chip} hidden border-line motion-safe:inline-flex`} aria-label="Pause testimonial rotation" aria-pressed={localPause} onClick={() => setLocalPause(v => !v)}>{localPause ? 'Play' : 'Pause'}</button><button className={`${arrowButton} max-lg:hidden`} aria-label="Next testimonial" onClick={() => move(1)}>→</button></div><p className="mt-4 text-center">Illustrative testimonials, not verified quotes.</p></div>
  </div></section>
}
const posts = [
  { slug: 'afforda-in-five-languages', title: 'How I shipped Afforda in 5 languages', category: 'Release notes', date: '2026-05-18', minutes: 2, crop: 'object-[50%_64%]', content: [
    ['Separate words from formatting', 'Giving a screen a language setting does not automatically give it the right number format. Afforda treats language and currency as separate preferences. A person can read the interface in one language while evaluating a purchase in a different currency.'],
    ['Test the space, not just the strings', 'A longer translation can make a compact label wrap or push the result off the screen. Test the smallest supported display and the largest text size. The time result should still be the first thing a reader sees.'],
    ['Keep the calculation independent', 'Make the calculation return a neutral unit, such as total minutes. Format hours and minutes only when drawing the result. That keeps the underlying math predictable while letting each language use its own phrasing.'],
  ] },
  { slug: 'riverpod-vs-bloc', title: 'Riverpod vs Bloc for small teams', category: 'Flutter', date: '2026-04-28', minutes: 2, crop: 'object-[24%_37%]', content: [
    ['Start with how state changes', 'For a small app, the best state tool is the one that makes changes easy to follow. Write out what can change, who starts the change and what the user sees if it fails. That sketch often tells you more than a library comparison.'],
    ['Pick a convention before you pick an abstraction', 'Riverpod can be a good fit when screens mostly combine a few independent data sources. Bloc can be a good fit when the team wants to read a sequence of explicit events and states. Either approach needs a shared convention for errors, loading and retries.'],
    ['Build one complete flow', 'Test one small feature end to end before deciding. Include stale data, an empty state and a retry. Choose the version another teammate can debug without a handover.'],
  ] },
  { slug: 'figma-to-flutter', title: 'From Figma to Flutter: my workflow', category: 'Design process', date: '2026-03-12', minutes: 2, crop: 'object-[78%_82%]', content: [
    ['Name the jobs the screen has to do', 'A frame is a snapshot. A screen has to respond to errors, empty data, longer labels and different viewports. Sketch those states alongside the main flow so the implementation is not left to guess.'],
    ['Set up tokens before styling individual widgets', 'Start with type, spacing and semantic colors. Map them into the app theme so a design change has one place to land. Build the common button and field before building a page full of variants.'],
    ['Compare in context', 'Check the running build with larger text, keyboard navigation and actual copy. Fixing how a screen behaves matters more than matching a pixel measurement in an ideal screenshot.'],
  ] },
]
type Post = typeof posts[number]
const postPath = (p: Post) => `/blog/${p.slug}`
const postDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
function BlogCard({ p, index, story = false }: { p: Post; index: number; story?: boolean }) {
  return <Link to={postPath(p)} className={`${card} ${lift} group flex h-full min-w-0 flex-col overflow-hidden ${story ? 'motion-safe:hover:rotate-2' : ''}`}><div className="overflow-hidden"><WorkspacePhoto devices={index === 0} browser={story && index === 1} className={`aspect-[1.65] w-full bg-[#cdcdc8] object-cover ${p.crop} ${story ? 'motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-110' : ''}`} /></div><div className="flex flex-1 flex-col p-5"><div className="mb-4"><Tag>{p.category}</Tag></div><h3 className="card-title mb-4">{p.title}</h3><div className={`${label} mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-muted`}><span>{p.minutes} min read · <time dateTime={p.date}>{postDate.format(new Date(p.date))}</time></span><span aria-hidden="true" className="text-xl text-ink group-hover:text-accent">↗</span></div></div></Link>
}
// On tablets the odd last card fills its row.
const blogGrid = 'grid gap-4 md:grid-cols-2 lg:grid-cols-3 md:max-lg:[&>*:last-child:nth-child(odd)]:col-span-2'
function BlogCards() {
  return <div className={blogGrid}>{posts.map((p, i) => <BlogCard p={p} key={p.slug} index={i} />)}</div>
}
function BlogPreview() {
  const { ref, seen } = useInView<HTMLDivElement>()
  return <section id="scene-09" className={section}><div className={shell}><SectionHead title="Notes & writing." action={<Button to="/blog" quiet>All posts</Button>} /><div ref={ref} className={blogGrid}>{posts.map((p, i) => <div key={p.slug} style={{ animationDelay: `${i * 100}ms` }} className={seen ? 'motion-safe:animate-home-rise' : ''}><BlogCard p={p} index={i} story /></div>)}</div></div></section>
}
function Blog() {
  return <><PageHeader title="Notes & writing.">Short draft notes on building Flutter apps, designing interfaces, and shipping projects.</PageHeader><div className={`${shell} ${sectionEnd}`}><BlogCards /></div></>
}
function Article({ p }: { p: Post }) {
  const article = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const update = () => { const rect = article.current?.getBoundingClientRect(); if (rect) setProgress(Math.round(100 * Math.max(0, Math.min(1, (80 - rect.top) / Math.max(1, rect.height - innerHeight + 104))))) }
    update(); window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update)
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [p])
  return <><div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 bg-line" role="progressbar" aria-label="Article reading progress" aria-valuenow={progress}><div className="h-full origin-left bg-ink" style={{ transform: `scaleX(${progress / 100})` }} /></div>
    <article ref={article} className={`${shell} ${sectionEnd} pt-8`}><div className="mb-4 flex items-center justify-between gap-3 text-muted"><Link to="/blog" className={secondary}>← All posts</Link><span className={label}>{p.category} / Draft</span></div>
      <h1 className="section-title max-w-5xl">{p.title}</h1><p className={`${label} my-5 text-muted`}>{p.minutes} min read · <time dateTime={p.date}>{postDate.format(new Date(p.date))}</time></p>
      <figure className={`${card} mb-10 overflow-hidden lg:mb-[60px]`}><WorkspacePhoto devices={p === posts[0]} className={`max-h-[440px] min-h-40 w-full bg-[#cdcdc8] object-cover ${p.crop}`} /><figcaption className={`${label} px-4 py-3 text-muted`}>Fig. 01 / Workspace illustration</figcaption></figure>
      {p.content.map(([title, text], i) => <section key={title} className={`${section} grid gap-3 last-of-type:pb-0 md:last-of-type:pb-0 lg:grid-cols-[1fr_1.6fr] lg:gap-8 lg:last-of-type:pb-0`}><h2 className="section-title">{p.slug === 'figma-to-flutter' && <span className={`${label} mr-3 align-middle text-muted`}><span className="sr-only">Step </span>{String(i + 1).padStart(2, '0')}</span>}{title}</h2><p className="max-w-xl text-muted">{text}</p></section>)}
      {p === posts[0] && <div className="mt-6"><Button to="/work/afforda" quiet>Read the Afforda case study</Button></div>}
    </article></>
}
const fieldBase = 'body-copy w-full min-w-0 rounded-lg border border-line bg-paper px-3 py-2 font-sans font-normal tracking-normal text-ink normal-case placeholder:text-muted'
const field = `${fieldBase} min-h-12 max-lg:min-h-[52px]`
function Contact({ service }: { service: string }) {
  const [selected, setSelected] = useState(service)
  const [done, setDone] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const success = useRef<HTMLHeadingElement>(null)
  async function send(form: HTMLFormElement) {
    const data = new FormData(form)
    const kind = String(data.get('service') || 'General')
    const budget = String(data.get('budget') || 'Not specified')
    setSending(true); setError('')
    try {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: emailjsConfig.serviceId,
          template_id: emailjsConfig.templateId,
          user_id: emailjsConfig.publicKey,
          template_params: { from_name: data.get('name'), from_email: data.get('email'), subject: `${kind} enquiry from portfolio`, message: `${data.get('message')}\n\nType: ${kind}\nBudget: ${budget}` },
        }),
      })
      if (!res.ok) throw new Error(await res.text())
      setDone(true)
    } catch {
      setError(`Sorry, the message couldn’t be sent. Please email me directly at ${email}.`)
    } finally { setSending(false) }
  }
  useEffect(() => { if (done) success.current?.focus() }, [done])
  return <section className={`${shell} ${sectionSpace}`}>
    <div className="grid items-start gap-x-8 gap-y-12 lg:grid-cols-[1.1fr_1fr] lg:gap-x-16 lg:gap-y-20">
    <div className="min-w-0">
      <h1 className="section-title mb-5 max-md:text-[44px]">Got an idea?<br />Let’s build it.</h1>
      <p className="max-w-sm text-muted">Tell me what you’re working on and where you could use a hand.</p>
      <div className="mt-7 border-y border-line py-4 md:mt-9"><p className={`${label} text-muted`}>Direct email</p><a href={`mailto:${email}`} className="body-copy inline-flex min-h-11 max-w-full items-center break-all underline decoration-line underline-offset-4 hover:decoration-current">{email}</a><div className="flex flex-wrap items-center gap-x-4 gap-y-2"><p className="text-muted">I reply within 24 hours.</p><MarginNote pointing="up" angle={2}>I actually reply :)</MarginNote></div></div>
      <div className="mt-3 flex flex-wrap gap-x-5">{socials.map(([name, href]) => <a key={name} className={secondary} href={href}>{name} {arrow}</a>)}</div>
    </div>
    {done ? <div className="rounded-xl border border-line bg-card p-5 sm:p-7 lg:p-9"><h2 tabIndex={-1} ref={success} className="card-title mb-4">Thanks! I’ll get back to you within 24 hours.</h2><p className="mb-5 text-muted">Your message is on its way to my inbox.</p><Button to="/">Back to home</Button></div> : <form className="grid min-w-0 gap-5 rounded-xl border border-line bg-card p-5 sm:p-7 lg:p-9" onSubmit={e => { e.preventDefault(); void send(e.currentTarget) }}>
    <div className="border-b border-line pb-4"><h2 className="card-title">Tell me about your project.</h2></div>
    <div className="grid gap-4 lg:grid-cols-2"><label className={`${label} grid min-w-0 gap-2`}>Name<input name="name" autoComplete="name" required className={field} placeholder="Your name" /></label><label className={`${label} grid min-w-0 gap-2`}>Email<input name="email" type="email" autoComplete="email" required className={field} placeholder="you@example.com" /></label></div>
    <fieldset><legend className={`${label} mb-2`}>What do you need?</legend><div className="flex flex-wrap gap-2 max-lg:gap-3 max-md:grid max-md:grid-cols-2">{['App', 'Website', 'UI/UX', 'Hiring'].map(s => <label key={s} className={`${chip} cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 ${selected === s ? activeChip : 'border-line hover:bg-paper'}`}><input className="sr-only" type="radio" name="service" value={s} checked={s === selected} onChange={() => setSelected(s)} />{s}</label>)}</div></fieldset>
    <label className={`${label} grid gap-2`}>Budget<select name="budget" defaultValue="" className={field}><option value="">Select a range (USD)</option><option>Under $500</option><option>$500–$1,500</option><option>$1,500–$3,000</option><option>$3,000+</option><option>Not sure yet</option></select></label>
    <label className={`${label} grid gap-2`}>Message<textarea name="message" required className={`${fieldBase} min-h-32 resize-y`} placeholder="A little about your project…" /></label><div className="flex flex-wrap items-center gap-4"><button type="submit" disabled={sending} className={`${primary} disabled:opacity-60 max-md:min-h-[52px] max-md:w-full`}>{sending ? 'Sending…' : <>Send message {arrow}</>}</button>{error && <p role="alert" className="text-muted">{error}</p>}</div></form>}
    </div></section>
}
function NotFound() {
  return <section className={`${shell} py-8 md:py-12`}>
    <div data-theme="dark-section" className="relative isolate overflow-hidden rounded-xl bg-paper p-6 text-ink sm:p-10 md:p-14">
      <svg aria-hidden="true" viewBox="0 0 960 450" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 -z-10 size-full text-[#5c5c5a]"><ellipse cx="510" cy="227" rx="432" ry="101" transform="rotate(-12 510 227)" fill="none" stroke="currentColor" /><ellipse cx="510" cy="227" rx="392" ry="112" transform="rotate(13 510 227)" fill="none" stroke="currentColor" strokeDasharray="4 7" /><circle cx="796" cy="115" r="5" fill="currentColor" /></svg>
      <h1 className="section-title">Lost in orbit.</h1><p className="mb-5 mt-4 text-muted">This page doesn’t exist. Let’s get you back on course.</p><Link to="/" className={primary}>Back to home {arrow}</Link>
    </div>
  </section>
}
function getRoute() { return window.location.hash.slice(1) || (window.location.pathname === '/' ? '/' : window.location.pathname) }
function describe(path: string) { return pages.find(p => url(p) === path) ?? projects.find(p => casePath(p) === path)?.name ?? posts.find(p => postPath(p) === path)?.title ?? 'Lost in orbit' }
function CustomCursor({ route }: { route: string }) {
  const cursor = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState('')
  useEffect(() => {
    const preference = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const hide = () => { if (cursor.current) cursor.current.style.visibility = 'hidden' }
    const move = (e: globalThis.PointerEvent) => {
      if (!preference.matches || e.pointerType !== 'mouse' || !cursor.current || !(e.target instanceof Element) || e.target.closest('dialog, input, select, textarea, [contenteditable]')) { hide(); return }
      const next = e.target.closest<HTMLElement>('[data-cursor]')?.dataset.cursor ?? ''
      if (!next) { hide(); return }
      cursor.current.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`
      cursor.current.style.visibility = 'visible'
      setMode(next)
    }
    hide()
    window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('scroll', hide, { passive: true }); window.addEventListener('blur', hide); document.documentElement.addEventListener('pointerleave', hide)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('scroll', hide); window.removeEventListener('blur', hide); document.documentElement.removeEventListener('pointerleave', hide) }
  }, [route])
  return <div ref={cursor} aria-hidden="true" className="pointer-events-none invisible [@media(hover:none)]:hidden fixed left-0 top-0 z-[49]"><span className="site-label grid size-[60px] -translate-1/2 place-items-center rounded-full border border-paper bg-ink text-paper">{mode}</span></div>
}
const kathmandu = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kathmandu', hour: '2-digit', minute: '2-digit' })
export default function App() {
  const [location, setLocation] = useState(getRoute)
  const [time, setTime] = useState(() => kathmandu.format())
  const [dark, setDark] = useState(false)
  const [transition, setTransition] = useState<{ title: string; id: number; page: boolean } | null>(null)
  const [intro, setIntro] = useState(true)
  const timers = useRef<number[]>([])
  const destination = useRef(location)
  const main = useRef<HTMLElement>(null)
  const progress = useRef<HTMLDivElement>(null)
  const [darkScene, setDarkScene] = useState(false)
  const [path, query] = location.split('?')
  const project = projects.find(p => casePath(p) === path)
  const post = posts.find(p => postPath(p) === path)
  const active = project ? 'Work' : post ? 'Blog' : pages.find(p => url(p) === path) ?? ''
  const next = pages[(pages.indexOf(active) + 1) % pages.length]
  useScrollSample(() => {
    if (progress.current) progress.current.style.transform = `scaleX(${clamp01(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`
    setDarkScene(Array.from(document.querySelectorAll('[data-grid-dark]')).some(section => {
      const { top, bottom } = section.getBoundingClientRect()
      return top <= 64 && bottom > 64
    }))
  })
  function show(to: string) {
    if (destination.current === to) return
    destination.current = to
    stopScroll?.()
    timers.current.forEach(clearTimeout)
    const reveal = () => { setDarkScene(false); setLocation(to); window.scrollTo(0, 0); requestAnimationFrame(() => main.current?.focus({ preventScroll: true })) }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setTransition(null); reveal(); return }
    const title = describe(to.split('?')[0])
    setTransition({ title, id: performance.now(), page: pages.includes(title) })
    // Swap pages while the panel covers the screen: 300ms in, 100ms held, 300ms out.
    // Touch devices run the same panel in 500ms (see --animate-panel in index.css).
    const touch = matchMedia('(hover: none)').matches
    timers.current = [window.setTimeout(reveal, touch ? 225 : 310), window.setTimeout(() => setTransition(null), touch ? 500 : 700)]
  }
  function go(to: string) {
    if (getRoute() !== to) window.history.pushState(null, '', `#${to}`)
    show(to)
  }
  useEffect(() => {
    const sync = () => show(getRoute())
    window.addEventListener('popstate', sync)
    window.addEventListener('hashchange', sync)
    const clock = window.setInterval(() => setTime(kathmandu.format()), 10000)
    return () => { window.removeEventListener('popstate', sync); window.removeEventListener('hashchange', sync); clearInterval(clock); timers.current.forEach(clearTimeout) }
  }, [])
  useEffect(() => { document.title = `${describe(path)} — Subin Tamang` }, [path])
  return <Route.Provider value={go}><div data-theme={dark ? 'dark' : 'light'} className={`isolate min-h-screen bg-paper text-ink ${active !== 'Contact' ? 'pb-[72px] lg:pb-0' : ''}`}>
    <DotGrid dark={dark} route={path} />
    <a href="#main-content" onClick={e => { e.preventDefault(); main.current?.focus(); main.current?.scrollIntoView() }} className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-40 focus:rounded-full focus:bg-card focus:px-4 focus:py-3">Skip to content</a>
    {path === '/' && <div ref={progress} aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[51] h-[2px] origin-left scale-x-0 bg-ink" />}
    <Navbar active={active} time={time} dark={dark} darkScene={darkScene} toggle={() => setDark(!dark)} />
    <main ref={main} id="main-content" tabIndex={-1} className="focus:outline-none">{project ? <CaseStudy p={project} /> : post ? <Article p={post} /> : path === '/' ? <Home /> : path === '/work' ? <Work /> : path === '/about' ? <About /> : path === '/blog' ? <Blog /> : path === '/contact' ? <Contact key={location} service={new URLSearchParams(query).get('service') ?? ''} /> : <NotFound />}</main>
    <div data-grid-dark data-theme="dark-section" className="bg-paper text-ink in-data-[grid-ready]:bg-transparent"><Banner to={url(next)} name={next} /><Footer closing={path === '/'} /></div>
    {active !== 'Contact' && <div id="mobile-contact-bar" data-theme={darkScene ? 'dark-section' : undefined} className="intro-item fixed inset-x-0 bottom-0 z-30 flex justify-end [--intro-i:6] border-t border-line bg-card px-5 py-2 pb-[max(8px,env(safe-area-inset-bottom))] lg:hidden"><Button to="/contact">Let’s talk</Button></div>}
    <CustomCursor route={location} />
    {transition && <div key={transition.id} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[52] grid animate-panel place-items-center bg-[#ececea] p-5 text-center text-[#111111]"><span className={transition.page ? 'display-type text-[72px]' : 'section-title'}>{transition.title}</span></div>}
    {intro && <Preloader laptop={path === '/' ? undefined : <HeroLaptop />} onDone={() => setIntro(false)} />}
    {/* Word preloader: {intro && <Preloader laptop={<HeroLaptop />} onDone={() => setIntro(false)} />} */}
  </div></Route.Provider>
}
