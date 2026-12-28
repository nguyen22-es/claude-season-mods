import type { Signal, Task } from '../types'
import { W } from './sprites'
import type { Eye, Pose } from './sprites'
import { DRAG, EAT, IDLE, OOPS, PET, TYPING, WORK, pickOne } from './words'

/** Một điểm ảnh rộng, cao bao nhiêu ô chữ; một nhịp dài bao nhiêu mili giây. */
export const PX = 0.36
export const PY = 0.15
export const TICK = 90
export const CAT = W * PX
const SEC = 1000 / TICK

export type Act =
  | 'sit' | 'look' | 'walk' | 'run' | 'groom' | 'stretch' | 'yawn' | 'loaf' | 'sleep' | 'peek'
  | 'chase' | 'swat' | 'watch' | 'type' | 'read' | 'think' | 'cheer' | 'sad' | 'purr' | 'belly' | 'eat' | 'drag' | 'fall' | 'startle'
export type Heart = { x: number; y: number; age: number }
export type Cat = {
  x: number // mép trái, theo ô chữ
  up: number // độ cao so với mặt ô nhập, theo hàng
  vy: number
  dir: 1 | -1
  act: Act
  t: number // số nhịp đã ở trong hành động này
  end: number
  goal: number
  next: Act | undefined
  f: number
  blink: number
  lookX: number
  lookY: number
  still: number // số nhịp kể từ lần cuối có ai để ý tới mèo
  seq: number
  task: Task
  isWorking: boolean
  say: string
  sayFor: number
  quiet: number // số nhịp tới câu nói bâng quơ kế tiếp
  hearts: Heart[]
  ball: { x: number; v: number; hits: number } | undefined
  fish: { x: number; up: number } | undefined
  covered: number
}
/** `free`: các đoạn trống [từ, tới] mà mèo đứng không che chữ. */
export type World = { columns: number; free: readonly (readonly [number, number])[]; pointer: { x: number; y: number } | undefined }

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const secs = (a: number, b: number) => Math.round(rand(a, b) * SEC)
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b))

export const newCat = (columns: number): Cat => ({
  x: clamp(columns * 0.72, 0, columns - CAT), up: 0, vy: 0, dir: -1, act: 'sit', t: 0, end: secs(2, 4), goal: 0, next: undefined,
  f: 0, blink: 30, lookX: 0, lookY: 0, still: 0, seq: -1, task: 'none', isWorking: false, say: '', sayFor: 0, quiet: secs(15, 30),
  hearts: [], ball: undefined, fish: undefined, covered: 0,
})

export const speak = (c: Cat, text: string, seconds = 3.2) => { c.say = text; c.sayFor = Math.round(seconds * SEC); c.quiet = secs(22, 50) }
export const go = (c: Cat, act: Act, a = 3, b = 6) => { c.act = act; c.t = 0; c.end = secs(a, b); c.next = undefined }
const walkTo = (c: Cat, goal: number, act: 'walk' | 'run' = 'walk', next?: Act) => {
  go(c, act, 30, 30); c.goal = goal; c.dir = goal >= c.x ? 1 : -1; c.next = next
}
const spot = (c: Cat, w: World): number => {
  const fits = w.free.filter(([a, b]) => b - a >= CAT)
  if (fits.length === 0) return clamp(c.x + rand(-30, 30), 0, w.columns - CAT)
  const [a, b] = pickOne(fits)
  return clamp(rand(a, b - CAT), Math.max(0, c.x - 45), Math.min(w.columns - CAT, c.x + 45))
}
const hearts = (c: Cat, n: number) => { for (let i = 0; i < n; i++) c.hearts.push({ x: rand(3, CAT - 3), y: rand(3, 4), age: -i * 3 }); c.hearts = c.hearts.slice(-8) }
export const isCovering = (c: Cat, w: World) => !w.free.some(([a, b]) => c.x >= a - 0.5 && c.x + CAT <= b + 0.5)
const isBusy = (c: Cat) => ['drag', 'fall', 'purr', 'belly', 'eat', 'cheer', 'startle'].includes(c.act)

/** Chọn việc tiếp theo: mỗi hành động dẫn sang vài hành động hợp lẽ, có trọng số. */
const decide = (c: Cat, w: World) => {
  if (c.next !== undefined) { const next = c.next; go(c, next, 3, 7); return }
  const roll = Math.random()

  if (c.isWorking) {
    // Phần lớn thời gian làm cùng Claude, xen kẽ những phút lơ đãng.
    if (roll < 0.62) {
      if (c.task === 'write') go(c, 'type', 6, 12)
      else if (c.task === 'read' || c.task === 'web') go(c, 'read', 6, 12)
      else if (c.task === 'run' || c.task === 'team') walkTo(c, spot(c, w), 'run', pickOne(['sit', 'look', 'type']))
      else go(c, 'think', 4, 8)
    } else if (roll < 0.74) go(c, 'look', 2, 4)
    else if (roll < 0.84) walkTo(c, spot(c, w))
    else if (roll < 0.92) go(c, 'groom', 3, 5)
    else startBall(c, w)
    return
  }
  const isTired = c.still > 150 * SEC

  if (c.act === 'sleep') { if (roll < 0.75) go(c, 'sleep', 20, 45); else go(c, 'stretch', 2, 3); return }
  if (c.act === 'yawn') { go(c, isTired ? 'sleep' : 'loaf', 12, 30); return }
  if (c.act === 'stretch') { roll < 0.6 ? walkTo(c, spot(c, w)) : go(c, 'groom', 3, 6); return }
  if (isTired && roll < 0.5) { go(c, 'yawn', 1.5, 2.2); return }
  if (roll < 0.22) walkTo(c, spot(c, w), 'walk', pickOne(['sit', 'look', 'loaf', 'groom']))
  else if (roll < 0.38) go(c, 'groom', 3, 6)
  else if (roll < 0.48) go(c, 'look', 3, 5)
  else if (roll < 0.57) go(c, 'watch', 3, 5)
  else if (roll < 0.68) go(c, 'loaf', 8, 16)
  else if (roll < 0.8) startBall(c, w)
  else if (roll < 0.88) go(c, 'stretch', 1.8, 2.6)
  else if (roll < 0.94) walkTo(c, spot(c, w), 'run', 'sit')
  else go(c, 'sit', 3, 6)
}
export const startBall = (c: Cat, w: World) => {
  const side = c.x + CAT / 2 < w.columns / 2 ? 1 : -1
  c.ball = { x: clamp(c.x + CAT / 2 + side * 12, 1, w.columns - 3), v: side * 0.9, hits: Math.round(rand(3, 6)) }
  go(c, 'chase', 14, 18)
}
const wake = (c: Cat) => { c.still = 0 }

/** Phản ứng với một tin từ phía Claude hoặc người dùng. */
export const hear = (c: Cat, s: Signal, w: World) => {
  if (s.seq === c.seq) return
  const isFirst = c.seq === -1
  c.seq = s.seq
  if (s.kind === 'none' || (isFirst && s.kind !== 'hello')) { c.task = s.task; return }
  const wasAsleep = c.act === 'sleep'
  wake(c)
  if (c.act === 'drag' || c.act === 'fall') { c.task = s.task; return }
  switch (s.kind) {
    case 'typing':
      if (wasAsleep) go(c, 'stretch', 1.5, 2)
      else if (!c.isWorking && !isBusy(c) && c.act !== 'watch') { go(c, 'watch', 3, 4); if (Math.random() < 0.18) speak(c, pickOne(TYPING), 2.4) }
      else if (c.act === 'watch') c.end = c.t + secs(2.5, 3.5)
      break
    case 'submit': c.ball = undefined; c.task = 'think'; speak(c, s.say); go(c, 'cheer', 0.9, 1.2); c.next = 'think'; break
    case 'tool': {
      const isNew = c.task !== s.task
      c.task = s.task
      if (isNew && !isBusy(c)) { decideSoon(c); if (c.sayFor === 0 && Math.random() < 0.45) speak(c, pickOne(WORK[s.task])) }
      break
    }
    case 'oops': c.task = s.task; go(c, 'startle', 0.8, 1); c.next = 'sad'; speak(c, pickOne(OOPS)); break
    case 'done': c.task = 'none'; c.ball = undefined; go(c, 'cheer', 2.2, 3); speak(c, s.say); hearts(c, 2); break
    case 'stopped': c.task = 'none'; go(c, 'look', 2, 3); speak(c, s.say); break
    case 'hello': go(c, 'cheer', 1.5, 2); speak(c, s.say); break
    case 'feed': { // cá rơi trước mặt; sát mép thì rơi phía bên kia
      const side = c.dir === 1 ? (c.x + CAT + 10 < w.columns ? 1 : -1) : c.x > 10 ? -1 : 1
      const x = clamp(side === 1 ? c.x + CAT + 5 : c.x - 8, 0, w.columns - 4)
      c.ball = undefined; c.fish = { x, up: 4 }
      walkTo(c, clamp(side === 1 ? x - CAT + 2.5 : x + 1, 0, w.columns - CAT), 'run', 'eat')
      break
    }
    case 'pet': touch(c); break
    case 'play': startBall(c, w); break
    case 'sleep': go(c, 'yawn', 1.4, 1.8); c.still = 1e6; break
  }
}
const decideSoon = (c: Cat) => { c.end = Math.min(c.end, c.t + secs(0.3, 1.2)); c.next = undefined }

/** Người dùng bấm vào mèo. Bấm liên tiếp thì mèo ngửa bụng. */
export const touch = (c: Cat) => {
  wake(c)
  const again = c.act === 'purr' || c.act === 'belly'
  go(c, again ? 'belly' : 'purr', 2.4, 3.4)
  hearts(c, again ? 4 : 2)
  if (c.sayFor === 0 || again) speak(c, pickOne(PET), 2.4)
}
export const lift = (c: Cat) => { wake(c); c.ball = undefined; go(c, 'drag', 999, 999); speak(c, pickOne(DRAG), 2) }
export const drop = (c: Cat) => { go(c, 'fall', 999, 999); c.vy = 0 }

/** Một nhịp sống của mèo. */
export const live = (c: Cat, w: World) => {
  const max = Math.max(0, w.columns - CAT)
  c.f += 1; c.t += 1; c.still += 1; c.blink -= 1
  if (c.blink < -1) c.blink = secs(1.5, 5)
  if (c.sayFor > 0) c.sayFor -= 1
  c.hearts = c.hearts.map(h => ({ ...h, age: h.age + 1 })).filter(h => h.age < 18)

  // Mắt: ưu tiên con trỏ, rồi quả len, rồi nhìn vu vơ.
  const mid = c.x + CAT / 2
  if (w.pointer !== undefined && c.act !== 'watch') { const d = w.pointer.x - mid; c.lookX = Math.abs(d) < 2 ? 0 : d > 0 ? 1 : -1; c.lookY = -1 }
  else if (c.act === 'look' && c.t % 14 === 1) { c.lookX = pickOne([-1, 0, 1]); c.lookY = pickOne([-1, 0, 0]) }
  else if (c.act === 'watch' || c.act === 'read') { c.lookX = [-1, 0, 1, 0][Math.floor(c.f / 7) % 4] ?? 0; c.lookY = 1 }
  else if (c.act === 'think') { c.lookX = c.f % 60 < 30 ? 1 : -1; c.lookY = -1 }
  else if (c.act !== 'look') { c.lookX = 0; c.lookY = 0 }

  if (c.fish !== undefined && c.fish.up > 0) c.fish.up = Math.max(0, c.fish.up - 0.35)
  if (c.act === 'drag') { c.x = clamp(c.x, 0, max); return }
  if (c.act === 'fall') {
    c.vy += 0.09; c.up = Math.max(0, c.up - c.vy)
    if (c.up === 0) { c.vy = 0; go(c, 'startle', 0.6, 0.8); c.next = 'groom' }
    return
  }
  if (c.act === 'walk' || c.act === 'run') {
    const v = c.act === 'run' ? 1.05 : 0.38, d = c.goal - c.x
    if (Math.abs(d) <= v) { c.x = clamp(c.goal, 0, max); if (c.next === 'eat') { if (c.fish !== undefined) c.dir = c.fish.x > c.x + CAT / 2 ? 1 : -1; go(c, 'eat', 2.6, 3.4); speak(c, pickOne(EAT)) } else decide(c, w); return }
    c.dir = d > 0 ? 1 : -1; c.x = clamp(c.x + Math.sign(d) * v, 0, max)
    if ((c.x === 0 && d < 0) || (c.x === max && d > 0)) c.goal = c.x
    return
  }
  if (c.act === 'chase' && c.ball !== undefined) {
    const b = c.ball
    b.x += b.v; b.v *= 0.95
    if (b.x < 0.5 || b.x > w.columns - 2.5) { b.x = clamp(b.x, 0.5, w.columns - 2.5); b.v = -b.v * 0.8 }
    const d = b.x - (c.x + CAT / 2)
    c.dir = d > 0 ? 1 : -1; c.lookX = 0
    if (Math.abs(d) > CAT * 0.42) c.x = clamp(c.x + Math.sign(d) * 0.8, 0, max)
    else { b.v = (Math.random() < 0.3 ? -1 : 1) * Math.sign(d || 1) * rand(1, 1.9); b.hits -= 1; if (b.hits <= 0) c.t = c.end }
  }
  if (c.act === 'eat' && c.t >= c.end - 3) { if (c.fish !== undefined) hearts(c, 3); c.fish = undefined }

  // Đang che chữ thì tránh sang chỗ trống; hết chỗ trống thì thụp xuống, chỉ ló đầu.
  c.covered = isCovering(c, w) ? c.covered + 1 : 0
  if (c.covered > 1.2 * SEC && !isBusy(c) && c.act !== 'chase') {
    const fits = w.free.filter(([a, b]) => b - a >= CAT)
    c.covered = 0
    if (fits.length > 0) {
      const goals = fits.map(([a, b]) => clamp(c.x, a, b - CAT)).sort((p, q) => Math.abs(p - c.x) - Math.abs(q - c.x))
      walkTo(c, goals[0] ?? c.x, c.isWorking ? 'run' : 'walk')
    } else if (c.act !== 'peek') go(c, 'peek', 5, 9)
    else c.end = c.t + secs(3, 6)
    return
  }
  if (c.quiet > 0) c.quiet -= 1
  else if (c.sayFor === 0) {
    if (c.act === 'sleep') c.quiet = secs(30, 60)
    else speak(c, pickOne(c.isWorking ? WORK[c.task === 'none' ? 'think' : c.task] : IDLE))
  }
  if (c.t >= c.end) { if (c.act === 'chase') { c.ball = undefined; go(c, 'sit', 1, 2) } else decide(c, w) }
}

/** Dáng và mắt để vẽ. */
export const lookOf = (c: Cat): { pose: Pose; eye: Eye; ear: boolean } => {
  const blink: Eye = c.blink <= 0 ? 'shut' : 'open'
  const ear = c.f % 97 < 3 || (c.act === 'watch' && c.f % 23 < 3)
  switch (c.act) {
    case 'walk': return { pose: 'walk', eye: blink, ear }
    case 'run': return { pose: 'run', eye: 'open', ear }
    case 'chase': return { pose: c.ball !== undefined && Math.abs(c.ball.x - c.x - CAT / 2) < CAT * 0.55 ? 'swat' : 'run', eye: 'wide', ear }
    case 'swat': return { pose: 'swat', eye: 'wide', ear }
    case 'groom': return { pose: 'groom', eye: 'happy', ear }
    case 'stretch': return { pose: 'stretch', eye: 'happy', ear: false }
    case 'yawn': return { pose: 'loaf', eye: 'shut', ear: c.f % 8 < 4 }
    case 'loaf': return { pose: 'loaf', eye: c.t % 60 < 40 ? 'shut' : blink, ear }
    case 'sleep': return { pose: 'sleep', eye: 'shut', ear: c.f % 150 < 3 }
    case 'peek': return { pose: 'peek', eye: blink, ear }
    case 'type': return { pose: 'type', eye: blink, ear }
    case 'read': return { pose: 'read', eye: blink, ear }
    case 'cheer': return { pose: 'cheer', eye: 'happy', ear: false }
    case 'sad': return { pose: 'sit', eye: 'sad', ear: false }
    case 'purr': return { pose: 'loaf', eye: 'happy', ear }
    case 'belly': return { pose: 'belly', eye: 'happy', ear: false }
    case 'eat': return { pose: 'eat', eye: 'happy', ear }
    case 'drag': case 'fall': return { pose: 'hang', eye: 'wide', ear: false }
    case 'startle': return { pose: 'sit', eye: 'wide', ear: false }
    default: return { pose: 'sit', eye: blink, ear }
  }
}
