import { Pedometer } from 'expo-sensors';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import { useStore } from './store';
import { dayKey } from './theme';

/**
 * 步數來源
 * - iOS：讀手機內建計步晶片的紀錄（App 關著也有記），每次打開 App 補抓最近 7 天
 * - Android：App 開著時即時計步（背景計步要接 Health Connect，下一階段再做）
 * - 網頁／沒有感測器：只能手動補登
 */
export type StepStatus = 'loading' | 'ok' | 'foreground-only' | 'denied' | 'unavailable';

const Ctx = createContext<StepStatus>('loading');
export const useStepStatus = () => useContext(Ctx);

export function StepSync({ children }: { children: ReactNode }) {
  const { setSensorDay, data } = useStore();
  const [status, setStatus] = useState<StepStatus>('loading');
  const startDay = useRef(data.startDay);

  useEffect(() => {
    let alive = true;
    let ready = false;        // 權限和感測器都沒問題才會變 true
    let sub: { remove: () => void } | null = null;
    let lastWatch = 0;
    let busy = false;
    let pendingDays = 0;      // 同步中又被要求同步時，記住要補抓幾天
    let lastSyncDay = '';     // 上次同步的日期，跨午夜時要連昨天一起補抓

    // iOS：從系統抓每天的步數
    async function syncDays(days: number) {
      if (busy) { pendingDays = Math.max(pendingDays, days); return; }
      busy = true;
      try {
        const now = new Date();
        lastSyncDay = dayKey(now);
        for (let i = 0; i < days; i++) {
          const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
          const k = dayKey(start);
          if (k < startDay.current) break;
          const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
          const r = await Pedometer.getStepCountAsync(start, end < now ? end : now);
          if (!alive) return;
          setSensorDay(k, r.steps, 'max');
        }
      } catch {
        // 抓不到就算了，下次再試
      } finally {
        busy = false;
        if (pendingDays && alive) { const d = pendingDays; pendingDays = 0; syncDays(d); }
      }
    }

    function watch() {
      sub?.remove();
      lastWatch = 0;
      sub = Pedometer.watchStepCount((r) => {
        if (Platform.OS === 'ios') {
          syncDays(dayKey() === lastSyncDay ? 1 : 2); // 有新步數時重抓今天（剛跨午夜就連昨天一起），數字以系統為準
        } else {
          // watchStepCount 給的是「開始監聽後的累計步數」，只把增加的部分加進今天
          const delta = r.steps - lastWatch;
          lastWatch = r.steps;
          if (delta > 0) setSensorDay(dayKey(), delta, 'add');
        }
      });
    }

    async function init() {
      if (Platform.OS === 'web') { setStatus('unavailable'); return; }
      try {
        if (!(await Pedometer.isAvailableAsync())) { if (alive) setStatus('unavailable'); return; }
        const perm = await Pedometer.requestPermissionsAsync();
        if (!alive) return;
        if (!perm.granted) { setStatus('denied'); return; }
        setStatus(Platform.OS === 'ios' ? 'ok' : 'foreground-only');
        ready = true;
        if (Platform.OS === 'ios') await syncDays(7);
        watch();
      } catch {
        if (alive) setStatus('unavailable');
      }
    }
    init();

    const appSub = AppState.addEventListener('change', (s) => {
      if (!ready) return; // 沒權限或沒有感測器就什麼都不做
      if (s === 'active') {
        if (Platform.OS === 'ios') syncDays(7);
        watch();
      } else if (s === 'background') {
        sub?.remove(); sub = null;
      }
    });

    return () => { alive = false; sub?.remove(); appSub.remove(); };
  }, [setSensorDay]);

  return <Ctx.Provider value={status}>{children}</Ctx.Provider>;
}
