// Génère les SVG du README dans la DA du portfolio (sup4nova.com).
// Le texte est converti en tracés : GitHub affiche les SVG comme des images
// et ne charge aucune police web, le rendu est donc le même partout.
//
//   cd tools && npm i && npm run build
//
// Modifie les textes ci-dessous, relance, puis commit les .svg de assets/.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import opentype from 'opentype.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.join(here, '..', 'assets')
const font = (pkg, file) => opentype.loadSync(path.join(here, 'node_modules/@fontsource', pkg, 'files', file))

const ANTON = font('anton', 'anton-latin-400-normal.woff')
const DIRT = font('rubik-dirt', 'rubik-dirt-latin-400-normal.woff')
const PIXEL = font('dotgothic16', 'dotgothic16-latin-400-normal.woff')

// palette du portfolio
const PK = '#ff3d9a'
const YL = '#ffe14a'
const BK = '#0e0b10'
const PP = '#f3ecdd'

// ------------------------------------------------------------------ TEXTES
const TAGLINE = ['CYBERSECURITY', 'DEV', 'SOUND', 'RENNES, FR']
const HEADERS = {
  'h-about': { text: 'About me', bg: YL },
  'h-stack': { text: 'Stack', bg: PK },
  'h-projects': { text: 'Projects', bg: YL },
  'h-contact': { text: 'Contact', bg: PK },
}
const BUTTONS = {
  'btn-mail': { text: 'Email', bg: YL, fg: BK, sh: PK },
  'btn-linkedin': { text: 'LinkedIn', bg: BK, fg: YL, sh: YL },
  'btn-portfolio': { text: 'Portfolio', bg: PK, fg: BK, sh: YL },
  'btn-rootme': { text: 'Root-Me', bg: BK, fg: PK, sh: PK },
}
// ------------------------------------------------------------------------

const width = (f, s, size, ls = 0) => f.getAdvanceWidth(s, size) + ls * size * Math.max(0, s.length - 1)
// 1 décimale suffit pour les grandes tailles (Rubik Dirt a beaucoup de points)
const draw = (f, s, x, y, size, fill, ls = 0) =>
  `<path fill="${fill}" d="${f.getPath(s, x, y, size, { letterSpacing: ls }).toPathData(size > 60 ? 1 : 2)}"/>`

const svg = (w, h, body, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">` +
  `<title>${label}</title>${body}</svg>\n`

// étoile ✶ (6 branches) dessinée, pour ne dépendre d'aucune police
const star = (cx, cy, r, fill, rot = 0) => {
  const pts = []
  for (let i = 0; i < 12; i++) {
    const a = ((i * 30 + rot) * Math.PI) / 180
    const rr = i % 2 ? r * 0.42 : r
    pts.push(`${(cx + rr * Math.sin(a)).toFixed(1)},${(cy - rr * Math.cos(a)).toFixed(1)}`)
  }
  return `<polygon fill="${fill}" points="${pts.join(' ')}"/>`
}

function banner() {
  const W = 800
  const H = 236
  const size = 118
  const base = 132
  const sup = 'SUP'
  const nova = 'NOVA'
  // le « 4 » est posé dans une case jaune, comme sur le site
  const four = width(DIRT, '4', size)
  const box = { w: four + 26, h: size * 0.86 }
  const gap = 10
  const total = width(DIRT, sup, size) + gap + box.w + gap + width(DIRT, nova, size)
  let x = (W - total) / 2
  let title = ''
  const word = (s) => {
    title += draw(DIRT, s, x + 6, base + 6, size, YL) + draw(DIRT, s, x, base, size, BK)
    x += width(DIRT, s, size) + gap
  }
  word(sup)
  const bx = x
  const by = base - box.h + 6
  const cx = bx + box.w / 2
  const cy = by + box.h / 2
  title +=
    `<g transform="rotate(6 ${cx.toFixed(1)} ${cy.toFixed(1)})">` +
    `<rect x="${bx + 6}" y="${by + 6}" width="${box.w}" height="${box.h}" fill="${BK}"/>` +
    `<rect x="${bx}" y="${by}" width="${box.w}" height="${box.h}" fill="${YL}" stroke="${BK}" stroke-width="4"/>` +
    draw(DIRT, '4', bx + 13, base, size, BK) +
    `</g>`
  x += box.w + gap
  word(nova)

  // bandeau noir de travers, mots alternés jaune / rose
  const ts = 17
  const ls = 0.12
  const sep = 34
  const words = TAGLINE.map((t) => ({ t, w: width(PIXEL, t, ts, ls) }))
  const stripW = words.reduce((a, b) => a + b.w, 0) + sep * (words.length - 1)
  let sx = (W - stripW) / 2
  let strip = ''
  words.forEach(({ t, w }, i) => {
    strip += draw(PIXEL, t, sx, 191, ts, i % 2 ? PK : YL, ls)
    if (i < words.length - 1) strip += star(sx + w + sep / 2, 185, 6, PP)
    sx += w + sep
  })

  // dentelle noire en bas
  let lace = ''
  for (let i = 0; i <= W / 30; i++) lace += `<circle cx="${i * 30 + 15}" cy="${H}" r="13"/>`

  const body =
    `<rect width="${W}" height="${H}" fill="${PK}"/>` +
    star(22, 22, 11, YL, 8) +
    star(778, 22, 9, BK, -10) +
    title +
    `<g transform="rotate(-1.2 400 185)">` +
    `<rect x="-20" y="164" width="${W + 40}" height="42" fill="${BK}"/>` +
    `<rect x="-20" y="164" width="${W + 40}" height="3" fill="${YL}"/>` +
    `<rect x="-20" y="203" width="${W + 40}" height="3" fill="${YL}"/>` +
    strip +
    `</g>` +
    `<g fill="${BK}">${lace}</g>`
  return svg(W, H, body, 'sup4nova: cybersecurity, dev, sound. Rennes, France')
}

// en-tête de section : étiquette collée de travers + trait rose
function header(text, bg) {
  const W = 800
  const H = 66
  const size = 30
  const label = text.toUpperCase()
  const tw = width(ANTON, label, size, 0.02)
  const bw = tw + 34
  const bh = 44
  const bx = 10
  const by = 10
  const body =
    `<rect x="${bx + bw + 24}" y="${by + bh / 2 - 2}" width="${W - bx - bw - 34}" height="4" fill="${PK}"/>` +
    star(W - 18, by + bh / 2, 9, PK) +
    `<g transform="rotate(-2 ${bx + bw / 2} ${by + bh / 2})">` +
    `<rect x="${bx + 5}" y="${by + 5}" width="${bw}" height="${bh}" fill="${BK}"/>` +
    `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${bg}" stroke="${BK}" stroke-width="3"/>` +
    draw(ANTON, label, bx + 17, by + bh / 2 + size * 0.36, size, BK, 0.02) +
    `</g>`
  return svg(W, H, body, text)
}

// bouton « punk » : aplat, bordure noire, ombre décalée
function button({ text, bg, fg, sh }) {
  const W = 180
  const H = 58
  const size = 20
  const label = text.toUpperCase()
  const tw = width(ANTON, label, size, 0.06)
  const body =
    `<rect x="7" y="7" width="168" height="46" fill="${sh}"/>` +
    `<rect x="1.5" y="1.5" width="168" height="46" fill="${bg}" stroke="${BK}" stroke-width="3"/>` +
    draw(ANTON, label, 1.5 + (168 - tw) / 2, 24.5 + size * 0.36, size, fg, 0.06)
  return svg(W, H, body, text)
}

fs.mkdirSync(OUT, { recursive: true })
const write = (name, content) => {
  fs.writeFileSync(path.join(OUT, `${name}.svg`), content)
  console.log(`assets/${name}.svg  ${content.length} o`)
}
write('banner', banner())
for (const [name, h] of Object.entries(HEADERS)) write(name, header(h.text, h.bg))
for (const [name, b] of Object.entries(BUTTONS)) write(name, button(b))
