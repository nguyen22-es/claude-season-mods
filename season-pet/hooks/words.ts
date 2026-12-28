import type { Task } from '../types'

export const pickOne = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)] as T

/** Công cụ nào là việc gì. */
export const taskOf = (tool: string): Task =>
  /^(Read|Grep|Glob|LS|NotebookRead)$/.test(tool) ? 'read'
  : /^(Edit|Write|NotebookEdit)$/.test(tool) ? 'write'
  : /^(Bash|BashOutput|Monitor)$/.test(tool) ? 'run'
  : /^Web|Browser|chrome/i.test(tool) ? 'web'
  : /^(Agent|Task|Workflow)$/.test(tool) ? 'team'
  : 'think'

export const WORK: Record<Task, readonly string[]> = {
  none: ['Meo?'],
  think: ['Để meo nghĩ…', 'Hừm hừm…', 'Khó đấy, nhưng ổn!', 'Chờ xíu nha', 'Meo đang canh cho bạn'],
  read: ['Đọc, đọc, đọc…', 'File này dài ghê', 'À, ra là ở đây!', 'Lật trang nào'],
  write: ['Lạch cạch lạch cạch', 'Meo gõ bằng hai tay nè', 'Thêm dòng này… xong!', 'Đừng lo, có meo'],
  run: ['Chạy lệnh thôi!', 'Vèo vèo~', 'Đợi terminal chút', 'Xanh đi, xanh đi…'],
  web: ['Lên mạng ngó tí', 'Meo đang hóng web', 'Tìm thấy gì đó rồi!'],
  team: ['Gọi hội mèo tới!', 'Chia việc nào', 'Đông vui ghê'],
}
export const IDLE = ['Meo~', 'Bạn ơi, chơi không?', 'Hôm nay làm gì nhỉ?', 'Uống nước chưa đó?', 'Vươn vai cái nào', 'Meo ngồi đây với bạn', 'Có cá không ta…', 'Bấm vào meo đi', 'Rừ rừ…']
export const TYPING = ['Viết gì đó?', 'Hóng~', 'Kể meo nghe với', 'Ồ ồ…']
export const DONE = ['Xong rồi nè!', 'Tèn ten!', 'Giỏi ghê!', 'Hoàn thành!', 'Thưởng cá đi~']
export const OOPS = ['Ối, lỗi rồi', 'Không sao, thử lại!', 'Hụt chân tí thôi', 'Bug đâu, meo vồ!']
export const STOPPED = ['Dừng thì dừng', 'Nghỉ tay chút nha', 'Meo?']
export const PET = ['Rừ rừ rừ…', 'Thích quá!', 'Gãi tiếp đi', 'Đúng chỗ đó!', '♥']
export const EAT = ['Măm măm!', 'Cá ngon quá!', 'Cho thêm nữa đi']
export const DRAG = ['Ơ ơ ơ!', 'Bay nè!', 'Thả meo xuống!']
export const HELLO = ['Meo! Chào bạn', 'Meo đây rồi~', 'Lại gặp nhau rồi!']

/** Câu đáp khi gửi tin. Chỉ dò vài từ ngay trên máy, không lưu nội dung. */
export const replyTo = (text: string): string => {
  const t = text.toLowerCase()

  if (/cảm ơn|cám ơn|thank|tuyệt|giỏi|đẹp quá/.test(t)) return pickOne(['Hihi, không có gì!', 'Meo cũng vui nè ♥'])
  if (/lỗi|bug|error|hỏng|không chạy|fail/.test(t)) return pickOne(['Để meo bắt bug!', 'Bug đâu? Vồ!', 'Bình tĩnh, có meo'])
  if (/mèo|pet|meo/.test(t)) return pickOne(['Nhắc gì meo đó?', 'Meo nghe nè!'])
  if (/test|kiểm thử|kiểm tra/.test(t)) return pickOne(['Soi kỹ từng tí!', 'Mong là xanh hết'])
  if (/commit|push|merge|deploy|triển khai/.test(t)) return pickOne(['Lên sóng thôi!', 'Hồi hộp ghê'])
  if (/xóa|delete|drop/.test(t)) return pickOne(['Xóa thật hả?', 'Nhớ nhìn kỹ nha'])
  if (text.length > 600) return pickOne(['Dài ghê, meo đọc đã', 'Woa, nhiều chữ quá'])

  return pickOne(['Nhận lệnh!', 'Làm liền!', 'Ok meo~', 'Bắt đầu nào!', 'Đi thôi!'])
}
