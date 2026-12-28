// Mèo tam thể vẽ bằng điểm ảnh. Mỗi khung là một lưới W x H, chân mèo ở hàng cuối.
export const W = 40
export const H = 30

export type Eye = 'open' | 'shut' | 'happy' | 'wide' | 'sad'
export type Pose = 'sit' | 'walk' | 'run' | 'loaf' | 'sleep' | 'groom' | 'stretch' | 'type' | 'read' | 'cheer' | 'hang' | 'belly' | 'peek' | 'eat' | 'swat'
export type Hat = 'none' | 'noel' | 'nonla'
/** `f`: số khung đã trôi qua; `lookX`, `lookY`: -1, 0, 1. */
export type Frame = { pose: Pose; f: number; eye: Eye; dir: 1 | -1; lookX: number; lookY: number; hat: Hat; ear: boolean }
export type Grid = (string | null)[][]

const C: Record<string, string> = {
  K: '#5a4442', W: '#fff6ea', S: '#f1dfcc', O: '#f29a3f', B: '#4b3d43', P: '#f7a3ad', E: '#33282c', H: '#ffffff', M: '#a8605f',
  R: '#e03a3e', G: '#8c97a3', g: '#b9c3cc', Y: '#f3cf7a', y: '#dcae52', U: '#4f8fd0',
}
const HEAD = [
  '..K.........K..',
  '.KOK.......KBK.',
  '.KOPK.....KPBK.',
  'KOOOOKKKKKBBBBK',
  'KOOOOOWWWWBBBBK',
  'KOOOWWWWWWWWBBK',
  'KOOWWWWWWWWWWBK',
  'KWWWWWWWWWWWWWK',
  'KPPWWWWPWWWWPPK',
  'KWWWWMWMWMWWWWK',
  '.KWWWWMWMWWWWK.',
  '..KKKKKKKKKKK..',
]
const NOEL = ['......KKK......', '....KKRRRKK....', '...KRRRRRRKHH..', '..KRRRRRRRKHH..', '..HHHHHHHHHHH..', '..HHHHHHHHHHH..']
const NONLA = ['.......K.......', '.....KKYKK.....', '...KKYYyYYKK...', '.KKYYyYYYyYYKK.', 'KYYyYYYyYYYyYYK', 'KKKKKKKKKKKKKKK']

export function draw({ pose, f, eye, dir, lookX, lookY, hat, ear }: Frame): Grid {
  const g: Grid = Array.from({ length: H }, () => Array<string | null>(W).fill(null))
  const px = (x: number, y: number, k: string) => {
    const X = Math.round(x), Y = Math.round(y)
    const row = g[Y]
    if (row !== undefined && X >= 0 && X < W && k !== '.') row[X] = C[k] ?? null
  }
  const stamp = (rows: readonly string[], x: number, y: number) =>
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) px(x + i, y + j, row[i] ?? '.') })
  // Khối bo góc có viền; `tone` cho màu theo vị trí 0..1.
  const blob = (x: number, y: number, w: number, h: number, tone: (u: number, v: number) => string) => {
    const a = w / 2, b = h / 2
    const inside = (i: number, j: number) => Math.abs((i + 0.5 - a) / a) ** 2.8 + Math.abs((j + 0.5 - b) / b) ** 2.8 <= 1
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        if (!inside(i, j)) continue
        const edge = !inside(i - 1, j) || !inside(i + 1, j) || !inside(i, j - 1) || !inside(i, j + 1)
        px(x + i, y + j, edge ? 'K' : tone(i / w, j / h))
      }
    }
  }
  const coat = (u: number, v: number) => (v < 0.62 && u < 0.36 ? 'O' : v < 0.55 && u > 0.66 ? 'B' : v > 0.8 ? 'S' : 'W')
  const leg = (x: number, y: number, h: number, k = 'W') => {
    for (let j = 0; j < h; j++) { px(x, y + j, 'K'); px(x + 1, y + j, k); px(x + 2, y + j, k); px(x + 3, y + j, 'K') }
    for (let i = 0; i < 4; i++) px(x + i, y + h, 'K')
  }
  // Đuôi: chuỗi đốt 2x2 uốn theo sóng, chóp đen.
  const tail = (x: number, y: number, len: number, lift: number, wave: number, side: 1 | -1 = 1) => {
    const at = Array.from({ length: len }, (_, i) => {
      const t = i / len
      return [x + side * (i * 0.62 + Math.sin(f / 5 + t * 3) * wave * t), y - lift * t * t * len * 0.75 - i * 0.18] as const
    })
    for (const [a, b] of at) for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) if ((i > -1 && i < 2) || (j > -1 && j < 2)) px(a + i, b + j, 'K')
    at.forEach(([a, b], i) => { for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) px(a + k, b + j, i > len - 4 ? 'B' : i % 5 < 3 ? 'O' : 'W') })
  }
  const head = (x: number, y: number) => {
    stamp(HEAD, x, y)
    if (ear) { px(x + 2, y, '.'); const r = g[Math.round(y)]; if (r !== undefined) r[Math.round(x) + 2] = null; px(x + 1, y + 1, 'K') }
    for (const ex of [3, 10]) {
      const cx = x + ex + (eye === 'open' || eye === 'wide' ? lookX : 0), cy = y + 5 + (eye === 'open' ? lookY : 0)
      if (eye === 'open' || eye === 'wide') {
        const tall = eye === 'wide' ? 4 : 3
        for (let j = 0; j < tall; j++) { px(cx, cy + j, 'E'); px(cx + 1, cy + j, 'E') }
        px(cx + (lookX < 0 ? 0 : 1), cy, 'H')
      } else if (eye === 'shut') { px(cx - 0, cy + 2, 'E'); px(cx + 1, cy + 2, 'E'); px(cx - 1, cy + 1, 'E'); px(cx + 2, cy + 1, 'E') }
      else if (eye === 'happy') { px(cx - 1, cy + 2, 'E'); px(cx, cy + 1, 'E'); px(cx + 1, cy + 1, 'E'); px(cx + 2, cy + 2, 'E') }
      else { px(cx, cy + 1, 'E'); px(cx + 1, cy + 1, 'E'); px(cx, cy + 2, 'E'); px(cx + 1, cy + 2, 'E'); px(cx + (ex === 3 ? -1 : 2), cy, 'E'); if (f % 24 < 14) px(cx + (ex === 3 ? 0 : 1), cy + 3 + Math.floor((f % 24) / 5), 'U') }
    }
    if (hat === 'noel') stamp(NOEL, x, y - 3)
    if (hat === 'nonla') stamp(NONLA, x, y - 3)
  }
  const seat = (lean = 0) => {
    tail(23, 25, 13, 0.55, 2.4)
    blob(13 + lean, 18, 14, 12, coat)
  }
  const paws = (l = 0, r = 0) => { blob(14, 26 - l, 6, 4, () => 'W'); blob(20, 26 - r, 6, 4, () => 'W') }
  const breathe = Math.sin(f / 9) > 0.3 ? 1 : 0

  switch (pose) {
    case 'sit': seat(); paws(); head(12 + (lookX > 0 ? 1 : lookX < 0 ? -1 : 0), 8 + breathe); break
    case 'swat': seat(); blob(14, 26, 6, 4, () => 'W'); head(12, 8); f % 6 < 3 ? blob(26, 14, 7, 5, () => 'W') : blob(24, 20, 6, 5, () => 'W'); break
    case 'groom': { seat(); blob(20, 26, 6, 4, () => 'W'); const up = f % 8 < 4 ? 0 : 2; head(12, 9 + (up ? 0 : 1)); blob(12, 17 + up - 1, 6, 6, () => 'W'); px(17, 18 + up, 'P'); px(18, 18 + up, 'P'); break }
    case 'type': { // máy tính xách tay, hai chân gõ luân phiên
      seat(); head(12, 7 + (f % 6 < 3 ? 1 : 0))
      const q = f % 4 < 2
      blob(12, q ? 19 : 21, 6, 5, () => 'W'); blob(22, q ? 21 : 19, 6, 5, () => 'W')
      for (let j = 23; j < 30; j++) for (let i = 11; i < 29; i++) px(i, j, j === 23 || j === 29 || i === 11 || i === 28 ? 'G' : 'g')
      px(19, 25, 'R'); px(21, 25, 'R'); for (let i = 18; i < 23; i++) px(i, 26, i === 18 || i === 22 ? '.' : 'R'); px(20, 27, 'R'); px(18, 25, 'R'); px(22, 25, 'R'); px(20, 25, 'g')
      break
    }
    case 'read': {
      seat(); head(12, 8)
      for (let j = 0; j < 7; j++) for (let i = 0; i < 20; i++) { const b = j === 6 || i === 0 || i === 19; px(10 + i, 23 + j - (Math.abs(i - 9.5) > 6 ? 1 : 0), b ? 'R' : i === 9 || i === 10 ? 'y' : j % 2 && i > 1 && i < 18 && i !== 8 && i !== 11 ? 'g' : 'H') }
      if (f % 30 < 5) for (let j = 0; j < 6; j++) px(19 - (f % 30) + 3, 20 + j, 'H')
      blob(8, 25, 5, 4, () => 'W'); blob(27, 25, 5, 4, () => 'W'); break
    }
    case 'eat': tail(23, 25, 13, 0.5, 2); blob(16, 18, 15, 12, coat); head(9, 14 + (f % 6 < 3 ? 1 : 0)); break
    case 'walk': case 'run': {
      const fast = pose === 'run', s = f * (fast ? 1.5 : 0.75), hop = fast ? Math.abs(Math.sin(s / 1)) * 2.5 : Math.abs(Math.sin(s)) * 0.8
      const A = fast ? 3.2 : 1.8, y = 23 - hop
      tail(6, 17 - hop, 11, fast ? 0.2 : 0.75, 2, -1)
      leg(9 - Math.sin(s) * A, y, 5 - Math.max(0, Math.cos(s)) * 2, 'S'); leg(21 - Math.sin(s + 2.6) * A, y, 5 - Math.max(0, Math.cos(s + 2.6)) * 2, 'S')
      blob(6, 15 - hop, 22, 11, coat)
      leg(8 + Math.sin(s) * A, y, 5 - Math.max(0, -Math.cos(s)) * 2); leg(20 + Math.sin(s + 2.6) * A, y, 5 - Math.max(0, -Math.cos(s + 2.6)) * 2)
      head(21, 7 - hop + (Math.sin(s * 2) > 0 ? 1 : 0)); break
    }
    case 'stretch': tail(8, 15, 11, 0.9, 1.5, -1); leg(8, 22, 6); leg(12, 22, 6, 'S'); blob(6, 14, 15, 11, coat); blob(13, 18, 14, 9, () => 'W'); blob(25, 26, 11, 4, () => 'W'); head(20, 14); break
    case 'loaf': tail(25, 26, 10, 0.1, 1); blob(9, 17 - breathe + 1, 22, 13 + breathe - 1, coat); head(9, 11 + breathe); break
    case 'sleep': blob(8, 18 - breathe, 24, 12 + breathe, coat); head(7, 18); for (let i = 0; i < 15; i++) { px(16 + i, 27, 'K'); px(16 + i, 28, i < 3 ? 'B' : i % 5 < 3 ? 'O' : 'W'); px(16 + i, 29, 'K') } break
    case 'cheer': tail(23, 22, 13, 0.9, 3); blob(13, 16, 14, 11, coat); blob(9, f % 6 < 3 ? 11 : 13, 6, 6, () => 'W'); blob(25, f % 6 < 3 ? 13 : 11, 6, 6, () => 'W'); leg(15, 25, 3); leg(21, 25, 3); head(12, 6); break
    case 'hang': tail(20, 22, 11, -0.35, 2.6); blob(14, 14, 12, 13, coat); leg(14 + Math.sin(f / 3), 24, 4); leg(21 + Math.sin(f / 3 + 1), 24, 4); blob(10, 16, 5, 7, () => 'W'); blob(25, 16, 5, 7, () => 'W'); head(12, 5); break
    case 'belly': { const k = f % 6 < 3 ? 0 : 1; blob(8, 18, 25, 11, (u, v) => (v < 0.75 && u > 0.2 ? 'W' : coat(u, v))); blob(20, 14 - k, 5, 7, () => 'W'); blob(26, 13 + k, 5, 7, () => 'W'); tail(31, 26, 8, 0.2, 1.6); head(5, 17); break }
    case 'peek': head(12, 19 + breathe); blob(9, 27, 6, 4, () => 'W'); blob(24, 27, 6, 4, () => 'W'); break
  }

  // Bốn dáng nằm vẽ đầu ở bên trái, các dáng còn lại ở bên phải.
  const isLeft = pose === 'loaf' || pose === 'sleep' || pose === 'belly' || pose === 'eat'

  return (dir === 1) !== isLeft ? g : g.map(row => [...row].reverse())
}

/** Gộp các điểm cùng màu liền nhau trên một hàng thành một đoạn. */
export type Run = { x: number; y: number; n: number; color: string }
export const runsOf = (g: Grid): Run[] => {
  const out: Run[] = []
  g.forEach((row, y) => {
    let last: Run | undefined
    row.forEach((color, x) => {
      if (color === null) { last = undefined; return }
      if (last !== undefined && last.color === color) last.n += 1
      else { last = { x, y, n: 1, color }; out.push(last) }
    })
  })
  return out
}
