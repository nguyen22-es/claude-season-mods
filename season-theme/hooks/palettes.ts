import type { Season } from '../types'
import { makeColors } from './make-colors.js'

type Definition = Parameters<typeof makeColors>[0]
type Grays = [s0: string, s1: string, s2: string, s3: string, text: string, second: string, muted: string]

const gray = ([s0, s1, s2, s3, text, second, muted]: Grays) => ({
  gray: {
    anchors: {
      'surface-0': s0, 'surface-1': s1, 'surface-2': s2, 'surface-3': s3,
      'text-primary': text, 'text-secondary': second, 'text-muted': muted,
    },
  },
})

export const PALETTES: Record<Season, Definition> = {
  spring: {
    label: 'Xuân',
    roles: { accent: '#d02c62', danger: '#b8322f', success: '#4b7f45', warning: '#a56a14', pro: '#84559a' },
    light: gray(['#f8e9ed', '#fcf2f4', '#fff9fa', '#fff9fa', '#2f1d24', '#543b45', '#6b505b']),
    dark: gray(['#1d161c', '#261d24', '#2e242c', '#352a33', '#f5e8ed', '#d6c1ca', '#b59fa9']),
  },
  summer: {
    label: 'Hạ',
    roles: { accent: '#007fa3', danger: '#bd3a2b', success: '#3f8058', warning: '#b0700f', pro: '#6a5a9c' },
    light: gray(['#eaf3f3', '#f4f9f8', '#fcfdfa', '#fcfdfa', '#17292e', '#364c52', '#4b6167']),
    dark: gray(['#151e27', '#1c2731', '#24303b', '#2a3742', '#ebf1f2', '#c3d0d4', '#9fafb5']),
  },
  autumn: {
    label: 'Thu',
    roles: { accent: '#cc5200', danger: '#b02f2a', success: '#5f7a34', warning: '#a9730f', pro: '#83507a' },
    light: gray(['#f6ead5', '#faf2e3', '#fef9ef', '#fef9ef', '#2e2116', '#524130', '#685441']),
    dark: gray(['#1d1814', '#27201a', '#302720', '#382e26', '#f4e9da', '#d5c5b0', '#b3a28c']),
  },
  winter: {
    label: 'Đông',
    roles: { accent: '#1565b8', danger: '#b23a3f', success: '#3b7a66', warning: '#9c6f1c', pro: '#66599a' },
    light: gray(['#e6edf2', '#f0f5f8', '#fafcfd', '#fafcfd', '#182630', '#374853', '#4c5d68']),
    dark: gray(['#121a24', '#19232e', '#212c38', '#273340', '#e9f0f5', '#c0ccd6', '#9cabb7']),
  },
}

// Mỗi bảng màu chỉ dựng khi mùa đó được dùng, rồi giữ lại.
const made = new Map<Season, ReturnType<typeof makeColors>>()

export const paletteOf = (season: Season) => {
  const held = made.get(season) ?? makeColors(PALETTES[season])
  made.set(season, held)

  return held
}
