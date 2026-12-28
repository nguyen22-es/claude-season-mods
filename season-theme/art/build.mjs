// Sinh hooks/scenes.ts. Chạy lại sau khi sửa hình: node art/build.mjs
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
let seed = 1
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const R = (a, b) => a + (b - a) * rnd()
const n = v => String(Math.round(v * 10) / 10)
const circle = (x, y, r) => `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`
const v = k => `var(--${k})`
const lin = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, k, a]) => `<stop offset="${o}" style="stop-color:${v(k)};stop-opacity:${a ?? 1}"/>`).join('')}</linearGradient>`
const rad = (id, k, a) => `<radialGradient id="${id}"><stop offset="0" style="stop-color:${v(k)};stop-opacity:${a}"/><stop offset="1" style="stop-color:${v(k)};stop-opacity:0"/></radialGradient>`

// Hạt rơi: dày ở bên phải, thưa và mờ dần về phía cột chữ.
function falling(count, shapes, { size, dur, drift, spin = true }) {
  let out = ''
  for (let i = 0; i < count; i++) {
    const t = Math.pow((i + 0.5) / count, 0.55)
    const x = 420 + 1200 * t + R(-30, 30)
    const d = R(...dur), s = R(...size), o = 0.3 + 0.6 * t
    out += `<g transform="translate(${n(x)} 0)" opacity="${n(o)}"><g class="fall" transform="translate(0 ${n(R(60, 940))})" style="animation-duration:${n(d)}s;animation-delay:-${n(R(0, d))}s"><g class="sway" style="animation-duration:${n(R(5, 9))}s;animation-delay:-${n(R(0, 9))}s"><g transform="rotate(${n(spin ? R(0, 360) : 0)}) scale(${n(s)})">${shapes[i % shapes.length]}</g></g></g></g>`
  }
  return { out, css: `.fall{animation:fall 20s linear infinite}.sway{animation:sway 7s ease-in-out infinite alternate}@keyframes fall{from{transform:translate(0,-60px)}to{transform:translate(${drift}px,1060px)}}@keyframes sway{from{transform:translate(-16px,0) rotate(${spin ? -28 : 0}deg)}to{transform:translate(16px,0) rotate(${spin ? 32 : 0}deg)}}` }
}
const FEST_L = { r: '#e5383b', o: '#ff8a1f', y: '#ffc62e', gr: '#2fb36d', bl: '#2f9be0', pu: '#9b5de5', pk: '#ff5d9e', gd: '#d99a1c', gl: '#ffd76a' }
const FEST_D = { r: '#e0413f', o: '#f28a35', y: '#f7c948', gr: '#3fbf80', bl: '#4aa8e8', pu: '#a977ee', pk: '#f56fa8', gd: '#d9a441', gl: '#ffb84d' }
const FEST_CSS = '.swing{animation:swing 6s ease-in-out infinite alternate}@keyframes swing{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}.fw{animation:fw 8s ease-out infinite}@keyframes fw{0%{transform:scale(.04);opacity:0}8%{opacity:1}45%{transform:scale(1);opacity:1}75%{transform:translate(0,16px) scale(1.08);opacity:0}100%{transform:translate(0,16px) scale(1.08);opacity:0}}.tw{animation:tw 4s ease-in-out infinite alternate}@keyframes tw{from{opacity:.45}to{opacity:1}}.bob{animation:bob 7s ease-in-out infinite alternate}@keyframes bob{from{transform:translate(0,-7px) rotate(-1.5deg)}to{transform:translate(0,7px) rotate(1.5deg)}}'
const VEIL = `<linearGradient id="veil"><stop offset="0" style="stop-color:var(--s0);stop-opacity:.6"/><stop offset=".72" style="stop-color:var(--s0);stop-opacity:.62"/><stop offset=".84" style="stop-color:var(--s0);stop-opacity:.36"/><stop offset=".93" style="stop-color:var(--s0);stop-opacity:0"/></linearGradient>`
function scene(light, dark, defs, body, css) {
  light = { ...FEST_L, ...light }; dark = { ...FEST_D, ...dark }; css += FEST_CSS
  defs += VEIL + rad('lamp', 'gl', .75); body += '<rect width="1600" height="1000" fill="url(#veil)"/>'
  const vars = o => Object.entries(o).map(([k, c]) => `--${k}:${c}`).join(';')
  return `<svg xmlns="http://www.w3.org/2000/svg" class="season" viewBox="0 0 1600 1000" preserveAspectRatio="xMaxYMax slice"><style>.season{${vars(light)}}@media (prefers-color-scheme: dark){.season{${vars(dark)}}}${css}</style><defs>${defs}</defs>${body}</svg>`
}
const at = (x, y, cls, body, dur = 6, delay = R(0, dur)) => `<g transform="translate(${n(x)} ${n(y)})"><g class="${cls}" style="animation-duration:${n(dur)}s;animation-delay:-${n(delay)}s">${body}</g></g>`
const lamp = r => `<circle r="${r}" fill="url(#lamp)"/>`
const line = (d, k, w, o = 1) => `<path d="${d}" fill="none" stroke="${v(k)}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`

let fwN = 0
function firework(x, y, r, k1, k2, dur = 8) {
  let a = '', b = '', dots = '', dots2 = ''
  const N = 20
  for (let i = 0; i < N; i++) {
    const t = i / N * 6.283 + .1, c = Math.cos(t), q = Math.sin(t), R1 = r * (i % 2 ? 1 : .86)
    a += `M${n(c * r * .28)} ${n(q * r * .28)}Q${n(c * R1 * .7)} ${n(q * R1 * .7 - r * .03)} ${n(c * R1)} ${n(q * R1 + r * .05)}`
    dots += circle(c * R1, q * R1 + r * .05, r * .032)
    const u = t + .157; b += `M${n(Math.cos(u) * r * .16)} ${n(Math.sin(u) * r * .16)}L${n(Math.cos(u) * r * .55)} ${n(Math.sin(u) * r * .55)}`
    dots2 += circle(Math.cos(u) * r * .66, Math.sin(u) * r * .66 + 2, r * .024)
  }
  return at(x, y, 'fw', `<circle r="${n(r * .9)}" fill="url(#lamp)" opacity=".5"/>` + line(a, k1, n(r * .026)) + line(b, k2, n(r * .022)) + path(dots, v(k1)) + path(dots2, v(k2)), dur, dur * ((fwN++ * .29 + .2) % 1))
}
// Đèn lồng: treo tại (x, y), dây dài c, cỡ s, dáng tròn / củ tỏi / trụ
function lantern(x, y, c, s, k, kind = 0) {
  const top = c, H = 62 * s, B = top + 8 * s, m = B + H / 2, W1 = [40, 34, 25][kind] * s
  const bodyD = kind === 1 ? `M${n(-10 * s)} ${n(B)}C${n(-W1 * 1.5)} ${n(B + H * .3)} ${n(-W1 * .9)} ${n(B + H * .6)} ${n(-9 * s)} ${n(B + H * 1.15)}H${n(9 * s)}C${n(W1 * .9)} ${n(B + H * .6)} ${n(W1 * 1.5)} ${n(B + H * .3)} ${n(10 * s)} ${n(B)}Z`
    : kind === 2 ? `M${n(-W1 * .7)} ${n(B)}Q${n(-W1 * 1.2)} ${n(m + 8 * s)} ${n(-W1 * .7)} ${n(B + H * 1.15)}H${n(W1 * .7)}Q${n(W1 * 1.2)} ${n(m + 8 * s)} ${n(W1 * .7)} ${n(B)}Z`
      : `M${n(-14 * s)} ${n(B)}C${n(-W1 * 1.25)} ${n(B + 6 * s)} ${n(-W1 * 1.25)} ${n(B + H - 6 * s)} ${n(-14 * s)} ${n(B + H)}H${n(14 * s)}C${n(W1 * 1.25)} ${n(B + H - 6 * s)} ${n(W1 * 1.25)} ${n(B + 6 * s)} ${n(14 * s)} ${n(B)}Z`
  const E = B + H * (kind ? 1.15 : 1), rib = [.33, .72].map(f => [-1, 1].map(z => `M${n(z * 9 * s * f)} ${n(B)}Q${n(z * W1 * f * 1.25)} ${n(m)} ${n(z * 9 * s * f)} ${n(E)}`).join('')).join('')
  const cap = yy => `M${n(-15 * s)} ${n(yy)}h${n(30 * s)}v${n(6 * s)}h${n(-30 * s)}Z`
  return at(x, y, 'swing', line(`M0 0V${n(top)}`, 'gd', 1.6) + `<g transform="translate(0 ${n(m)})"><g class="tw">${lamp(n(74 * s))}</g></g>` + path(bodyD, v(k)) + line(rib, 'gl', n(1.6 * s), .7) + path(cap(B - 5 * s) + cap(E - 1 * s), v('gd'))
    + line(`M0 ${n(E + 5 * s)}V${n(E + 17 * s)}`, 'gd', n(2 * s)) + line(`M${n(-4 * s)} ${n(E + 18 * s)}V${n(E + 44 * s)}M0 ${n(E + 18 * s)}V${n(E + 50 * s)}M${n(4 * s)} ${n(E + 18 * s)}V${n(E + 44 * s)}`, k, n(2.6 * s)), R(5, 8))
}
const starD = (r, q = .4) => 'M' + Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + i * Math.PI / 5, z = i % 2 ? r * q : r; return `${n(Math.cos(t) * z)} ${n(Math.sin(t) * z)}` }).join('L') + 'Z'
function starLantern(x, y, c, r, k, k2) {
  const spokes = Array.from({ length: 5 }, (_, i) => { const t = -Math.PI / 2 + i * 1.2566; return `M0 0L${n(Math.cos(t) * r)} ${n(Math.sin(t) * r)}` }).join('')
  const tas = [-1, 1].map(z => `M${n(z * r * .58)} ${n(r * .82)}q${n(z * 5)} ${n(r * .3)} 0 ${n(r * .6)}m${n(z * 6)} ${n(-r * .55)}q${n(z * 6)} ${n(r * .25)} 0 ${n(r * .5)}`).join('')
  return at(x, y, 'swing', line(`M0 0V${n(c)}`, 'gd', 1.8) + `<g transform="translate(0 ${n(c + r)})"><g class="tw">${lamp(n(r * 2))}</g>` + line(circle(0, 0, r * 1.02), k2, n(r * .07)) + path(starD(r), v(k)) + path(starD(r * .56), v('y')) + line(spokes, 'gd', 1.6, .8) + line(tas, k2, 3) + '</g>', R(5, 8))
}
const confetti = (keys, d) => keys.map(k => `<path d="${d ?? 'M-5 -8H5V8H-5Z'}" fill="${v(k)}"/>`)
const hill = (y0, y1, bump) => `M500 1000C760 ${n(y0)} 900 ${n(y0 - bump)} 1130 ${n((y0 + y1) / 2)}S1450 ${n(y1 - bump)} 1600 ${n(y1)}V1000Z`

function tapered(points, w0, w1) { // thân hoặc cành: đường giữa thành dải thuôn
  const L = [], Q = []
  points.forEach(([x, y], i) => {
    const a = points[Math.max(0, i - 1)], b = points[Math.min(points.length - 1, i + 1)]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = (w0 + (w1 - w0) * i / (points.length - 1)) / 2
    const nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w
    L.push(`${n(x + nx)} ${n(y + ny)}`); Q.unshift(`${n(x - nx)} ${n(y - ny)}`)
  })
  return `M${L.join('L')}L${Q.join('L')}Z`
}
const bez = (p, k = 14) => Array.from({ length: k + 1 }, (_, i) => {
  const t = i / k, u = 1 - t
  return [0, 1].map(j => u * u * u * p[0][j] + 3 * u * u * t * p[1][j] + 3 * u * t * t * p[2][j] + t * t * t * p[3][j])
})

function spring(fest) {
  seed = 41
  const main = [[[1640, 640], [1560, 470], [1480, 360], [1190, 330]], [[1580, 520], [1530, 380], [1500, 270], [1390, 190]], [[1530, 440], [1440, 440], [1370, 470], [1270, 520]], [[1640, 330], [1570, 250], [1540, 200], [1490, 90]]]
  let wood = '', tips = []
  main.forEach((b, i) => {
    const p = bez(b, 18); wood += tapered(p, [34, 17, 14, 20][i], 3)
    p.forEach(([x, y], j) => {
      if (j < 5) return
      if (j % 2 === 0) {
        const s = rnd() < .5 ? -1 : 1, len = R(30, 75), a = Math.PI + s * R(.5, 1.2)
        const e = [x + Math.cos(a) * len, y + Math.sin(a) * len + 8]
        wood += tapered([[x, y], [(x + e[0]) / 2, (y + e[1]) / 2 - 5], e], 4, 1.4); tips.push(e)
      }
      tips.push([x + R(-8, 8), y + R(-10, 10)])
    })
  })
  let puff = '', bloom = '', bloom2 = '', core = ''
  const flower = (x, y, r) => {
    let d = ''; const a0 = R(0, 6.28)
    for (let k = 0; k < 5; k++) {
      const a = a0 + k * 1.2566, c = Math.cos(a), s = Math.sin(a), q = (f, g) => `${n(x + r * (c * f - s * g))} ${n(y + r * (s * f + c * g))}`
      d += `M${n(x)} ${n(y)}Q${q(.55, .85)} ${q(1, .16)}L${q(.88, 0)}L${q(1, -.16)}Q${q(.55, -.85)} ${n(x)} ${n(y)}Z`
    }
    core += circle(x, y, r * .17); return d
  }
  tips.forEach(([x, y], i) => {
    puff += circle(x + R(-9, 9), y + R(-9, 9), R(15, 27))
    if (i % 2) bloom += flower(x + R(-20, 20), y + R(-18, 18), R(9, 13))
    bloom2 += flower(x + R(-16, 16), y + R(-14, 14), R(10, 15))
  })
  const petal = k => `<path d="M0 -8C6 -6 7 3 0 9C-7 3 -6 -6 0 -8Z" fill="${v(k)}"/>`
  const f = falling(34, fest === 'tet' ? [petal('p1'), petal('y'), petal('pk'), petal('p1'), petal('gd')] : [petal('p1'), petal('pk'), petal('p2')], { size: [.9, 1.6], dur: [16, 28], drift: -190 })
  let back = '', front = ''
  if (fest === 'tet') {
    back = firework(1260, 215, 125, 'r', 'y', 8) + firework(1455, 175, 150, 'gd', 'pk', 9.5) + firework(1375, 560, 105, 'pu', 'y', 11)
    front = lantern(1300, 372, 40, 1.15, 'r') + lantern(1412, 408, 70, 1.4, 'r') + lantern(1530, 400, 30, 1.7, 'r')
    const cake = (x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})">${path('M-52 -46L46 -52L56 34L-46 42Z', v('gr'))}${path('M46 -52L64 -42L72 40L56 34Z', v('lf'))}${line('M-20 -48L-14 39M17 -50L23 37M-50 -18L50 -24M-48 12L53 5', 'gl', 4)}${path('M0 -8C-22 -34 -34 -12 0 -4C34 -12 22 -34 0 -8Z', v('r'))}</g>`
    front += cake(1452, 925, 1) + cake(1548, 905, 1.15)
  } else {
    // Hội Lim: cờ ngũ sắc và thuyền quan họ
    const flag = (x, y, z, d) => `<g transform="translate(${x} ${y}) scale(${z})">${line('M0 -14V330', 'gd', 6)}${path(circle(0, -18, 7), v('y'))}<g class="flag" style="animation-delay:-${d}s">${[['r', 0], ['y', 13], ['gr', 26], ['bl', 38], ['pk', 49]].map(([k, i]) => { let q = `M${i} ${i}`; const e = 130 - i; for (let j = 0; j < 6; j++) q += `L${n(i + (e - i) * (j + .5) / 6)} ${n(i - 5)}L${n(i + (e - i) * (j + 1) / 6)} ${i}`; for (let j = 0; j < 6; j++) q += `L${n(e + 6)} ${n(i + (e - i) * (j + .5) / 6)}L${e} ${n(i + (e - i) * (j + 1) / 6)}`; return path(q + `L${i} ${e}Z`, v(k)) }).join('')}</g></g>`
    back = path('M0 842H1600V1000H0Z', v('wt')) + line('M1040 880q30 -7 60 0t60 0t60 0M1240 948q30 -7 60 0t60 0t60 0M1150 975q30 -7 60 0t60 0', 'p2', 3, .7)
    front = flag(1392, 600, .82, 1) + flag(1494, 556, 1, 3)
      + `<g transform="translate(1330 905)"><g class="bob">${path('M-178 -46C-150 -6 -120 14 -80 18H118C160 12 182 -20 196 -66C174 -44 150 -34 118 -32H-96C-130 -30 -156 -34 -178 -46Z', v('r'))}${line('M-150 -24C-120 -14 -104 -14 -84 -14H112C146 -16 164 -26 178 -40', 'y', 5)}`
      + '<g transform="translate(-316 0) scale(-1 1)">' + path('M-178 -46C-196 -66 -192 -92 -168 -98C-150 -102 -132 -92 -122 -78L-140 -74L-126 -66L-146 -62C-160 -62 -164 -54 -156 -38Z', v('y')) + path(circle(-160, -82, 4), v('r')) + line('M-168 -98C-176 -112 -170 -122 -158 -126M-156 -99C-160 -112 -152 -122 -140 -124', 'gd', 4) + '</g>' + path('M196 -66C214 -84 204 -104 186 -100C196 -92 190 -82 180 -76Z', v('y'))
      + line('M-62 -30V-104M84 -30V-104', 'gd', 5) + path('M-92 -100C-60 -112 -40 -138 11 -140C62 -138 82 -112 114 -100Z', v('o')) + path('M-92 -100H114L106 -90H-84Z', v('gd')) + [[-30, 'pk', 'gr'], [12, 'gr', 'pu'], [54, 'pu', 'pk']].map(([x, k, q]) => path(`M${x - 15} -30C${x - 13} -58 ${x - 8} -62 ${x} -62S${x + 13} -58 ${x + 15} -30Z`, v(k)) + path(circle(x, -70, 8), v('sk')) + path(`M${x - 24} -73Q${x} -88 ${x + 24} -73Q${x} -67 ${x - 24} -73Z`, v(q === 'gr' ? 'y' : 'gl'))).join('') + '</g></g>' + lantern(1300, 372, 26, .9, 'pk', 1) + lantern(1440, 380, 40, 1, 'y', 1)
  }
  return scene(
    { s0: '#fdeff1', s1: '#ffdfe3', lf: '#1f8a52', wt: '#cfe6ea', sk: '#f6cfae', h1: '#f4dde3', h2: '#efd2da', w: '#a98288', p0: '#fbbccd', p1: '#ff8fb0', p2: '#ffc4d6', c: '#d63d6e', g: '#fffaf5' },
    { s0: '#1f141b', s1: '#381a28', lf: '#247a50', wt: '#1f3340', sk: '#c99a7c', h1: '#2d1f2a', h2: '#352330', w: '#5a4149', p0: '#5a3547', p1: '#c2557f', p2: '#94486a', c: '#f0a8c0', g: '#6b3f55' },
    lin('sky', [[0, 's0'], [1, 's1']]) + rad('glow', 'g', .8),
    `<rect width="1600" height="1000" fill="url(#sky)"/><circle cx="1330" cy="330" r="420" fill="url(#glow)"/>` + path(hill(900, 790, 50), v('h1')) + path(hill(990, 880, 30), v('h2')) + back
    + `<g class="branch">` + path(puff, v('p0'), ' opacity=".55"') + path(wood, v('w')) + path(bloom, v('p1')) + path(bloom2, v('p2')) + path(core, v('c')) + `</g>` + front + f.out,
    f.css + `.branch{transform-origin:1640px 500px;animation:breeze 11s ease-in-out infinite alternate}@keyframes breeze{from{transform:rotate(-.5deg)}to{transform:rotate(.7deg)}}.flag{animation:flag 5s ease-in-out infinite alternate}@keyframes flag{from{transform:skewY(-4deg) scaleX(.95)}to{transform:skewY(5deg) scaleX(1.03)}}`)
}

function summer(fest) {
  seed = 77
  let fr = '', fr2 = ''
  const top = [1418, 452]
  const fronds = [[-250, 40, 90], [-215, -75, 60], [-110, -150, 40], [40, -165, 40], [150, -110, 60], [205, 20, 100], [-165, 150, 70], [105, 140, 80]]
  fronds.forEach(([dx, dy, sag], i) => {
    const e = [top[0] + dx, top[1] + dy + sag * .5], p = bez([top, [top[0] + dx * .3, top[1] + dy * .6 - 45], [top[0] + dx * .72, top[1] + dy - 28], e], 22)
    let d = tapered(p, 6, 1.5)
    p.forEach(([x, y], j) => {
      if (j < 2 || j > 21) return
      const q = p[j + 1] ?? p[j], l = Math.hypot(q[0] - x, q[1] - y) || 1, ux = (q[0] - x) / l, uy = (q[1] - y) / l
      const len = 62 * Math.sin(Math.PI * Math.min(1, (j + 3) / 25)) + 10
      for (const s of [-1, 1]) {
        const ex = x + (ux * .75 - uy * s * .62) * len, ey = y + (uy * .75 + ux * s * .62) * len + len * .28
        d += `M${n(x - ux * 4)} ${n(y - uy * 4)}Q${n((x + ex) / 2)} ${n((y + ey) / 2 - 6)} ${n(ex)} ${n(ey)}L${n(x + ux * 5)} ${n(y + uy * 5)}Z`
      }
    })
    if (i % 2) fr += d; else fr2 += d
  })
  const trunk = bez([[1530, 1010], [1535, 800], [1480, 610], top], 18)
  let rings = ''
  trunk.slice(1, -1).forEach(([x, y], i) => { const w = 15 - i * .45; rings += `M${n(x - w)} ${n(y)}Q${n(x)} ${n(y + 7)} ${n(x + w)} ${n(y - 3)}` })
  const wave = (y, k, cls, o) => {
    let d = `M480 ${y}`; for (let x = 480; x < 1720; x += 80) d += 'q20 -7 40 0t40 0'
    return `<path class="${cls}" d="${d}" fill="none" stroke="${v(k)}" stroke-width="3" stroke-linecap="round" opacity="${o}"/>`
  }
  const sea = 'M0 640H1600V1000H0Z'
  const shore = dy => `M0 1000C420 ${985 + dy} 760 ${930 + dy} 1010 ${885 + dy}S1390 ${800 + dy} 1600 ${785 + dy}V1000Z`
  const parasol = `<g transform="translate(1290 842) rotate(-13)"><path d="M-2.500 -118H2.500V24H-2.500Z" fill="${v('w')}"/>${path('M-88 -96C-80 -160 -40 -184 0 -184S80 -160 88 -96Q66 -106 44 -96Q22 -106 0 -96Q-22 -106 -44 -96Q-66 -106 -88 -96Z', v('u1'))}${path('M-44 -96C-40 -156 -18 -180 0 -184C18 -180 40 -156 44 -96Q22 -106 0 -96Q-22 -106 -44 -96Z', v('u2'))}${path('M-14 -100C-13 -154 -5 -180 0 -184C5 -180 13 -154 14 -100Q7 -99 0 -96Q-7 -99 -14 -100Z', v('u1'))}</g>`
  const boat = `<g class="boat"><g transform="translate(1175 646)">${path('M-26 0H28L18 12H-17Z', v('w'))}${path('M0 -4V-58Q26 -30 27 -4Z', v('u2'))}${path('M-4 -4V-46Q-20 -24 -23 -4Z', v('u1'))}</g></g>`
  let sky = '', beach = ''
  if (fest === 'phao-hoa') {
    sky = firework(1205, 215, 135, 'r', 'y', 8) + firework(1395, 165, 150, 'bl', 'pk', 9) + firework(1520, 290, 120, 'y', 'o', 10) + firework(1290, 400, 105, 'gr', 'y', 11.5) + firework(1120, 420, 80, 'pu', 'pk', 9.6)
    sky += '<g opacity=".55">' + [[1205, 'r'], [1290, 'gr'], [1395, 'bl'], [1500, 'y']].map(([x, k], i) => `<g class="tw" style="animation-delay:-${i}s">${line(`M${x - 26} 668h52M${x - 18} 684h36M${x - 30} 702h60M${x - 14} 720h28`, k, 5)}</g>`).join('') + '</g>'
  } else {
    const diamond = (x, y, z, a, b, tail) => line(`M${x} ${y}Q${n(x + 60)} ${n(y + 240)} 1478 838`, 'w', 1.4, .6) + at(x, y, 'kite', `<g transform="scale(${z}) rotate(-14)">${path('M0 -70L46 -8L0 74L-46 -8Z', v(a))}${path('M0 -70L46 -8H0ZM0 74L-46 -8H0Z', v(b))}${line('M0 74C22 104 -20 128 6 160S-12 210 10 236', tail, 4)}${[112, 158, 204].map((t, i) => path(`M0 ${t}l-16 -9v18ZM0 ${t}l16 -9v18Z`, v([a, b, tail][i]))).join('')}</g>`, R(7, 11))
    sky = diamond(1190, 260, 1, 'r', 'y', 'bl') + diamond(1500, 190, 1.15, 'pu', 'pk', 'y') + diamond(1060, 440, .7, 'gr', 'y', 'r')
      + line('M1352 170Q1400 500 1478 838', 'w', 1.4, .6) + at(1352, 170, 'kite', path('M-100 20C-60 -52 60 -52 100 20C60 -8 34 -8 0 -2C-34 -8 -60 -8 -100 20Z', v('o')) + path('M-62 -4C-40 -34 40 -34 62 -4C34 -12 20 -12 0 -8C-20 -12 -34 -12 -62 -4Z', v('y')) + path('M-34 -6L0 62L34 -6L0 -1Z', v('r')) + line('M-12 40Q-30 90 -14 130M12 40Q30 90 14 136', 'pk', 5), 9)
  }
  const cf = falling(fest === 'phao-hoa' ? 18 : 0, confetti(['r', 'y', 'bl', 'pk', 'gr']), { size: [.5, .9], dur: [16, 26], drift: -120 })
  return scene(
    { s0: '#eef6f8', s1: '#fbf3e2', g: '#ffd070', sun: '#ffc548', e0: '#8fd8e6', e1: '#c4eeee', f: '#ffffff', a0: '#eee0c0', a1: '#f5ead0', w: '#b59a78', u1: '#ff6b57', u2: '#fff6e6', l1: '#3fae7c', l2: '#6cc795', cl: '#ffffff' },
    { s0: '#151e28', s1: '#33282c', g: '#7a4a34', sun: '#94593a', e0: '#14364a', e1: '#1d4a5c', f: '#5f7f88', a0: '#352c28', a1: '#3f342d', w: '#54443a', u1: '#c4483f', u2: '#b59c84', l1: '#1f6a55', l2: '#2c8067', cl: '#3a333c' },
    lin('sky', [[0, 's0'], [.64, 's1']]) + lin('sea', [[0, 'e0'], [1, 'e1']]) + rad('glow', 'g', .75),
    `<rect width="1600" height="1000" fill="url(#sky)"/><circle class="glow" cx="1240" cy="440" r="330" fill="url(#glow)"/><circle cx="1240" cy="440" r="62" fill="${v('sun')}"/>`
    + `<g class="cloud">${path('M930 372a24 24 0 0 1 30 -26a38 38 0 0 1 70 -8a28 28 0 0 1 44 34Z', v('cl'), ' opacity=".7"')}</g><g class="cloud slow">${path('M1090 286a20 20 0 0 1 26 -20a32 32 0 0 1 58 -6a24 24 0 0 1 38 26Z', v('cl'), ' opacity=".6"')}</g>`
    + path(sea, 'url(#sea)') + wave(690, 'f', 'wv', .45) + wave(735, 'f', 'wv b', .55) + sky + boat + wave(785, 'f', 'wv', .65)
    + `<g class="tide">${path(shore(-16), v('f'), ' opacity=".7"')}</g>` + path(shore(0), v('a0')) + path(shore(38), v('a1'))
    + path('M1216 868Q1296 850 1376 864Q1300 884 1216 868Z', v('a0')) + parasol + beach
    + path(tapered(trunk, 34, 16), v('w')) + `<path d="${rings}" fill="none" stroke="${v('a0')}" stroke-width="2" opacity=".5"/><g class="palm">` + path(fr, v('l1')) + path(fr2, v('l2')) + path(circle(1408, 466, 11) + circle(1428, 468, 11), v('w')) + '</g>' + cf.out,
    cf.css + `.kite{animation:kite 9s ease-in-out infinite alternate}@keyframes kite{from{transform:translate(-16px,10px) rotate(-7deg)}to{transform:translate(18px,-14px) rotate(8deg)}}.glow{transform-origin:1240px 440px;animation:sun 14s ease-in-out infinite alternate}@keyframes sun{from{transform:scale(.94)}to{transform:scale(1.07)}}.wv{animation:wv 13s ease-in-out infinite alternate}.b{animation-duration:17s;animation-direction:alternate-reverse}@keyframes wv{from{transform:translate(-26px,0)}to{transform:translate(26px,4px)}}.tide{animation:tide 10s ease-in-out infinite alternate}@keyframes tide{from{transform:translate(0,12px)}to{transform:translate(0,-9px)}}.palm{transform-origin:1418px 460px;animation:palm 9s ease-in-out infinite alternate}@keyframes palm{from{transform:rotate(-1.6deg)}to{transform:rotate(1.8deg)}}.boat{animation:boat 40s ease-in-out infinite alternate}@keyframes boat{from{transform:translate(-30px,0)}to{transform:translate(40px,2px)}}.cloud{animation:cloud 60s ease-in-out infinite alternate}.slow{animation-duration:85s}@keyframes cloud{from{transform:translate(-30px,0)}to{transform:translate(60px,0)}}`)
}

const LEAF = 'M0 -12L3 -6L8 -8L7 -2L12 0L6 4L7 8L1.500 6L1 13H-1L-1.500 6L-7 8L-6 4L-12 0L-7 -2L-8 -8L-3 -6Z'
const OVAL = 'M0 -12C8 -7 7 5 0 11C-7 5 -8 -7 0 -12Z'
function autumn(fest) {
  seed = 19
  const tree = (x, y, h, k) => { // cây xa: tán tròn mềm
    let d = ''; for (let i = 0; i < 11; i++) { const a = R(0, 6.28), q = Math.sqrt(rnd()) * h * .24; d += circle(x + Math.cos(a) * q, y - h * .66 + Math.sin(a) * q * 1.1, h * R(.1, .17)) }
    return path(tapered([[x, y + 4], [x + 1, y - h * .7]], h * .06, h * .02), v('w2')) + path(d, v(k))
  }
  const trunk = bez([[1560, 1010], [1530, 830], [1575, 640], [1510, 400]], 14)
  const arms = [[[1546, 700], [1500, 610], [1430, 560], [1345, 520]], [[1545, 600], [1500, 480], [1430, 400], [1370, 330]], [[1540, 520], [1580, 430], [1600, 380], [1640, 300]], [[1515, 430], [1500, 350], [1480, 290], [1490, 220]]]
  let wood = tapered(trunk, 52, 16), c = ['', '', ''], leaves = ['', '', '']
  const spots = []
  arms.forEach(b => { const p = bez(b, 10); wood += tapered(p, 17, 3); p.slice(3).forEach(q => spots.push(q)) })
  spots.forEach(([x, y]) => {
    for (let k = 0; k < 3; k++) c[k] += circle(x + R(-42, 42), y + R(-44, 26) - k * 7, R(22, 40) - k * 7)
    for (let i = 0; i < 9; i++) { const a = R(0, 6.28), r = R(20, 76), s = R(5, 9), q = R(0, 3.14), X = x + Math.cos(a) * r, Y = y - 10 + Math.sin(a) * r * .8, co = Math.cos(q), si = Math.sin(q), P = (f, g) => `${n(X + s * (f * co - g * si))} ${n(Y + s * (f * si + g * co))}`
      leaves[i % 3] += `M${P(-1.3, 0)}Q${P(0, -.9)} ${P(1.3, 0)}Q${P(0, .9)} ${P(-1.3, 0)}Z` }
  })
  let ground = ['', '', '']
  for (let i = 0; i < 90; i++) { const x = 1600 - 430 * Math.pow(rnd(), 1.5), y = 990 - R(0, 78) * (x - 1050) / 550, s = R(6, 11); ground[i % 3] += `M${n(x - s)} ${n(y)}Q${n(x)} ${n(y - s * .8)} ${n(x + s)} ${n(y + R(-3, 3))}Q${n(x)} ${n(y + s * .6)} ${n(x - s)} ${n(y)}Z` }
  let moon = '', hang = ''
  moon = `<circle cx="1275" cy="345" r="260" fill="url(#lamp)"/><circle cx="1275" cy="345" r="128" fill="${v('mn')}"/>` + path(circle(1232, 306, 22) + circle(1310, 392, 30) + circle(1322, 300, 13) + circle(1238, 398, 12), v('gl'), ' opacity=".4"')
  hang = starLantern(1352, 520, 34, 46, 'r', 'gr') + starLantern(1444, 566, 60, 56, 'o', 'pk') + lantern(1500, 470, 60, 1.05, 'pu', 1)
  const carp = `<g class="tw">${lamp(110)}</g>` + path('M-78 0C-50 -44 14 -44 48 -6L96 -40C86 -12 86 14 98 42L48 8C14 44 -50 44 -78 0Z', v('r')) + path('M-30 -33Q0 -66 26 -26Q0 -36 -30 -33ZM-20 34Q0 58 18 28Z', v('y')) + line('M-22 -26Q-8 0 -22 26M0 -28Q14 0 0 28M22 -20Q32 0 22 20M58 -8L88 -26M60 2H86M58 10L88 28', 'y', 4) + path(circle(-50, -8, 8), v('mn')) + path(circle(-51, -8, 4), v('w'))
  hang += line('M1300 990L1326 800', 'gd', 6) + at(1330, 790, 'bob', carp, 7)
  const sh = (d, k) => `<path d="${d}" fill="${v(k)}"/>`
  const f = falling(34, [sh(LEAF, 'c1'), sh(OVAL, 'c2'), sh(LEAF, 'c3'), sh(LEAF, 'r'), sh(OVAL, 'y')], { size: [.9, 1.5], dur: [15, 26], drift: -160 })
  return scene(
    { s0: '#faf4e8', s1: '#f7e9d0', g: '#ffeec4', h1: '#f2dfc0', h2: '#ecd2a8', h3: '#e4c291', w: '#a07f5e', w2: '#c4a585', mn: '#fff2bf', c0: '#f6b04c', c1: '#f58a1f', c2: '#ffc93c', c3: '#e4572e' },
    { s0: '#1d1814', s1: '#31231a', g: '#5c3b20', h1: '#33261c', h2: '#3d2c1e', h3: '#483221', w: '#4f3a2c', w2: '#4a3728', mn: '#a98c4e', c0: '#7a4a1c', c1: '#c96f22', c2: '#a8701f', c3: '#b8432a' },
    lin('sky', [[0, 's0'], [1, 's1']]) + rad('glow', 'g', .9),
    `<rect width="1600" height="1000" fill="url(#sky)"/><circle cx="1260" cy="520" r="430" fill="url(#glow)"/>` + moon + path(hill(850, 720, 60), v('h1'))
    + [[1130, 792, 105, 'c0'], [1195, 775, 130, 'c2'], [1262, 752, 118, 'c0'], [1338, 720, 150, 'c2'], [1410, 700, 120, 'c0']].map(a => tree(...a)).join('')
    + path(hill(930, 820, 40), v('h2')) + path(hill(1000, 905, 25), v('h3'))
    + path(c[0], v('c0')) + path(wood, v('w')) + path(c[1], v('c2'), ' opacity=".75"') + `<g class="crown">` + path(leaves[0], v('c1')) + path(leaves[1], v('c2')) + path(leaves[2], v('c3')) + '</g>'
    + path(ground[0], v('c1')) + path(ground[1], v('c2')) + path(ground[2], v('c3')) + hang + f.out,
    f.css + `.crown{transform-origin:1530px 600px;animation:crown 10s ease-in-out infinite alternate}@keyframes crown{from{transform:rotate(-.4deg)}to{transform:rotate(.6deg)}}`)
}

// Đêm hoa đăng Hội An: phố cổ, dây đèn lồng, hoa đăng trên sông
function hoian() {
  seed = 88
  const KS = ['r', 'y', 'pk', 'bl', 'o', 'pu', 'gr']
  const house = (x, w, h, k) => { const y = 770 - h
    let win = '', fr = ''
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const X = x + w * (.14 + .44 * i), Y = y + 34 + j * h * .46; fr += `M${n(X - 5)} ${n(Y - 5)}h${n(w * .28 + 10)}v${n(h * .3 + 10)}h${n(-w * .28 - 10)}Z`; win += `M${n(X)} ${n(Y)}h${n(w * .28)}v${n(h * .3)}h${n(-w * .28)}Z` }
    return path(`M${x} ${n(y)}h${w}V770h${-w}Z`, v(k)) + path(fr, v('w')) + `<g class="tw" style="animation-duration:${n(R(5, 9))}s">${path(win, v('gl'))}</g>` + path(`M${x - 16} ${n(y + 8)}L${n(x + 10)} ${n(y - 34)}H${n(x + w - 10)}L${n(x + w + 16)} ${n(y + 8)}Z`, v('rf')) + path(`M${x - 8} ${n(y + h * .46)}h${w + 16}l-6 12h${-w - 4}Z`, v('rf')) }
  const string = (x0, y0, x1, y1, sag, num, z) => { let o = line(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`, 'w', 2.5)
    for (let i = 0; i < num; i++) { const t = (i + .6) / num, u = 1 - t; o += lantern(u * u * x0 + 2 * u * t * (x0 + x1) / 2 + t * t * x1, u * u * y0 + 2 * u * t * ((y0 + y1) / 2 + sag * 2) + t * t * y1, 10, z * R(.9, 1.15), KS[Math.floor(R(0, 7))], i % 3) }
    return o }
  const lotus = (x, y, z, k) => at(x, y, 'bob', `<g transform="scale(${z})"><g class="tw">${lamp(62)}</g>${path('M-34 0C-36 -20 -24 -24 -14 -10C-14 -30 -4 -38 0 -40C4 -38 14 -30 14 -10C24 -24 36 -20 34 0C20 14 -20 14 -34 0Z', v(k))}${path('M0 -30C9 -20 7 -10 0 -6C-7 -10 -9 -20 0 -30Z', v('gl'))}${line('M-30 16h60M-18 23h36', k, 3)}</g>`, R(5, 8))
  let refl = ''; for (let i = 0; i < 16; i++) { const x = R(1130, 1590), y = R(790, 980); refl += line(`M${n(x)} ${n(y)}h${n(R(20, 60))}`, KS[i % 7], 4, .5) }
  const sh = (d, k) => `<path d="${d}" fill="${v(k)}"/>`
  const f = falling(18, [sh(LEAF, 'c1'), sh(OVAL, 'y'), sh(LEAF, 'c3')], { size: [.8, 1.2], dur: [18, 28], drift: -160 })
  return scene(
    { s0: '#faf4e8', s1: '#ffe3bd', g: '#ffd58a', e0: '#bfe0dc', e1: '#d8ece2', w: '#8a6244', a: '#f7bf4f', b: '#f2a63c', d: '#fad07a', rf: '#b5573a', bk: '#d8b98e', c1: '#f58a1f', c3: '#e4572e' },
    { s0: '#1d1814', s1: '#3a2418', g: '#7a4a20', e0: '#152c38', e1: '#1c3a44', w: '#4a3222', a: '#8a5a22', b: '#754a1e', d: '#94662c', rf: '#5a2c22', bk: '#3a2a20', c1: '#c96f22', c3: '#b8432a' },
    lin('sky', [[0, 's0'], [1, 's1']]) + lin('riv', [[0, 'e0'], [1, 'e1']]) + rad('glow', 'g', .9),
    `<rect width="1600" height="1000" fill="url(#sky)"/><circle cx="1400" cy="560" r="440" fill="url(#glow)"/>` + house(1105, 92, 150, 'd') + house(1206, 104, 188, 'b') + house(1320, 112, 224, 'a') + house(1444, 172, 270, 'd')
    + path('M1060 766H1600V790H1060Z', v('bk')) + path('M0 786H1600V1000H0Z', 'url(#riv)') + refl
    + string(1120, 250, 1620, 170, 60, 6, .95) + string(1180, 430, 1620, 330, 45, 5, 1.1)
    + lotus(1190, 850, .8, 'pk') + lotus(1300, 900, 1, 'y') + lotus(1420, 845, .9, 'r') + lotus(1530, 915, 1.2, 'pk') + lotus(1395, 960, 1.1, 'o') + f.out, f.css)
}

function winter(fest) {
  seed = 63
  const pine = (x, y, h) => {
    const w = h * .23, T = 6; let g = `M${n(x - h * .022)} ${n(y + 6)}V${n(y - h * .2)}H${n(x + h * .022)}V${n(y + 6)}Z`, s = ''
    for (let i = 0; i < T; i++) {
      const yb = y - h * (.1 + .145 * i), yt = yb - h * (.27 - .008 * i), ww = w * (1 - i / T * .84) * R(.93, 1.07), k = 6
      g += `M${n(x)} ${n(yt)}Q${n(x + ww * .35)} ${n(yb - h * .07)} ${n(x + ww)} ${n(yb)}`
      for (let j = 1; j <= k; j++) { const X = x + ww - 2 * ww * j / k; g += `Q${n(X + ww / k)} ${n(yb + h * (j % 2 ? .028 : .012))} ${n(X)} ${n(yb + (j === k ? 0 : h * .006))}` }
      g += `Q${n(x - ww * .35)} ${n(yb - h * .07)} ${n(x)} ${n(yt)}Z`
      const q = ww * .8, ys = yb - h * .022
      s += `M${n(x)} ${n(yt)}Q${n(x - ww * .33)} ${n(yb - h * .08)} ${n(x - q)} ${n(ys)}Q${n(x - q * .6)} ${n(ys - h * .012)} ${n(x - q * .45)} ${n(ys - h * .03)}Q${n(x - q * .2)} ${n(ys - h * .03)} ${n(x - q * .05)} ${n(ys - h * .07)}Q${n(x + q * .2)} ${n(ys - h * .06)} ${n(x + q * .3)} ${n(ys - h * .075)}Q${n(x + q * .1)} ${n(yt + h * .06)} ${n(x)} ${n(yt)}Z`
    }
    return [g, s]
  }
  const row = (from, step, y, h, fill, snow, o) => {
    let g = '', s = ''
    for (let x = from; x < 1660; x += step * R(.8, 1.2)) { const t = Math.max(0, (x - from) / (1620 - from)), [a, b] = pine(x, y(t) + R(-5, 5), h * (.5 + .5 * t) * R(.85, 1.12)); g += a; s += b }
    return path(g, v(fill)) + path(s, v(snow), ` opacity="${o}"`)
  }
  const flake = `<circle r="3.200" fill="${v('f')}"/>`, soft = `<circle r="5" fill="${v('f')}" opacity=".6"/>`
  const f = falling(fest === 'nam-moi' ? 34 : 44, [flake, flake, soft], { size: [.7, 1.6], dur: [16, 32], drift: -90, spin: false })
  let sky = '', front = ''
  if (fest === 'giang-sinh') {
    const X = 1440, Y = 962, H = 640, [g, sn] = pine(X, Y, H)
    front = `<circle cx="${X}" cy="640" r="330" fill="url(#lamp)" opacity=".7"/>` + path(g, v('xm')) + path(sn, v('n'), ' opacity=".55"')
    const K = ['r', 'y', 'bl', 'pk', 'o', 'pu'], groups = ['', '', '', '', '', '']
    let gar = ''
    for (let i = 0; i < 6; i++) { const yb = Y - H * (.13 + .145 * i), w = H * .2 * (1 - i / 6 * .84); gar += `M${n(X - w)} ${n(yb - 6)}Q${X} ${n(yb + 34 - i * 3)} ${n(X + w)} ${n(yb - 22)}`
      const c = Math.max(2, 7 - i); for (let j = 0; j < c; j++) { const t = (j + .5) / c, y = (1 - t) * (1 - t) * (yb - 6) + 2 * t * (1 - t) * (yb + 34 - i * 3) + t * t * (yb - 22); groups[(i * 2 + j) % 6] += circle(X - w + 2 * w * t, y + 9, 9.5 - i * .7) } }
    front += line(gar, 'gl', 4) + groups.map((d, i) => `<g class="tw" style="animation-delay:-${n(i * 1.3)}s">${path(d, v(K[i]))}</g>`).join('')
      + `<g transform="translate(${X} ${n(Y - H - 4)})"><g class="tw">${lamp(95)}</g>${path(starD(36, .45), v('y'))}</g>`
    const gift = (x, y, w, h, a, b) => path(`M${x} ${y - h}h${w}v${h}h${-w}Z`, v(a)) + path(`M${x - 5} ${y - h - 4}h${w + 10}v14h${-w - 10}ZM${n(x + w * .42)} ${y - h}h${n(w * .16)}v${h}h${n(-w * .16)}Z`, v(b)) + path(`M${n(x + w / 2)} ${y - h - 4}c-34 -34 -44 -4 0 0c44 -4 34 -34 0 0Z`, v(b))
    front += gift(1300, 975, 66, 52, 'r', 'y') + gift(1376, 985, 54, 70, 'bl', 'pk') + gift(1480, 984, 74, 56, 'gr', 'r') + gift(1556, 978, 58, 78, 'pu', 'y')
  } else {
    sky = firework(1190, 235, 130, 'pu', 'pk', 8) + firework(1370, 175, 160, 'y', 'o', 9) + firework(1535, 290, 125, 'r', 'y', 10.5) + firework(1290, 430, 110, 'bl', 'gr', 11) + firework(1450, 450, 95, 'pk', 'y', 9.7) + firework(1480, 130, 110, 'bl', 'pk', 8.6) + firework(1555, 470, 90, 'gr', 'y', 9.3)
  }
  const cf = fest === 'giang-sinh' ? { out: '' } : falling(20, confetti(['r', 'y', 'bl', 'pk', 'gr', 'pu']), { size: [.5, .95], dur: [16, 26], drift: -90 })
  return scene(
    { s0: '#eaf0f5', s1: '#cfe2f2', g: '#ffffff', t1: '#ccd9e1', t2: '#adc2ca', xm: '#1f8f63', t3: '#5fa39c', n: '#f6fafc', g1: '#e9f0f5', g2: '#f3f7fa', f: '#a9c3d3' },
    { s0: '#121a24', s1: '#1f3350', g: '#3d5f8c', t1: '#213142', t2: '#22404a', xm: '#17624a', t3: '#1c4a48', n: '#4c6376', g1: '#2a3a4a', g2: '#344658', f: '#b9cbd9' },
    lin('sky', [[0, 's0'], [1, 's1']]) + rad('glow', 'g', .8),
    `<rect width="1600" height="1000" fill="url(#sky)"/><circle cx="1250" cy="380" r="380" fill="url(#glow)"/>` + sky
    + row(960, fest === 'nam-moi' ? 74 : 52, t => 850 - 90 * t, 300, 't1', 'n', .35) + path(hill(960, 770, 30), v('g1'))
    + row(1130, 72, t => 905 - 75 * t, 430, 't2', 'n', .6) + path(hill(1010, 850, 20), v('g1'))
    + row(1370, 105, t => 950 - 25 * t, fest === 'giang-sinh' ? 480 : 560, 't3', 'n', .85) + path(hill(1050, 905, 10), v('g2')) + front + f.out + cf.out,
    f.css)
}
const all = { tet: spring('tet'), 'hoi-lim': spring('hoi-lim'), 'phao-hoa': summer('phao-hoa'), 'tha-dieu': summer('tha-dieu'), 'trung-thu': autumn(), 'hoa-dang': hoian(), 'giang-sinh': winter('giang-sinh'), 'nam-moi': winter('nam-moi') }
for (const [k, s] of Object.entries(all)) console.log(k, s.length)
if (process.argv[2]) for (const [k, s] of Object.entries(all)) writeFileSync(`${process.argv[2]}/${k}.svg`, s)
writeFileSync(fileURLToPath(new URL('../hooks/scenes.ts', import.meta.url)), '// Tệp sinh tự động từ art/build.mjs, không sửa tay.\nexport const SCENES = {\n' + Object.entries(all).map(([k, s]) => `  ${JSON.stringify(k)}: ${JSON.stringify(s)},\n`).join('') + '} as const\n')
