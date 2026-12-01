import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CATS, type Cat } from './cats';
import { dayKey } from './theme';

export type Postcard = {
  id: string;
  file: string;       // 原生：documents/postcards/ 裡的檔名；網頁：完整 uri
  createdAt: string;  // ISO 時間
  steps: number;      // 拍照當天的步數
  city?: string;
  catId?: number;     // 郵戳上的貓
  note?: string;
};

type Data = {
  v: 1;
  startDay: string;                 // 開始使用的那天，之前的步數不算
  sensor: Record<string, number>;   // 手機感測到的每日步數
  manual: Record<string, number>;   // 手動補登的每日步數
  goal: number;
  seen: number[];                   // 已經看過解鎖動畫的貓
  postcards: Postcard[];
  recordCity: boolean;
};

const KEY = 'walk-cat-v1';
const fresh = (): Data => ({ v: 1, startDay: dayKey(), sensor: {}, manual: {}, goal: 6000, seen: [], postcards: [], recordCity: true });

type Store = {
  data: Data;
  today: number;
  total: number;
  dayTotal: (k: string) => number;
  nextCat: Cat | undefined;
  pendingUnlock: Cat | undefined;
  setSensorDay: (k: string, steps: number, mode: 'max' | 'add') => void;
  addManual: (n: number) => void;
  setGoal: (n: number) => void;
  markSeen: (id: number) => void;
  addPostcard: (p: Postcard) => void;
  removePostcard: (id: string) => void;
  setRecordCity: (on: boolean) => void;
};

const Ctx = createContext<Store | null>(null);

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside <StoreProvider>');
  return s;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [todayKey, setTodayKey] = useState(dayKey());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setData(raw ? { ...fresh(), ...JSON.parse(raw) } : fresh()))
      .catch(() => setData(fresh()));
  }, []);

  useEffect(() => {
    if (!data) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => { AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {}); }, 500);
  }, [data]);

  // 過了午夜要換到新的一天
  useEffect(() => {
    const t = setInterval(() => setTodayKey(dayKey()), 30000);
    return () => clearInterval(t);
  }, []);

  const update = useCallback((fn: (d: Data) => Data) => setData((d) => (d ? fn(d) : d)), []);

  const setSensorDay = useCallback((k: string, steps: number, mode: 'max' | 'add') => update((d) => {
    if (k < d.startDay) return d;
    const cur = d.sensor[k] || 0;
    const next = mode === 'max' ? Math.max(cur, steps) : cur + steps;
    return next === cur ? d : { ...d, sensor: { ...d.sensor, [k]: next } };
  }), [update]);
  const addManual = useCallback((n: number) => update((d) => {
    const k = dayKey();
    return { ...d, manual: { ...d.manual, [k]: (d.manual[k] || 0) + n } };
  }), [update]);
  const setGoal = useCallback((n: number) => update((d) => ({ ...d, goal: n })), [update]);
  const markSeen = useCallback((id: number) => update((d) => (d.seen.includes(id) ? d : { ...d, seen: [...d.seen, id] })), [update]);
  const addPostcard = useCallback((p: Postcard) => update((d) => ({ ...d, postcards: [p, ...d.postcards] })), [update]);
  const removePostcard = useCallback((id: string) => update((d) => ({ ...d, postcards: d.postcards.filter((p) => p.id !== id) })), [update]);
  const setRecordCity = useCallback((on: boolean) => update((d) => ({ ...d, recordCity: on })), [update]);

  const value = useMemo<Store | null>(() => {
    if (!data) return null;
    const dayTotal = (k: string) => (data.sensor[k] || 0) + (data.manual[k] || 0);
    let total = 0;
    for (const v of Object.values(data.sensor)) total += v;
    for (const v of Object.values(data.manual)) total += v;
    return {
      data, dayTotal, total,
      today: dayTotal(todayKey),
      nextCat: CATS.find((c) => total < c.need),
      pendingUnlock: CATS.find((c) => total >= c.need && !data.seen.includes(c.id)),
      setSensorDay, addManual, setGoal, markSeen, addPostcard, removePostcard, setRecordCity,
    };
  }, [data, todayKey, setSensorDay, addManual, setGoal, markSeen, addPostcard, removePostcard, setRecordCity]);

  if (!value) return null; // 讀取存檔中
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
