// Builds the Christmas backdrop scene as one SVG string and writes it out as
// a TypeScript constant. Run: node make-scene.mjs <out.ts>
import { writeFileSync } from 'node:fs'

const W = 2400
const H = 1000

// A small seeded generator, so the scene is the same on every build.
let seed = 20261224
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}
const between = (a, b) => a + rnd() * (b - a)
const n1 = v => String(Math.round(v * 10) / 10)
const n0 = v => String(Math.round(v))

const out = []
const add = s => out.push(s)

// Everything that twinkles is gathered by phase, so four groups animate and not two hundred shapes.
const phases = [[], [], [], []]

const BULBS = [
  { id: 'gr', color: '#ff5646' },
  { id: 'gy', color: '#ffc94a' },
  { id: 'gg', color: '#52e083' },
  { id: 'gb', color: '#62bcff' },
  { id: 'gw', color: '#fff0c4' },
]

add(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">`)

add('<style>')
add('.f1{animation:fall 44s linear infinite}')
add('.f2{animation:fall 30s linear infinite}')
add('.f3{animation:fall 21s linear infinite}')
add('.w1{animation:sway 11s ease-in-out infinite alternate}')
add('.w2{animation:sway 8s ease-in-out infinite alternate-reverse}')
add('.w3{animation:sway 6.5s ease-in-out infinite alternate}')
add('.g{animation:glow 4.6s ease-in-out infinite alternate}')
add('.t2{animation-duration:5.8s;animation-delay:-1.4s}')
add('.t3{animation-duration:3.9s;animation-delay:-2.6s}')
add('.t4{animation-duration:6.7s;animation-delay:-3.3s}')
add('.s{animation:star 7s ease-in-out infinite alternate}')
add('.s2{animation-duration:9s;animation-delay:-4s}')
add('.fire{animation:fire 8s ease-in-out infinite alternate}')
add('.sw{transform-box:fill-box;transform-origin:50% 0;animation:swing 6s ease-in-out infinite alternate}')
add('.sw2{animation-duration:7.4s;animation-delay:-2.2s}')
add('@keyframes fall{from{transform:translateY(0)}to{transform:translateY(1000px)}}')
add('@keyframes sway{from{transform:translateX(-16px)}to{transform:translateX(16px)}}')
add('@keyframes glow{from{opacity:.38}to{opacity:1}}')
add('@keyframes star{from{opacity:.15}to{opacity:.7}}')
add('@keyframes fire{from{opacity:.42}to{opacity:.72}}')
add('@keyframes swing{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}')
add('</style>')

add('<defs>')
add('<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">')
add('<stop offset="0" stop-color="#09120f"/><stop offset=".55" stop-color="#0d1814"/><stop offset="1" stop-color="#14231c"/>')
add('</linearGradient>')
add('<linearGradient id="top" x1="0" y1="0" x2="0" y2="1">')
add('<stop offset="0" stop-color="#ffb347" stop-opacity=".12"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/>')
add('</linearGradient>')
add('<radialGradient id="hearth">')
add('<stop offset="0" stop-color="#ff8a3d" stop-opacity=".34"/><stop offset=".55" stop-color="#e2562a" stop-opacity=".12"/><stop offset="1" stop-color="#e2562a" stop-opacity="0"/>')
add('</radialGradient>')
add('<linearGradient id="snow" x1="0" y1="0" x2="0" y2="1">')
add('<stop offset="0" stop-color="#e3edf0"/><stop offset="1" stop-color="#9db1b8"/>')
add('</linearGradient>')
for (const b of BULBS) {
  add(`<radialGradient id="${b.id}"><stop offset="0" stop-color="${b.color}" stop-opacity=".62"/><stop offset=".45" stop-color="${b.color}" stop-opacity=".2"/><stop offset="1" stop-color="${b.color}" stop-opacity="0"/></radialGradient>`)
}
add('</defs>')

// Night sky, a warm wash under the lights and the glow of a fire below.
add(`<rect width="${W}" height="${H}" fill="url(#sky)"/>`)
add(`<rect width="${W}" height="300" fill="url(#top)"/>`)
add(`<ellipse class="fire" cx="1200" cy="1070" rx="1000" ry="360" fill="url(#hearth)" opacity=".6"/>`)

// Stars.
const stars = [[], [], []]
for (let i = 0; i < 46; i++) {
  stars[i % 3].push(`<circle cx="${n0(between(20, W - 20))}" cy="${n0(between(170, 600))}" r="${n1(between(0.8, 1.7))}"/>`)
}
add(`<g fill="#f6ecd0"><g class="s" opacity=".45">${stars[0].join('')}</g><g class="s s2" opacity=".4">${stars[1].join('')}</g><g opacity=".32">${stars[2].join('')}</g></g>`)

// Snow hills far behind the trees.
add('<path d="M0 928C300 880 520 902 800 914S1300 878 1600 902S2100 868 2400 898V1000H0Z" fill="#7f959c" opacity=".5"/>')

// Pine trees with a few lights and a star.
const TREES = [
  [300, 930, 1.25],
  [540, 944, 0.8],
  [770, 936, 1.0],
  [1030, 950, 0.66],
  [1400, 948, 0.72],
  [1640, 934, 1.05],
  [1910, 942, 0.84],
  [2140, 928, 1.3],
]
const DOTS = [
  [-30, -22], [-8, -36], [18, -24], [40, -18],
  [-22, -70], [4, -80], [24, -68],
  [-10, -114], [10, -124],
]
TREES.forEach(([x, y, s], ti) => {
  add(`<g transform="translate(${x} ${y}) scale(${s})">`)
  add('<rect x="-7" y="-14" width="14" height="20" fill="#3a2a1f"/>')
  add('<path d="M-64 -10L0 -80L64 -10Z" fill="#13382a"/>')
  add('<path d="M-50 -58L0 -124L50 -58Z" fill="#184532"/>')
  add('<path d="M-35 -104L0 -164L35 -104Z" fill="#1d523b"/>')
  add('<path d="M-64 -10Q-42 -24 -22 -13Q0 -25 22 -13Q42 -24 64 -10L52 -23Q26 -30 0 -27Q-26 -30 -52 -23Z" fill="#e3edf0" opacity=".82"/>')
  add('<path d="M-50 -58Q-30 -70 -14 -61Q0 -71 14 -61Q30 -70 50 -58L40 -71Q20 -78 0 -75Q-20 -78 -40 -71Z" fill="#e3edf0" opacity=".82"/>')
  add('<path d="M-14 -140L0 -164L14 -140Q7 -147 0 -141Q-7 -147 -14 -140Z" fill="#eef5f7"/>')
  DOTS.forEach(([dx, dy], di) => {
    const b = BULBS[(ti + di) % BULBS.length]
    phases[(ti * 3 + di) % 4].push(`<circle cx="${n1(x + dx * s)}" cy="${n1(y + dy * s)}" r="${n1(3.4 * s)}" fill="${b.color}"/>`)
  })
  add('<path d="M0 -183L4 -171L16 -171L6 -164L10 -152L0 -159L-10 -152L-6 -164L-16 -171L-4 -171Z" fill="#f8cf5a"/>')
  add('</g>')
})

// Front snow.
add('<path d="M0 962C260 926 560 950 860 956S1380 926 1700 950S2200 930 2400 946V1000H0Z" fill="url(#snow)"/>')

// A snowman.
add('<g transform="translate(640 960)">')
add('<circle cy="-26" r="28" fill="#eef4f6"/><circle cy="-70" r="18" fill="#f4f8f9"/>')
add('<rect x="-17" y="-60" width="34" height="8" rx="3" fill="#c8362c"/><rect x="6" y="-56" width="8" height="22" rx="3" fill="#b02d25"/>')
add('<circle cx="-6" cy="-74" r="2" fill="#1b2420"/><circle cx="6" cy="-74" r="2" fill="#1b2420"/>')
add('<path d="M0 -70L16 -67L0 -64Z" fill="#f08a3c"/>')
add('<circle cy="-34" r="2.4" fill="#1b2420"/><circle cy="-20" r="2.4" fill="#1b2420"/>')
add('<rect x="-15" y="-92" width="30" height="5" fill="#1b2420"/><rect x="-10" y="-108" width="20" height="17" fill="#1b2420"/><rect x="-10" y="-97" width="20" height="4" fill="#c8362c"/>')
add('</g>')

// Presents and a small blocky friend in a Santa hat, standing in the snow.
add('<g transform="translate(1746 956)">')
add('<rect x="0" y="-24" width="30" height="24" fill="#c8362c"/><rect x="12" y="-24" width="6" height="24" fill="#f8cf5a"/><rect x="0" y="-15" width="30" height="5" fill="#f8cf5a"/>')
add('<rect x="34" y="-16" width="22" height="16" fill="#2c7a52"/><rect x="43" y="-16" width="4" height="16" fill="#f4ecdc"/>')
add('</g>')
const SPRITE = [
  '....RRRW.',
  '..RRRRR..',
  '.WWWWWWW.',
  '.OOOOOOO.',
  '.OKOOOKO.',
  'OOOOOOOOO',
  '.OOOOOOO.',
  '.O.O.O.O.',
]
const INK = { R: '#d63c30', W: '#f7f3ea', O: '#d97757', K: '#1c1512' }
const PX = 8
// The friend is kept apart: the desktop draws one beside the message box instead.
const friendStart = out.length
add(`<g transform="translate(1830 ${958 - SPRITE.length * PX})">`)
SPRITE.forEach((row, ry) => {
  let cx = 0
  while (cx < row.length) {
    const ch = row[cx]
    let run = 1
    while (cx + run < row.length && row[cx + run] === ch) run++
    if (ch !== '.') {
      add(`<rect x="${cx * PX}" y="${ry * PX}" width="${run * PX + 0.4}" height="${PX + 0.4}" fill="${INK[ch]}"/>`)
    }
    cx += run
  }
})
add('</g>')
const friendEnd = out.length

// Falling snow: three depths, each a tile drawn twice so the loop has no seam.
const snow = (id, count, rMin, rMax, opacity) => {
  add(`<g id="${id}" fill="#ffffff" opacity="${opacity}">`)
  for (let i = 0; i < count; i++) {
    add(`<circle cx="${n0(between(0, W))}" cy="${n0(between(0, H))}" r="${n1(between(rMin, rMax))}"/>`)
  }
  add('</g>')
}
add('<g class="w1"><g class="f1">')
snow('s1', 44, 1.2, 2.1, '.34')
add('<use href="#s1" y="-1000"/></g></g>')
add('<g class="w2"><g class="f2">')
snow('s2', 32, 2.2, 3.3, '.46')
add('<use href="#s2" y="-1000"/></g></g>')
add('<g class="w3"><g class="f3">')
snow('s3', 15, 3.6, 5, '.5')
add('<use href="#s3" y="-1000"/></g></g>')

// The evergreen garland along the top, in three fringed strokes.
let swag = 'M0 30'
for (let x = 0; x < W; x += 400) {
  swag += `Q${x + 200} 190 ${x + 400} 30`
}
add(`<g fill="none" stroke-linecap="butt"><path d="${swag}" stroke="#0e2c20" stroke-width="22" stroke-dasharray="3 2.2"/>`)
add(`<path d="${swag}" stroke="#1c5139" stroke-width="16" stroke-dasharray="2 3.4" stroke-dashoffset="1.5"/>`)
add(`<path d="${swag}" stroke="#2c7550" stroke-width="9" stroke-dasharray="1.6 4.6" stroke-dashoffset="3"/></g>`)

// Tiny warm fairy lights tucked into the greenery.
for (let x0 = 0; x0 < W; x0 += 400) {
  for (let k = 1; k <= 9; k++) {
    const t = k / 10
    const x = x0 + 400 * t + between(-5, 5)
    const y = 30 + 320 * t * (1 - t) + between(-6, 6)
    phases[(k + x0 / 400) % 4].push(`<circle cx="${n0(x)}" cy="${n0(y)}" r="2.3" fill="#ffe7a3"/>`)
  }
}

// Baubles hanging from the low point of each swag.
const BAUBLES = ['#c8362c', '#e2ab3c', '#2c7a52']
let bi = 0
for (let x = 200; x < W; x += 400) {
  const c = BAUBLES[bi % BAUBLES.length]
  add(`<g transform="translate(${x} 112)"><g class="sw${bi % 2 === 1 ? ' sw2' : ''}">`)
  add('<rect x="-.6" y="0" width="1.2" height="44" fill="#d9b45a"/>')
  add('<rect x="-4" y="42" width="8" height="6" rx="1.5" fill="#d9b45a"/>')
  add(`<circle cy="62" r="15" fill="${c}"/>`)
  add('<circle cx="-5" cy="56" r="3.6" fill="#ffffff" opacity=".4"/>')
  add('</g></g>')
  bi++
}

// The string of coloured bulbs, hung a half span off the greenery.
let wire = 'M-200 22'
for (let x = -200; x < W + 200; x += 400) {
  wire += `Q${x + 200} 150 ${x + 400} 22`
}
let ci = 0
const bodies = []
for (let x0 = -200; x0 < W + 200; x0 += 400) {
  for (let k = 0; k < 7; k++) {
    const t = (2 * k + 1) / 14
    const x = x0 + 400 * t
    const y = 22 + 256 * t * (1 - t)
    if (x < 6 || x > W - 6) continue
    const b = BULBS[ci % BULBS.length]
    phases[ci % 4].push(`<circle cx="${n0(x)}" cy="${n0(y + 16)}" r="34" fill="url(#${b.id})"/>`)
    ci++
    bodies.push(`<g transform="translate(${n0(x)} ${n0(y)})"><rect x="-3.2" y="-1" width="6.4" height="7" rx="1" fill="#22302a"/><path d="M0 5C-8.5 9 -8.5 22 0 26C8.5 22 8.5 9 0 5Z" fill="${b.color}"/><circle cx="-2.6" cy="12" r="1.7" fill="#ffffff" opacity=".6"/></g>`)
  }
}
phases.forEach((shapes, index) => {
  add(`<g class="g${index === 0 ? '' : ` t${index + 1}`}" opacity=".88">${shapes.join('')}</g>`)
})
add(`<path d="${wire}" fill="none" stroke="#070b09" stroke-width="1.8"/>`)
for (const body of bodies) add(body)

// Red bows where the greenery is pinned up.
for (let x = 400; x < W; x += 400) {
  add(`<g transform="translate(${x} 36)">`)
  add('<path d="M-4 4L-15 36L-4 29ZM4 4L15 36L4 29Z" fill="#a52a22"/>')
  add('<path d="M0 0L-28 -15L-28 15ZM0 0L28 -15L28 15Z" fill="#c8362c"/>')
  add('<circle r="6.5" fill="#e2493d"/>')
  add('</g>')
}

add('</svg>')

const head = out.slice(0, friendStart).join('')
const friend = out.slice(friendStart, friendEnd).join('')
const tail = out.slice(friendEnd).join('')
const svg = head + friend + tail
const target = process.argv[2]

if (svg.includes('\\') || svg.includes('`') || svg.includes("'")) {
  throw new Error('the scene holds a character the constant cannot carry')
}

writeFileSync(
  target,
  [
    '// Generated by make-scene: the Christmas backdrop, pure vector, animated in its own style.',
    `const HEAD = '${head}'`,
    `const TAIL = '${tail}'`,
    '',
    '// The blocky friend in a Santa hat, standing in the snow.',
    `const FRIEND = '${friend}'`,
    '',
    '// The desktop draws the friend beside the message box, so its scene leaves this one out.',
    'export const SCENE = HEAD + TAIL',
    '',
    '// A phone has no room beside the message box: there the friend stands in the scene.',
    'export const SCENE_WITH_FRIEND = HEAD + FRIEND + TAIL',
    '',
  ].join('\n'),
)
writeFileSync(target.replace(/\.ts$/, '.preview.svg'), svg)
writeFileSync(target.replace(/\.ts$/, '.desktop.preview.svg'), head + tail)
console.log(`scene: ${svg.length} characters, ${(svg.match(/<[a-zA-Z]/g) ?? []).length} tags`)
