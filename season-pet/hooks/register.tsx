import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Home, Signal, SignalKind, Task } from '../types'
import type { Hat } from './sprites'
import { DONE, HELLO, STOPPED, pickOne, replyTo, taskOf } from './words'

const NO_SIGNAL: Signal = { seq: 0, kind: 'none', task: 'none', say: '' }
const NEW_HOME: Home = { name: 'Mướp', love: 0, isHidden: false }
const signal = atom({ plugin: 'season-pet', key: 'signal' } as const, NO_SIGNAL)
const home = atom({ plugin: 'season-pet', key: 'home' } as const, NEW_HOME)
const TYPING_GAP = 1200

// Mèo không bao giờ được làm hỏng việc chính: lỗi báo tin thì bỏ qua.
const tell = async ($: EngineInterface, kind: SignalKind, say = '', task?: Task): Promise<void> => {
  try {
    await update($, signal, last => ({ seq: last.seq + 1, kind, say, task: task ?? last.task }))
  } catch (error) {
    $.ui.log(String(error))
  }
}

const keep = async ($: EngineInterface, change: (now: Home) => Home) => {
  await update($, home, change)
  await $.store.set('home', await read($, home))
}
const level = (love: number) => Math.floor(Math.sqrt(love / 4)) + 1

// Mũ theo ngày: Noel 15/12–31/12, nón lá dịp Tết 20/1–28/2.
export const hatOn = (date: Date): Hat => {
  const m = date.getMonth() + 1, d = date.getDate()

  return m === 12 && d >= 15 ? 'noel' : (m === 1 && d >= 20) || m === 2 ? 'nonla' : 'none'
}

export const register: Register = on => {
  let typedAt = 0

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'pet',
      description: 'Chơi với mèo: vuốt, cho ăn, ném len, đặt tên, ẩn hoặc hiện',
      argumentHint: '[vuốt | ăn | chơi | ngủ | tên <tên mới> | ẩn | hiện]',
      immediate: true,
    })
    const kept = (await $.store.get('home')) as Partial<Home> | undefined
    await update($, home, () => ({ ...NEW_HOME, ...kept }))
    await tell($, 'hello', pickOne(HELLO), 'none')

    return next(e)
  })

  // Chỉ báo "đang gõ", thưa nhịp; không đọc và không lưu nội dung.
  on('prompt.edit', async ($, e, next) => {
    const box = await next(e)
    const now = await $.clock.now()
    if (now - typedAt > TYPING_GAP) {
      typedAt = now
      void tell($, 'typing')
    }

    return box
  })
  on('prompt.submit', async ($, e, next) => {
    if (!e.text.trimStart().startsWith('/')) await tell($, 'submit', replyTo(e.text), 'think')

    return next(e)
  })
  on('tool.call', async ($, e, next) => {
    const task = taskOf(e.tool)
    await tell($, 'tool', '', task)
    const ran = await next(e)
    if (ran.isError === true) await tell($, 'oops', '', task)

    return ran
  })
  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      await (e.reason === 'answer' ? tell($, 'done', pickOne(DONE), 'none') : tell($, 'stopped', pickOne(STOPPED), 'none'))
    }

    return next(e)
  })

  // Mèo báo vừa được vuốt.
  on('ui.message', async ($, e, next) => {
    if (e.element === 'cat') await keep($, now => ({ ...now, love: now.love + 1 }))

    return next(e)
  })

  on('command.run', { command: 'pet' }, async ($, e) => {
    const text = e.args.trim()
    const plain = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
    const { name, love, isHidden } = await read($, home)
    const act = async (kind: SignalKind, gain: number, said: string) => {
      await keep($, now => ({ ...now, love: now.love + gain, isHidden: false }))
      await tell($, kind)

      return { text: said }
    }

    if (/^(vuot|vuot ve|pet)$/.test(plain)) return act('pet', 1, `${name} kêu rừ rừ.`)
    // "ẩn" và "ăn" bỏ dấu đều là "an", nên xét "ẩn" trước, theo chữ còn dấu.
    if (text.normalize('NFC').toLowerCase() === 'ẩn' || /^(hide|tat|giau)$/.test(plain)) {
      await keep($, now => ({ ...now, isHidden: true }))

      return { text: `${name} đi chơi rồi. Gõ /pet hiện để gọi về.` }
    }
    if (/^(an|cho an|ca|feed)$/.test(plain)) return act('feed', 2, `${name} chạy tới ăn cá.`)
    if (/^(choi|len|play)$/.test(plain)) return act('play', 1, `${name} đuổi theo cuộn len.`)
    if (/^(ngu|sleep)$/.test(plain)) return act('sleep', 0, `${name} đi ngủ.`)
    if (/^(hien|show|bat)$/.test(plain)) return act('hello', 0, `${name} đã về.`)
    if (/^ten\s+\S/.test(plain)) {
      const called = text.replace(/^\S+\s+/, '').slice(0, 20)
      await keep($, now => ({ ...now, name: called }))
      await tell($, 'hello', `Meo là ${called}!`)

      return { text: `Từ nay mèo tên là ${called}.` }
    }

    return {
      text: `${name}, thân thiết cấp ${level(love)} (${love} điểm)${isHidden ? ', đang ẩn' : ''}. Lệnh: /pet vuốt, ăn, chơi, ngủ, tên <tên mới>, ẩn, hiện.`,
    }
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    const { isHidden } = await read($, home)
    const last = await read($, signal)
    // Terminal không vẽ được phần lẻ của ô chữ nên mèo chỉ ở app trên máy tính.
    if (e.surface !== 'desktop' || isHidden || e.props.floatColumns < 24 || e.props.floatRows < 5) return next(e)

    const { Box, Client } = $.ui.resolve(e)
    const hat = hatOn(new Date(await $.clock.now()))

    return (
      <Box width={0} height={1}>
        <Box position="absolute" anchor="above" right={0} width={e.props.floatColumns} height={Math.min(e.props.floatRows, 12)}>
          <Client key="cat" module="./cat.tsx" width="100%" height="100%" props={{ signal: last, isWorking: e.props.isWorking, hat }} />
        </Box>
      </Box>
    )
  })
}
