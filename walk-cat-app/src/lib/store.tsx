import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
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
const SAVE_DELAY = 500;     // 停止變動 0.5 秒後存檔
const SAVE_MAX_WAIT = 3000; // 一直有變動（走路中）也至少每 3 秒存一次
const fresh = (): Data => ({ v: 1, startDay: dayKey(), sensor: {}, manual: {}, goal: 6000, seen: [], postcards: [], recordCity: true });

/** 讀進來的存檔逐欄檢查，型別不對的欄位用預設值，避免整個 App 當掉 */
function sanitize(raw: unknown): Data {
  const f = fresh();
  if (!raw || typeof raw !== 'object') return f;
  const r = raw as Record<string, unknown>;
  const steps = (o: unknown) => {
    const out: Record<string, number> = {};
    if (o && typeof o === 'object') {
      for (const [k, v] of Object.entries(o)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) out[k] = v;
      }
    }
    return out;
  };
  return {
    v: 1,
    startDay: typeof r.startDay === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.startDay) ? r.startDay : f.startDay,
    sensor: steps(r.sensor),
    manual: steps(r.manual),
    goal: typeof r.goal === 'number' && r.goal >= 500 && r.goal <= 100000 ? r.goal : f.goal,
    seen: Array.isArray(r.seen) ? r.seen.filter((x): x is number => typeof x === 'number') : [],
    postcards: Array.isArray(r.postcards)
      ? r.postcards.filter((p): p is Postcard => !!p && typeof p === 'object' && typeof (p as Postcard).id === 'string' && typeof (p as Postcard).file === 'string')
      : [],
    recordCity: typeof r.recordCity === 'boolean' ? r.recordCity : true,
  };
}

/** 讀存檔。讀取失敗（暫時性錯誤）會重試；JSON 壞掉時先把原始內容備份起來 */
async function load(): Promise<{ data: Data; canSave: boolean }> {
  for (let i = 0; i < 3; i++) {
    let raw: string | null;
    try {
      raw = await AsyncStorage.getItem(KEY);
    } catch {
      await new Promise((r) => setTimeout(r, 300));
      continue;
    }
    if (raw == null) return { data: fresh(), canSave: true };
    try {
      return { data: sanitize(JSON.parse(raw)), canSave: true };
    } catch {
      await AsyncStorage.setItem(KEY + '-broken-' + Date.now(), raw).catch(() => {});
      return { data: fresh(), canSave: true };
    }
  }
  // 一直讀不到：這次先用空白資料，但不要存檔，免得蓋掉原本的紀錄
  return { data: fresh(), canSave: false };
}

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
  const dirtySince = useRef(0);
  const canSave = useRef(false);
  const dataRef = useRef<Data | null>(null);
  dataRef.current = data;

  const saveNow = useCallback(() => {
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    dirtySince.current = 0;
    if (!canSave.current || !dataRef.current) return;
    AsyncStorage.setItem(KEY, JSON.stringify(dataRef.current)).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    load().then((r) => {
      if (!alive) return;
      canSave.current = r.canSave;
      setData(r.data);
    });
    return () => { alive = false; };
  }, []);

  // 有變動就排程存檔；持續變動時最多等 SAVE_MAX_WAIT 就存一次
  useEffect(() => {
    if (!data) return;
    const now = Date.now();
    if (!dirtySince.current) dirtySince.current = now;
    if (now - dirtySince.current >= SAVE_MAX_WAIT) { saveNow(); return; }
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(saveNow, SAVE_DELAY);
  }, [data, saveNow]);

  // App 進背景就馬上存，不等計時器
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active') saveNow(); });
    return () => { sub.remove(); saveNow(); };
  }, [saveNow]);

  // 過了午夜要換到新的一天
  useEffect(() => {
    const t = setInterval(() => setTodayKey(dayKey()), 30000);
    return () => clearInterval(t);
  }, []);

  const update = useCallback((fn: (d: Data) => Data) => {
    setTodayKey(dayKey()); // 午夜剛過時，畫面的「今天」要立刻換日
    setData((d) => (d ? fn(d) : d));
  }, []);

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
