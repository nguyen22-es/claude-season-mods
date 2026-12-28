import type { Choice, Season, Turn } from '../types'
import type { SCENES } from './scenes'

export type Scene = keyof typeof SCENES
export type Festival = { scene: Scene; season: Season; name: string; alt: string; words: readonly string[] }

/** Mỗi lễ hội hiện bao lâu trước khi sang lễ hội kế tiếp. */
export const TURN_MS = 60 * 1000

export const NAMES: Record<Season, string> = { spring: 'Xuân', summer: 'Hạ', autumn: 'Thu', winter: 'Đông' }

export const FESTIVALS: readonly Festival[] = [
  { scene: 'tet', season: 'spring', name: 'Tết Nguyên Đán', words: ['tet', 'tet nguyen dan'], alt: 'Hoa đào, đèn lồng đỏ, bánh chưng và pháo hoa bên phải' },
  { scene: 'hoi-lim', season: 'spring', name: 'Hội Lim', words: ['hoi lim', 'lim', 'quan ho'], alt: 'Thuyền rồng quan họ, cờ ngũ sắc và hoa đào bên phải' },
  { scene: 'phao-hoa', season: 'summer', name: 'Lễ hội pháo hoa Đà Nẵng', words: ['phao hoa', 'da nang'], alt: 'Pháo hoa nhiều màu trên bãi biển bên phải' },
  { scene: 'tha-dieu', season: 'summer', name: 'Hội thả diều', words: ['tha dieu', 'dieu', 'hoi tha dieu'], alt: 'Diều nhiều màu bay trên bãi biển bên phải' },
  { scene: 'trung-thu', season: 'autumn', name: 'Tết Trung Thu', words: ['trung thu', 'tet trung thu'], alt: 'Trăng rằm, đèn ông sao, đèn cá chép và lá vàng rơi bên phải' },
  { scene: 'hoa-dang', season: 'autumn', name: 'Đêm hoa đăng Hội An', words: ['hoa dang', 'hoi an'], alt: 'Phố cổ, dây đèn lồng và hoa đăng trên sông bên phải' },
  { scene: 'giang-sinh', season: 'winter', name: 'Giáng sinh', words: ['giang sinh', 'noel', 'christmas'], alt: 'Cây thông Noel, quà và tuyết rơi bên phải' },
  { scene: 'nam-moi', season: 'winter', name: 'Đón năm mới', words: ['nam moi', 'giao thua', 'new year'], alt: 'Pháo hoa trên rừng thông phủ tuyết bên phải' },
]

/** `month` từ 1 đến 12: Xuân 2–4, Hạ 5–7, Thu 8–10, Đông 11–1, để Tết và Trung Thu rơi đúng mùa. */
export const seasonOfMonth = (month: number): Season =>
  month >= 2 && month <= 4 ? 'spring' : month >= 5 && month <= 7 ? 'summer' : month >= 8 && month <= 10 ? 'autumn' : 'winter'

/** Lễ hội đang tới lượt lúc `now`. */
export const festivalAt = (choice: Choice, turn: Turn, now: number): Festival => {
  const season = choice === 'auto' ? seasonOfMonth(new Date(now).getMonth() + 1) : choice
  const list = season === 'all' ? FESTIVALS : FESTIVALS.filter(one => one.season === season)
  const passed = Math.max(0, Math.floor((now - turn.at) / TURN_MS))

  return list[(turn.from + passed) % list.length] ?? FESTIVALS[0]!
}

const WORDS: Record<string, Choice> = {
  xuan: 'spring', spring: 'spring',
  ha: 'summer', he: 'summer', summer: 'summer',
  thu: 'autumn', autumn: 'autumn', fall: 'autumn',
  dong: 'winter', winter: 'winter',
  auto: 'auto', 'tu dong': 'auto',
  'tat ca': 'all', all: 'all',
}

/** Nhận tên mùa hoặc tên lễ hội; có dấu, không dấu hoặc tiếng Anh. */
export const parseAsk = (text: string): { choice: Choice; from: number } | undefined => {
  const plain = text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[\s-]+/g, ' ')
  const festival = FESTIVALS.find(one => one.words.includes(plain))

  if (festival !== undefined) {
    return pick(festival)
  }
  const choice = Object.hasOwn(WORDS, plain) ? WORDS[plain] : undefined

  return choice === undefined ? undefined : { choice, from: 0 }
}

export const pick = (festival: Festival) => ({
  choice: festival.season as Choice,
  from: FESTIVALS.filter(one => one.season === festival.season).indexOf(festival),
})
