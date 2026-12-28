export type Task = 'none' | 'think' | 'read' | 'write' | 'run' | 'web' | 'team'
export type SignalKind = 'none' | 'typing' | 'submit' | 'tool' | 'oops' | 'done' | 'stopped' | 'feed' | 'pet' | 'play' | 'sleep' | 'hello'
/** Tin mới nhất gửi cho mèo; `seq` tăng dần để mèo biết tin nào chưa phản ứng. */
export type Signal = { seq: number; kind: SignalKind; task: Task; say: string }
export type Home = { name: string; love: number; isHidden: boolean }

declare module 'claude-code' {
  interface PluginState {
    'season-pet': { signal: Signal; home: Home }
  }
}
