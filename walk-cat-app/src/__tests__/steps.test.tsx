/**
 * StepSync：iOS 用 getStepCountAsync 同步、Android 用 watchStepCount 累計差額。
 * 標「已修正」的測試是 QA 時找到、之後修好的 bug，留著防止再犯。
 */
import { act } from '@testing-library/react-native';
import { at, flush, mount, resetAll, S, seedStorage, setAppState, setPlatform } from './setup/harness';
import { fakePedometer as P } from './setup/fakePedometer';

const base = (startDay: string, sensor: Record<string, number> = {}) =>
  ({ v: 1, startDay, sensor, manual: {}, goal: 6000, seen: [], postcards: [], recordCity: true });

afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

describe('iOS', () => {
  beforeEach(() => { resetAll(at(2026, 12, 1, 12)); setPlatform('ios'); });

  test('啟動時抓最近 7 天，startDay 之前的日子排除', async () => {
    await seedStorage(base('2026-11-28'));
    P.history = { '2026-11-25': 9999, '2026-11-27': 8888, '2026-11-28': 1000, '2026-11-30': 2000, '2026-12-01': 300 };
    await mount({ withSteps: true });
    expect(S().data.sensor).toEqual({ '2026-11-28': 1000, '2026-11-30': 2000, '2026-12-01': 300 });
    expect(S().total).toBe(3300);
    // 抓到 startDay 就停，不會再往前查
    expect(P.getStepCountAsync).toHaveBeenCalledTimes(4);
    expect(P.watchStepCount).toHaveBeenCalledTimes(1);
  });

  test('重複同步（多次回前景、多次步數事件）不會重複計算', async () => {
    await seedStorage(base('2026-11-20'));
    P.history = { '2026-11-30': 2000, '2026-12-01': 300 };
    await mount({ withSteps: true });
    for (let i = 0; i < 3; i++) { setAppState('background'); setAppState('active'); await flush(); }
    await act(async () => { P.emit(5); P.emit(10); });
    await flush();
    expect(S().total).toBe(2300);
    P.history['2026-12-01'] = 800;
    await act(async () => { P.emit(15); });
    await flush();
    expect(S().today).toBe(800);
    expect(S().total).toBe(2800);
    expect(P.activeCount()).toBe(1); // 不會留下多個訂閱
  });

  test('同步中再被呼叫（busy）→ 結束後補跑一次，抓到最新值', async () => {
    await seedStorage(base('2026-12-01'));
    P.history = { '2026-12-01': 100 };
    await mount({ withSteps: true });
    let open!: () => void;
    P.gate = new Promise<void>((r) => { open = r; });
    await act(async () => { P.emit(1); }); // syncDays(1) 開始，卡在 gate
    P.history['2026-12-01'] = 500;
    await act(async () => { P.emit(2); }); // busy → again
    P.gate = null;
    await act(async () => { open(); });
    await flush();
    expect(S().today).toBe(500);
  });

  // BUG（steps.tsx:32 / 49）：busy 時進來的 syncDays(7) 只設 again=true，
  // 之後補跑的是 syncDays(1)，回前景要求的 7 天補抓被降級成只抓今天。
  test('已修正 同步中回到前景，7 天補抓不應該被降級成 1 天', async () => {
    await seedStorage(base('2026-11-20'));
    P.history = { '2026-11-30': 3000, '2026-12-01': 100 };
    await mount({ withSteps: true });
    let open!: () => void;
    P.gate = new Promise<void>((r) => { open = r; });
    await act(async () => { P.emit(1); }); // 今天的同步卡住
    P.history['2026-11-30'] = 4000;        // 系統補上了昨天的資料
    setAppState('active');                  // 要求 syncDays(7)，但 busy
    P.gate = null;
    await act(async () => { open(); });
    await flush();
    expect(S().data.sensor['2026-11-30']).toBe(4000);
  });

  // BUG（steps.tsx:58）：App 一直開在前景跨過午夜時，步數事件只觸發 syncDays(1)（只抓今天），
  // 昨天最後一次同步到午夜之間的步數，要等下次回前景才補得回來。
  test('已修正 前景跨午夜：昨天最後幾分鐘的步數應該被補上', async () => {
    resetAll(at(2026, 12, 1, 23, 50)); setPlatform('ios');
    await seedStorage(base('2026-11-20'));
    P.history = { '2026-12-01': 5000 };
    await mount({ withSteps: true });
    expect(S().data.sensor['2026-12-01']).toBe(5000);
    P.history['2026-12-01'] = 5500; // 23:50~24:00 又走了 500 步
    P.history['2026-12-02'] = 30;
    await flush(15 * 60_000);       // 00:05
    await act(async () => { P.emit(1); });
    await flush();
    expect(S().data.sensor['2026-12-02']).toBe(30);
    expect(S().data.sensor['2026-12-01']).toBe(5500);
  });

  // BUG（steps.tsx:84-87）：AppState 'active' 不管權限/可用性都會 syncDays + watch()。
  // 權限被拒或沒有感測器時仍去訂閱/查詢。
  test('已修正 權限被拒時，回到前景不應該開始監聽/查詢步數', async () => {
    P.granted = false;
    await mount({ withSteps: true });
    setAppState('background');
    setAppState('active');
    await flush();
    expect(P.watchStepCount).not.toHaveBeenCalled();
    expect(P.getStepCountAsync).not.toHaveBeenCalled();
  });
});

describe('Android', () => {
  beforeEach(() => { resetAll(at(2026, 12, 1, 12)); setPlatform('android'); });

  test('累計值只加差額', async () => {
    await mount({ withSteps: true });
    await act(async () => { P.emit(10); P.emit(25); P.emit(40); P.emit(40); });
    expect(S().today).toBe(40);
    expect(P.getStepCountAsync).not.toHaveBeenCalled();
  });

  test('背景 → 前景重新訂閱，累計值歸零後不重複加也不漏加', async () => {
    await mount({ withSteps: true });
    await act(async () => { P.emit(100); });
    setAppState('background');
    expect(P.activeCount()).toBe(0);
    await act(async () => { P.emit(999); }); // 已取消的訂閱不該再影響
    setAppState('active');
    expect(P.activeCount()).toBe(1);
    await act(async () => { P.emit(5); P.emit(20); });
    expect(S().today).toBe(120);
  });

  test("沒經過 background 就收到 'active'（例如 inactive→active）也不會重複訂閱或重複加", async () => {
    await mount({ withSteps: true });
    await act(async () => { P.emit(50); });
    setAppState('inactive');
    setAppState('active');
    expect(P.activeCount()).toBe(1);
    await act(async () => { P.emit(10); });
    expect(S().today).toBe(60);
  });

  test('監聽中跨午夜：午夜後的差額算到新的一天', async () => {
    resetAll(at(2026, 12, 1, 23, 59)); setPlatform('android');
    await mount({ withSteps: true });
    await act(async () => { P.emit(100); });
    await flush(2 * 60_000); // 00:01
    await act(async () => { P.emit(130); });
    await flush(30_000);
    expect(S().data.sensor).toEqual({ '2026-12-01': 100, '2026-12-02': 30 });
    expect(S().today).toBe(30);
  });

  test('感測器累計值變小（重置）時不會扣步數', async () => {
    await mount({ withSteps: true });
    await act(async () => { P.emit(100); P.emit(20); P.emit(50); });
    expect(S().today).toBe(130);
  });
});
