import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

import type { Signal } from '../types'
import { CAT, hear, isCovering, live, newCat, touch } from './brain'
import type { World } from './brain'
import { hatOn } from './register'

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const
const RUN = { command: 'pet', origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 80 } } as const
const BESIDE = {
  plugin: 'season-pet', component: 'BesidePrompt', requestId: 'beside', surface: 'desktop',
  props: { maxColumns: 10, floatRows: 14, floatColumns: 110, isWorking: false, view: {} },
  viewport: { columns: 110, rows: 12 },
} as const
const world = (on: On) => {
  mock.clock(on, { now: new Date(2026, 11, 28, 12).getTime() })
  mock.store(on)
  on('command.register', () => ({ value: { command: 'pet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
}
const say = (seq: number, kind: Signal['kind'], task: Signal['task'] = 'none'): Signal => ({ seq, kind, task, say: 'Meo' })

test('sống 2 giờ: không ra ngoài, luôn đổi hành động', () => {
  const w: World = { columns: 100, free: [[0, 100]], pointer: undefined }
  const c = newCat(100)
  const acts = new Set<string>()
  let longest = 0, same = 0, before = c.act
  hear(c, say(1, 'hello'), w)
  for (let i = 0; i < 80000; i++) {
    if (i % 9000 === 0) hear(c, say(i + 2, 'typing'), w)
    live(c, w); acts.add(c.act)
    same = c.act === before && c.act !== 'sleep' ? same + 1 : 0; before = c.act; longest = Math.max(longest, same)
    if (!(c.x >= 0 && c.x <= 100 - CAT)) throw new Error(`ra ngoài: ${c.x} khi ${c.act}`)
  }
  for (const act of ['walk', 'run', 'groom', 'loaf', 'chase', 'stretch', 'yawn', 'sleep', 'look', 'watch']) expect([...acts]).toContain(act)
  expect(longest < 700).toBe(true)
})

test('làm việc theo đúng loại công cụ', () => {
  const w: World = { columns: 100, free: [[0, 100]], pointer: undefined }
  for (const [task, act] of [['write', 'type'], ['read', 'read'], ['run', 'run']] as const) {
    const c = newCat(100); c.isWorking = true
    const acts = new Set<string>()
    hear(c, say(1, 'none'), w); hear(c, say(2, 'tool', task), w)
    for (let i = 0; i < 1500; i++) { live(c, w); acts.add(c.act) }
    expect([...acts]).toContain(act)
  }
})

test('tránh chỗ có chữ, hết chỗ thì ló đầu', () => {
  const c = newCat(100); c.x = 10
  const w: World = { columns: 100, free: [[70, 100]], pointer: undefined }
  let bad = 0
  for (let i = 0; i < 4000; i++) { live(c, w); if (i > 400 && isCovering(c, w)) bad++ }
  if (bad / 3600 > 0.35) throw new Error(`che chữ ${Math.round(bad / 36)}% thời gian`)
  const d = newCat(100), acts = new Set<string>()
  for (let i = 0; i < 400; i++) { live(d, { columns: 100, free: [], pointer: undefined }); acts.add(d.act) }
  expect([...acts]).toContain('peek')
})

test('vuốt liên tiếp thì ngửa bụng', () => {
  const c = newCat(100)
  touch(c); expect(c.act).toBe('purr'); touch(c); expect(c.act).toBe('belly')
})

test('mũ theo ngày', () => {
  expect([hatOn(new Date(2026, 11, 28)), hatOn(new Date(2027, 1, 6)), hatOn(new Date(2027, 5, 1))].join()).toBe('noel,nonla,none')
})

test('vẽ, kéo thả và vuốt bằng chuột', async ($, on) => {
  world(on)
  await $.session.start(START)
  const ui = await $.ui.mount(BESIDE)
  await ui.resize({ columns: 110, rows: 12 })
  await ui.advance(5000)
  expect(await ui.find({ type: 'Client', key: 'cat' })).toBeDefined()
  for (let x = 1; x < 110; x += 5) { await ui.pointer({ type: 'down', x, y: 10, button: 'left' }); await ui.pointer({ type: 'up', x, y: 10, button: 'left' }) }
  expect((await $.command.run({ ...RUN, args: '' })).text ?? '').toMatch(/[1-9]\d* điểm/)
  let lifted = 0
  for (let x = 1; x < 110; x += 8) {
    await ui.pointer({ type: 'down', x, y: 10, button: 'left' }); await ui.pointer({ type: 'move', x: 50, y: 4, button: 'left' }); await ui.advance(100)
    if ((await ui.find({ type: 'Text', text: /Ơ ơ|Bay nè|Thả meo/, in: 'cat' })) !== undefined) lifted += 1
    await ui.pointer({ type: 'up', x: 50, y: 4, button: 'left' })
    await ui.advance(300)
  }
  expect(lifted > 0).toBe(true)
  await ui.advance(60000)
  await ui.resize({ columns: 60, rows: 12 })
  await ui.advance(20000)
  await ui.unmount()
})

test('lệnh /pet: ăn khác ẩn, đặt tên, hiện lại', async ($, on) => {
  world(on)
  await $.session.start(START)
  const run = async (args: string) => (await $.command.run({ ...RUN, args })).text ?? ''
  expect(await run('ăn')).toContain('ăn cá')
  expect(await run('ẩn')).toContain('đi chơi')
  expect(await run('hiện')).toContain('đã về')
  expect(await run('tên Bông')).toContain('Bông')
  expect(await run('')).toContain('Bông')
})

test('báo tin khi gửi, dùng công cụ, gặp lỗi', async ($, on) => {
  world(on)
  const kinds: string[] = []
  on('state.set', (_, e, next) => { if (e.key === 'signal') kinds.push((e.value as unknown as Signal).kind); return next(e) })
  on('tool.call', () => ({ result: {}, isError: true, text: 'hỏng' }) as never)
  await $.session.start(START)
  await $.tool.call({ tool: 'Bash', command: 'ls' })
  expect(kinds.join()).toBe('hello,tool,oops')
})

test('vuốt thì tim hiện ra và mèo vẫn còn', async ($, on) => {
  world(on)
  await $.session.start(START)
  const ui = await $.ui.mount(BESIDE)
  await ui.resize({ columns: 110, rows: 12 })
  await ui.advance(500)
  await $.command.run({ ...RUN, args: 'vuốt' })
  await ui.advance(700)
  expect(await ui.find({ type: 'Text', text: /♥/, in: 'cat' })).toBeDefined()
  await ui.advance(5000)
  expect(await ui.find({ type: 'Client', key: 'cat' })).toBeDefined()
  await ui.unmount()
})

test('cho ăn ở mọi vị trí: mèo tới nơi và quay mặt về phía cá', () => {
  const w: World = { columns: 100, free: [[0, 100]], pointer: undefined }
  for (const x of [0, 5, 40, 80, 100 - CAT]) {
    for (const dir of [1, -1] as const) {
      const c = newCat(100); c.x = x; c.dir = dir
      hear(c, say(1, 'none'), w); hear(c, say(2, 'feed'), w)
      for (let i = 0; i < 200 && c.act !== 'eat'; i++) live(c, w)
      expect(c.act).toBe('eat')
      const head = c.dir === 1 ? c.x + CAT - 3 : c.x + 3
      if (Math.abs((c.fish?.x ?? 0) + 1.4 - head) > 5) throw new Error(`cá xa đầu: x=${x} dir=${dir} cá=${c.fish?.x} mèo=${c.x} mặt=${c.dir}`)
    }
  }
})
