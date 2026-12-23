// Part of the word-cycling preloader. See WordPreloader.tsx for how to switch it back on.
export {}
// ----------------------------------------------------------------------------
// // A pen sketch of the hero laptop. Units are percent of the hero laptop's square frame,
// // already projected through its lid angle (-68deg) and perspective (3.4x its width),
// // so the drawing sits exactly over the real one when they cross-fade.
// type Point = [number, number]
// type Stroke = { d: string; from: number; to: number }
//
// // A fixed seed keeps the hand-drawn wobble the same on every load.
// let seed = 11
// function random() {
//   seed = (seed * 16807) % 2147483647
//   return seed / 2147483647
// }
// const jitter = (amount: number) => (random() * 2 - 1) * amount
// const n = (value: number) => Number(value.toFixed(2))
// function toward([ax, ay]: Point, [bx, by]: Point, distance: number): Point {
//   const length = Math.hypot(bx - ax, by - ay) || 1
//   return [ax + (bx - ax) / length * distance, ay + (by - ay) / length * distance]
// }
// /** One pen line, bowed a little instead of ruler-straight. */
// function bow(a: Point, b: Point, wobble: number) {
//   const at = (share: number) => `${n(a[0] + (b[0] - a[0]) * share + jitter(wobble))} ${n(a[1] + (b[1] - a[1]) * share + jitter(wobble))}`
//   return `C${at(.33)} ${at(.67)} ${n(b[0])} ${n(b[1])}`
// }
// /** Each side is its own stroke that rounds the corner and runs on by an uneven amount. */
// function sides(points: Point[], radius: number, wobble: number): Stroke[] {
//   return points.map((point, i) => {
//     const corner = points[(i + 1) % points.length], after = points[(i + 2) % points.length]
//     const start = toward(point, corner, radius - random() * 1.4)
//     const end = toward(corner, point, radius)
//     const run = toward(corner, after, radius + .4 + random() * 2.2)
//     return {
//       d: `M${n(start[0] + jitter(wobble))} ${n(start[1] + jitter(wobble))}${bow(start, end, wobble)}Q${n(corner[0] + jitter(wobble))} ${n(corner[1] + jitter(wobble))} ${n(run[0] + jitter(wobble))} ${n(run[1] + jitter(wobble))}`,
//       from: i / points.length,
//       to: (i + 1) / points.length,
//     }
//   })
// }
// /** A box drawn without lifting the pen, not quite closing where it began. */
// function loop(x1: number, y1: number, x2: number, y2: number, radius: number, wobble: number) {
//   const points = ([[x1, y1], [x2, y1], [x2, y2], [x1, y2]] as Point[]).map(([x, y]): Point => [x + jitter(wobble), y + jitter(wobble)])
//   let d = ''
//   points.forEach((point, i) => {
//     const corner = points[(i + 1) % 4], after = points[(i + 2) % 4]
//     const start = toward(point, corner, radius), end = toward(corner, point, radius)
//     const next = toward(corner, after, i === 3 ? radius + random() * radius : radius)
//     if (!i) d = `M${n(start[0])} ${n(start[1])}`
//     d += `${bow(start, end, wobble)}Q${n(corner[0])} ${n(corner[1])} ${n(next[0])} ${n(next[1] + (i === 3 ? wobble : 0))}`
//   })
//   return d
// }
//
// // Positions on laptop-base.webp (666 x 460), which fills the frame from 30.95% down.
// const deckX = (px: number) => px / 6.66
// const deckY = (px: number) => 30.95 + px / 6.66
// const keyRow = (y1: number, y2: number, first: number, start: number, count: number, end: number) => ({
//   y1, y2, keys: [[36, first], ...Array.from({ length: count }, (_, i) => [start + i * 40.6, start + i * 40.6 + 37.6]), [end, 631]],
// })
// const keyRows = [
//   keyRow(43, 66, 95, 98, 12, 588),
//   keyRow(69, 104, 75, 78, 12, 566),
//   keyRow(107, 142, 95, 98, 12, 587),
//   keyRow(146, 181, 106, 109, 11, 556),
//   keyRow(184, 218, 126, 129, 10, 535),
//   { y1: 221, y2: 256, keys: [[36, 75], [78, 116], [119, 157], [160, 207], [210, 411], [414, 461], [464, 501], [504, 541], [545, 586], [589, 631]] },
// ]
//
// const lid = sides([[0, 30.6], [-11.6, -.9], [111.6, -.9], [100, 30.6]], 2.6, .22)
// const screen = sides([[1.7, 29.4], [-8.15, 1.25], [108.15, 1.25], [98.3, 29.4]], .8, .2)
// const deck = sides([[0, 31.2], [100, 31.2], [100, 100], [0, 100]], 3, .28)
// const keyboard = keyRows.flatMap(({ y1, y2, keys }, row) => keys.map(([x1, x2], i): Stroke => {
//   const from = row * .11 + .42 * i / keys.length
//   return { d: loop(deckX(x1), deckY(y1), deckX(x2), deckY(y2), .55, .13), from, to: from + .42 / keys.length + .02 }
// }))
// const trackpad: Stroke[] = [
//   { d: loop(deckX(186), deckY(268), deckX(473), deckY(446), 1.2, .25), from: 0, to: .8 },
//   { d: `M${n(deckX(271))} ${n(deckY(459))}Q${n(deckX(274))} ${n(deckY(451.5))} ${n(deckX(284))} ${n(deckY(452))}${bow([deckX(284), deckY(452)], [deckX(379), deckY(451.5)], .12)}Q${n(deckX(387))} ${n(deckY(452))} ${n(deckX(390))} ${n(deckY(460))}`, from: .8, to: 1 },
// ]
// // Rays around the webcam.
// const spark = Array.from({ length: 8 }, (_, i): Stroke => {
//   const angle = i * Math.PI / 4 + jitter(.12)
//   const near = 1.3 + random() * .3, far = (i % 2 ? 2.5 : 3.7) + random() * .5
//   const at = (r: number) => `${n(50 + Math.cos(angle) * r)} ${n(.2 + Math.sin(angle) * r)}`
//   return { d: `M${at(near)}L${at(far)}`, from: i / 10, to: i / 10 + .3 }
// })
//
// /** One part per word, in the order the words appear. `from` and `to` are shares of the word's roll. */
// export const sketchParts: Stroke[][] = [lid, screen, deck, keyboard, trackpad, spark]
// const SPARK = sketchParts.length - 1
//
// export default function LaptopSketch() {
//   const paths = (part: Stroke[]) => part.map(({ d }) => <path key={d} data-stroke d={d} pathLength={1} visibility="hidden" />)
//   return <svg data-sketch viewBox="0 0 100 100" className="absolute inset-0 size-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
//     <g data-lines stroke="#111111" opacity=".25">{sketchParts.slice(0, SPARK).flatMap(paths)}</g>
//     <g stroke="#ff5a1f">{paths(sketchParts[SPARK])}</g>
//     <path data-caret d="M5.2 7.4L4.9 12.6" stroke="#111111" visibility="hidden" />
//   </svg>
// }
