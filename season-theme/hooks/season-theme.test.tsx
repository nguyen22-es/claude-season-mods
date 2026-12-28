import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

import { paletteOf } from './palettes'
import { FESTIVALS, NAMES, TURN_MS, seasonOfMonth } from './seasons'

const world = (on: On, month: number, day = 15) => {
  const scenes: string[] = []
  const clock = mock.clock(on, { now: new Date(2026, month - 1, day, 12).getTime() })
  on('command.register', () => ({ value: { command: 'season-theme' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('theme.set', (_, e) => {
    const drop = e.backdrop
    scenes.push(drop !== undefined && 'scene' in drop ? String(drop.scene) : '')

    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })

  return { scenes, clock }
}
const RUN = {
  command: 'season-theme',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
} as const
const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('đủ 12 tháng', () => {
  expect(Array.from({ length: 12 }, (_, i) => seasonOfMonth(i + 1)).join(' ')).toBe(
    'winter spring spring spring summer summer summer autumn autumn autumn winter winter',
  )
})

test('bảng màu mùa nào Desktop cũng vẽ được', () => {
  for (const season of ['spring', 'summer', 'autumn', 'winter'] as const) {
    expect(NAMES[season].length > 0).toBe(true)
    expect(paletteOf(season).problems.filter(line => line.startsWith("Desktop won't paint")).join('\n')).toBe('')
  }
})

test('tháng 12: hai lễ hội mùa đông tự luân phiên', async ($, on) => {
  const { scenes, clock } = world(on, 12)
  await $.session.start(START)
  await clock.advance(4 * TURN_MS)
  expect(scenes.length).toBe(5)
  expect([...new Set(scenes)].sort().join()).toBe('giang-sinh,nam-moi')
  expect(scenes.every((one, i) => one !== scenes[i - 1])).toBe(true)
})

test('phiên mở qua tháng thì tự sang mùa', async ($, on) => {
  const { scenes, clock } = world(on, 4, 30)
  await $.session.start(START)
  expect(['tet', 'hoi-lim']).toContain(scenes[0])
  await clock.advance(13 * 60 * 60 * 1000)
  expect(['phao-hoa', 'tha-dieu']).toContain(scenes.at(-1))
})

test('lệnh: mùa, lễ hội, kế tiếp, tất cả, sai tên', async ($, on) => {
  const { scenes, clock } = world(on, 12)
  await $.session.start(START)
  for (const args of ['Xuân', 'hạ', 'THU', 'đông', 'Trung Thu', 'noel', '', '', 'Tất cả']) await $.command.run({ ...RUN, args })
  expect(scenes.slice(1).join()).toBe('tet,phao-hoa,trung-thu,giang-sinh,trung-thu,giang-sinh,nam-moi,tet,tet')
  const from = scenes.length
  await clock.advance(8 * TURN_MS)
  expect(scenes.slice(from).join()).toBe('hoi-lim,phao-hoa,tha-dieu,trung-thu,hoa-dang,giang-sinh,nam-moi,tet')
  const count = scenes.length
  const bad = await $.command.run({ ...RUN, args: 'mưa' })
  expect(bad.text ?? '').toContain('Không có')
  expect(scenes.length).toBe(count)
})

test('tám cảnh đều được nhận trên desktop và mobile', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    for (const { scene } of FESTIVALS) {
      const ui = await $.ui.mount({
        plugin: 'season-theme', component: 'Backdrop', requestId: 'backdrop', surface,
        props: { scene, plugin: 'season-theme', glass: false },
      })
      expect(await ui.find({ type: 'Svg' })).toBeDefined()
      await ui.unmount()
    }
  }
})
