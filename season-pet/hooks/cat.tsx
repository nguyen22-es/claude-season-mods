import type { ClientModule, ClientSurface } from 'claude-code'

import type { Signal } from '../types'
import { CAT, PX, PY, TICK, drop, hear, lift, live, lookOf, newCat, touch } from './brain'
import type { Cat, World } from './brain'
import { H, W, draw, runsOf } from './sprites'
import type { Hat } from './sprites'

export type CatProps = { signal: Signal; isWorking: boolean; hat: Hat }
type Held = {
  cat: Cat
  props: CatProps
  pointer: { x: number; y: number } | undefined
  grip: { dx: number; fromX: number; fromY: number; isMoved: boolean } | undefined
}
type State = { held: Held; n: number }

const TALL = H * PY
const BALL = ['.KKK.', 'KPPRK', 'KPRPK', 'KRPPK', '.KKK.']
const FISH = ['..bbb..b', '.bbbbbbb', 'bebbbbb.', '.bbbbbbb', '..bbb..b']
const TINT: Record<string, string> = { K: '#8f2f4f', P: '#ff7fa6', R: '#e2517f', b: '#5fa8d8', e: '#1d3b52' }

// Đoạn trống ở tầm thân mèo: chỗ không có chữ hay hộp nào của cuộc trò chuyện.
const freeOf = (s: ClientSurface<State>): World['free'] => {
  const top = s.rows - TALL
  const taken = s.beneath
    .filter(b => b.y + b.rows > top + 0.3 && b.y < s.rows - 0.1)
    .map(b => [b.x - 0.5, b.x + b.columns + 0.5] as const)
    .sort((a, b) => a[0] - b[0])
  const free: [number, number][] = []
  let at = 0
  for (const [a, b] of taken) {
    if (a > at) free.push([at, a])
    at = Math.max(at, b)
  }
  if (at < s.columns) free.push([at, s.columns])

  return free
}

const Cat: ClientModule<CatProps, State> = (props, surface) => {
  const { Box, Text } = surface.elements
  if (surface.columns < CAT + 2) return <Box width="100%" height="100%" />

  let state = surface.state
  if (state === undefined) {
    const held: Held = { cat: newCat(surface.columns), props, pointer: undefined, grip: undefined }
    state = { held, n: 0 }
    surface.setState(state)
    const redraw = () => surface.setState({ held, n: (surface.state?.n ?? 0) + 1 })

    surface.every(TICK, () => {
      if (!surface.isWindowFocused && held.cat.sayFor === 0 && held.cat.act !== 'fall') return
      const world: World = { columns: surface.columns, free: freeOf(surface), pointer: held.pointer }
      held.cat.isWorking = held.props.isWorking
      hear(held.cat, held.props.signal, world)
      live(held.cat, world)
      if (!surface.isMotionReduced || held.cat.f % 11 === 0) redraw()
    })
    surface.onPointer(e => {
      const x = e.fine?.x ?? e.x + 0.5, y = e.fine?.y ?? e.y + 0.5, c = held.cat
      const isOnCat = x > c.x && x < c.x + CAT && y > surface.rows - c.up - TALL
      if (e.type === 'leave') { held.pointer = undefined; return }
      held.pointer = { x, y }
      if (e.type === 'down' && isOnCat) held.grip = { dx: x - c.x, fromX: x, fromY: y, isMoved: false }
      const grip = held.grip
      if (grip === undefined) return
      if (e.type === 'move') {
        if (!grip.isMoved && Math.hypot(x - grip.fromX, (y - grip.fromY) * 2) > 1.6) { grip.isMoved = true; lift(c) }
        if (grip.isMoved) {
          c.x = Math.min(Math.max(x - CAT / 2, 0), surface.columns - CAT)
          c.up = Math.min(Math.max(surface.rows - y - TALL * 0.6, 0), Math.max(0, surface.rows - TALL))
          redraw()
        }
      }
      if (e.type === 'up') {
        held.grip = undefined
        if (grip.isMoved) drop(c)
        else { touch(c); surface.post({ kind: 'pet' }) }
        redraw()
      }
    })
  }
  const { held } = state
  held.props = props
  const c = held.cat
  const { pose, eye, ear } = lookOf(c)
  const runs = runsOf(draw({ pose, eye, ear, f: c.f, dir: c.dir, lookX: c.dir === 1 ? c.lookX : -c.lookX, lookY: c.lookY, hat: props.hat }))
  // Mỗi đoạn vẽ dư một chút để không hở kẽ giữa các điểm ảnh.
  const dots = (list: readonly { x: number; y: number; n: number; color: string }[]) =>
    list.map(r => <Box position="absolute" left={r.x * PX} top={r.y * PY} width={r.n * PX + 0.04} height={PY + 0.02} backgroundColor={r.color} />)
  const tiny = (rows: readonly string[]) =>
    dots(runsOf(rows.map(row => [...row].map(k => TINT[k] ?? null))))

  const jump = c.act === 'cheer' ? Math.abs(Math.sin(c.t / 2.6)) * 0.7 : c.act === 'startle' ? Math.max(0, 0.9 - c.t * 0.18) : 0
  const base = c.up + jump
  const headTop = pose === 'sleep' ? 2.1 : pose === 'peek' ? 1.9 : pose === 'loaf' || pose === 'belly' || pose === 'eat' ? 3 : 3.8
  const bubble = c.sayFor > 0 && c.say !== '' ? c.say : undefined
  const wide = (bubble?.length ?? 0) + 4
  const left = Math.min(Math.max(c.x + CAT / 2 - wide / 2, 0), Math.max(0, surface.columns - wide))

  return (
    <Box width="100%" height="100%" position="relative">
      {c.ball !== undefined && (
        <Box position="absolute" left={c.ball.x} bottom={0} width={5 * PX} height={5 * PY}>{tiny(BALL)}</Box>
      )}
      {c.fish !== undefined && (
        <Box position="absolute" left={c.fish.x} bottom={c.fish.up} width={8 * PX} height={5 * PY}>{tiny(FISH)}</Box>
      )}
      <Box position="absolute" left={c.x} bottom={base} width={W * PX} height={TALL}>{dots(runs)}</Box>
      {c.hearts.filter(one => one.age >= 0).map(one => (
        <Box position="absolute" left={c.x + one.x + Math.sin(one.age / 3) * 0.5} bottom={base + one.y + one.age * 0.1}><Text color="#ff4f7b">♥</Text></Box>
      ))}
      {c.act === 'sleep' && [0, 1, 2].filter(i => (c.f + i * 12) % 36 < 26).map(i => (
        <Box position="absolute" left={c.x + (c.dir === 1 ? 3 : CAT - 4) + i * 1.3} bottom={2 + i * 0.6 + (c.f % 12) * 0.03}><Text color="#8fa8d8" bold>{i === 2 ? 'Z' : 'z'}</Text></Box>
      ))}
      {bubble !== undefined && (
        <Box position="absolute" left={left} bottom={Math.min(base + headTop + 0.35, surface.rows - 1.7)} paddingX={1} borderStyle="round" borderColor="#d98a5b" backgroundColor="#fff8ee">
          <Text color="#4a3636" wrap="clip">{bubble}</Text>
        </Box>
      )}
    </Box>
  )
}

export default Cat
