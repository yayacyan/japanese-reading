/**
 * 假的 Pedometer。
 * - getStepCountAsync(start, end)：用 `history` 回答（key = 起始日 dayKey），可以用 stepsFor 自訂
 * - watchStepCount：記錄 listener，用 emit() 送出「開始監聽後的累計步數」
 */
import { dayKey } from '../../lib/theme';

type Listener = (r: { steps: number }) => void;
type Entry = { cb: Listener; removed: boolean };
const listeners: Entry[] = [];
const state = { available: true, granted: true, history: {} as Record<string, number>, gate: null as null | Promise<void> };

export const fakePedometer = {
  get available() { return state.available; },
  set available(v: boolean) { state.available = v; },
  get granted() { return state.granted; },
  set granted(v: boolean) { state.granted = v; },
  /** 每天（dayKey）系統紀錄的步數 */
  get history() { return state.history; },
  set history(v: Record<string, number>) { state.history = v; },
  /** 讓 getStepCountAsync 卡住，用來測 busy/again */
  get gate() { return state.gate; },
  set gate(v: null | Promise<void>) { state.gate = v; },

  reset() {
    state.available = true;
    state.granted = true;
    state.history = {};
    state.gate = null;
    listeners.length = 0;
    this.isAvailableAsync.mockClear();
    this.requestPermissionsAsync.mockClear();
    this.getStepCountAsync.mockClear();
    this.watchStepCount.mockClear();
  },
  isAvailableAsync: jest.fn(async (): Promise<boolean> => state.available),
  requestPermissionsAsync: jest.fn(async (): Promise<{ granted: boolean; status: string }> => ({ granted: state.granted, status: state.granted ? 'granted' : 'denied' })),
  getStepCountAsync: jest.fn(async (start: Date, _end: Date): Promise<{ steps: number }> => {
    if (state.gate) await state.gate;
    return { steps: state.history[dayKey(start)] ?? 0 };
  }),
  watchStepCount: jest.fn((cb: Listener): { remove: () => void } => {
    const entry: Entry = { cb, removed: false };
    listeners.push(entry);
    return { remove: () => { entry.removed = true; } };
  }),
  /** 送累計值給「目前還有效」的監聽者 */
  emit(steps: number) {
    for (const l of listeners) if (!l.removed) l.cb({ steps });
  },
  activeCount() {
    return listeners.filter((l) => !l.removed).length;
  },
};
