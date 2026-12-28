import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Choice, Turn } from '../types'
import { paletteOf } from './palettes'
import { SCENES } from './scenes'
import { FESTIVALS, NAMES, festivalAt, parseAsk, pick } from './seasons'
import type { Festival } from './seasons'

const PLUGIN = 'season-theme'
const CHECK_MS = 10 * 1000
const chosen = atom({ plugin: 'season-theme', key: 'choice' } as const, 'auto' as Choice)
const turned = atom({ plugin: 'season-theme', key: 'turn' } as const, { at: 0, from: 0 } as Turn)

const current = async ($: EngineInterface): Promise<Festival> =>
  festivalAt(await read($, chosen), await read($, turned), await $.clock.now())

const show = ($: EngineInterface, festival: Festival) =>
  $.theme.set({
    colors: paletteOf(festival.season).theme,
    backdrop: { scene: festival.scene, glass: { blur: 18, opacity: 0.72 } },
  })

export const register: Register = on => {
  let shown: string | undefined

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: PLUGIN,
      description: 'Đổi cảnh lễ hội bốn mùa; để trống là sang lễ hội kế tiếp',
      argumentHint: '[xuân | hạ | thu | đông | tên lễ hội | tất cả | auto]',
      immediate: true,
    })
    const first = await current($)
    shown = first.scene
    await show($, first)

    // Cảnh tới lượt được tính từ giờ của máy, nên nạp lại mod không làm lệch lượt.
    $.clock.every(CHECK_MS, async () => {
      const festival = await current($)

      if (festival.scene !== shown) {
        shown = festival.scene
        await show($, festival)
      }
    })

    return next(e)
  })

  on('command.run', { command: 'season-theme' }, async ($, e) => {
    const text = e.args.trim()
    const before = await current($)
    const after = FESTIVALS[(FESTIVALS.indexOf(before) + 1) % FESTIVALS.length] ?? before
    const ask = text === '' ? pick(after) : parseAsk(text)

    if (ask === undefined) {
      return {
        text: `Không có "${text}". Dùng: xuân, hạ, thu, đông, tất cả, auto, hoặc tên lễ hội: ${FESTIVALS.map(one => one.words[0]).join(', ')}.`,
      }
    }
    const at = await $.clock.now()
    await update($, chosen, () => ask.choice)
    await update($, turned, () => ({ at, from: ask.from }))
    const festival = festivalAt(ask.choice, { at, from: ask.from }, at)
    shown = festival.scene
    const set = await show($, festival)
    const how =
      ask.choice === 'all' ? 'luân phiên cả bốn mùa'
      : ask.choice === 'auto' ? 'mùa theo tháng của máy, luân phiên các lễ hội trong mùa'
      : 'luân phiên các lễ hội trong mùa; /season-theme auto để về theo tháng'

    return { text: `${festival.name}, mùa ${NAMES[festival.season]} (${how}).${set.isDrawn ? '' : ` Chưa vẽ được: ${set.reason}`}` }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const festival = FESTIVALS.find(one => one.scene === e.props.scene)

    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== PLUGIN || festival === undefined) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENES[festival.scene]} alt={festival.alt} isInteractive />
  })
}
