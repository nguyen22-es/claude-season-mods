export type Season = 'spring' | 'summer' | 'autumn' | 'winter'
/** `auto`: mùa theo tháng của máy. `all`: chạy qua lễ hội của cả bốn mùa. */
export type Choice = Season | 'auto' | 'all'
/** Lượt luân phiên bắt đầu lúc `at` (mili giây), từ lễ hội thứ `from`. */
export type Turn = { at: number; from: number }

declare module 'claude-code' {
  interface PluginState {
    'season-theme': { choice: Choice; turn: Turn }
  }
}
