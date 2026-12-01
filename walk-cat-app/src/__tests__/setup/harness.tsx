/**
 * 測試用：把 StoreProvider (+ 可選 StepSync) 掛起來，並把 store 抓出來給測試操作。
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, render } from '@testing-library/react-native';
import { AppState, Platform } from 'react-native';
import { StepSync } from '../../lib/steps';
import { StoreProvider, useStore } from '../../lib/store';
import { fakePedometer } from './fakePedometer';

export const KEY = 'walk-cat-v1';
export type StoreApi = ReturnType<typeof useStore>;

export const store: { current: StoreApi | null } = { current: null };
export const S = (): StoreApi => {
  if (!store.current) throw new Error('store not ready');
  return store.current;
};

function Probe() {
  store.current = useStore();
  return null;
}

/** AppState 的監聽者，用 setAppState('active'|'background') 觸發 */
let appListeners: ((s: string) => void)[] = [];
export function setAppState(s: 'active' | 'background' | 'inactive') {
  for (const l of [...appListeners]) l(s);
}

export function setPlatform(os: 'ios' | 'android' | 'web') {
  jest.replaceProperty(Platform, 'OS', os);
}

/** 讓 promise / 計時器跑完一輪 */
export async function flush(ms = 0) {
  await act(async () => {
    if (ms) jest.advanceTimersByTime(ms);
    for (let i = 0; i < 100; i++) await Promise.resolve();
  });
}

export async function seedStorage(value: unknown) {
  await AsyncStorage.setItem(KEY, typeof value === 'string' ? value : JSON.stringify(value));
  (AsyncStorage.setItem as jest.Mock).mockClear();
}

export async function saved(): Promise<any> {
  const raw = await AsyncStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function mount(opts: { withSteps?: boolean } = {}) {
  const tree = opts.withSteps ? (
    <StoreProvider><StepSync><Probe /></StepSync></StoreProvider>
  ) : (
    <StoreProvider><Probe /></StoreProvider>
  );
  const r = await render(tree);
  await flush();
  await flush();
  return r;
}

export function resetAll(now: Date) {
  jest.useFakeTimers({ now });
  store.current = null;
  fakePedometer.reset();
  (AsyncStorage as any).__INTERNAL_MOCK_STORAGE__ = {};
  // 官方 mock 的 storage 是 module 內部物件，用 clear() 清
  AsyncStorage.clear();
  (AsyncStorage.setItem as jest.Mock).mockClear();
  (AsyncStorage.getItem as jest.Mock).mockClear();
  appListeners = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_t: string, cb: (s: string) => void) => {
    appListeners.push(cb);
    return { remove: () => { appListeners = appListeners.filter((x) => x !== cb); } };
  }) as any);
}

/** 本地時間 */
export const at = (y: number, m: number, d: number, hh = 12, mm = 0, ss = 0) => new Date(y, m - 1, d, hh, mm, ss);
