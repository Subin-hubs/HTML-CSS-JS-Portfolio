// WebP copies of the site images, smallest first, with their real pixel widths.
// Phones get about 800px and desktops about 1600px. Sources smaller than that have a single copy.
const copies: Record<string, [file: string, width: number][]> = {
  '/workspace.webp': [['/workspace-800.webp', 800], ['/workspace.webp', 1536]],
  '/workspace-browser.webp': [['/workspace-browser-800.webp', 800], ['/workspace-browser.webp', 1200]],
  '/workspace-devices.webp': [['/workspace-devices-800.webp', 800], ['/workspace-devices.webp', 1536]],
  '/images/afforda.png': [['/images/afforda-800.webp', 512]],
  '/images/projects/Aggrova.png': [['/images/projects/Aggrova-800.webp', 800], ['/images/projects/Aggrova-1600.webp', 1600]],
  '/images/projects/wearli.png': [['/images/projects/wearli-800.webp', 800], ['/images/projects/wearli-1600.webp', 1254]],
  '/images/projects/Aether.png': [['/images/projects/Aether-800.webp', 556]],
  '/images/projects/aadanpradan.jpg': [['/images/projects/aadanpradan-800.webp', 800], ['/images/projects/aadanpradan-1600.webp', 1600]],
  '/images/projects/betzy.jpg': [['/images/projects/betzy-800.webp', 800], ['/images/projects/betzy-1600.webp', 1600]],
  '/images/projects/facebook.jpg': [['/images/projects/facebook-800.webp', 800]],
  '/images/projects/portfolio.jpeg': [['/images/projects/portfolio-800.webp', 800], ['/images/projects/portfolio-1600.webp', 1600]],
  '/images/certificates/Br.jpeg': [['/images/certificates/Br-800.webp', 794]],
  '/images/certificates/Github.png': [['/images/certificates/Github-800.webp', 800], ['/images/certificates/Github-1600.webp', 1007]],
  '/images/certificates/microsoft.png': [['/images/certificates/microsoft-800.webp', 800], ['/images/certificates/microsoft-1600.webp', 979]],
  '/images/certificates/python.png': [['/images/certificates/python-800.webp', 800]],
}

const url = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

/** The `src`, `srcSet` and `sizes` for an image in /public. An image without copies is served as is. */
export function responsiveImage(path: string) {
  const files = copies[path]
  if (!files) return { src: url(path) }
  if (files.length === 1) return { src: url(files[0][0]) }
  return {
    src: url(files[files.length - 1][0]),
    srcSet: files.map(([file, width]) => `${url(file)} ${width}w`).join(', '),
    // Hints, not real slot sizes: 1200px always gives desktops the large copy, and 45vw keeps 3x phones on the small one.
    sizes: '(min-width: 1024px) 1200px, 45vw',
  }
}
