/**
 * StoreProvider：存檔讀取、debounce 存檔、每日步數、解鎖、跨午夜
 * 標「已修正」的測試是 QA 時找到、之後修好的 bug，留著防止再犯。
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { act } from '@testing-library/react-native';
import { CATS } from '../lib/cats';
import { dayKey } from '../lib/theme';
import { at, flush, mount, resetAll, S, saved, seedStorage, setAppState, KEY } from './setup/harness';

const NOW = at(2026, 12, 1, 12);
const TODAY = '2026-12-01';

beforeEach(() => resetAll(NOW));
afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); });

describe('讀取存檔', () => {
  test('沒有存檔 → 全新資料，startDay = 今天', async () => {
    await mount();
    expect(S().data.startDay).toBe(TODAY);
    expect(S().total).toBe(0);
    expect(S().data.goal).toBe(6000);
  });

  test('舊存檔缺欄位 → 用預設值補齊', async () => {
    await seedStorage({ v: 1, startDay: '2026-11-20', sensor: { '2026-11-30': 1200 } });
    await mount();
    expect(S().data.manual).toEqual({});
    expect(S().data.seen).toEqual([]);
    expect(S().data.postcards).toEqual([]);
    expect(S().data.goal).toBe(6000);
    expect(S().total).toBe(1200);
    expect(S().data.startDay).toBe('2026-11-20');
  });

  test('壞掉的 JSON → 不會當掉，用全新資料', async () => {
    await seedStorage('{not json');
    await mount();
    expect(S().total).toBe(0);
  });

  test('存檔內容是 "null" → 不會當掉', async () => {
    await seedStorage('null');
    await mount();
    expect(S().total).toBe(0);
  });

  // BUG：{...fresh(), ...JSON.parse(raw)} 不檢查型別，sensor/seen 是 null 時
  // Object.values(null) / null.includes 直接丟錯，整個 App 白畫面
  test('已修正 欄位型別錯誤（sensor: null, seen: null）時不應該當掉', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await seedStorage({ v: 1, startDay: '2026-11-20', sensor: null, manual: { [TODAY]: 10 }, seen: null });
    await mount();
    expect(S().total).toBe(10);
  });

  // BUG：getItem 失敗（暫時性 I/O 錯誤）時 catch 會 setData(fresh())，
  // 500ms 後 save effect 用空資料覆蓋掉使用者原本的存檔 → 全部紀錄消失
  test('已修正 讀取失敗時不應該用空資料覆蓋原本的存檔', async () => {
    await seedStorage({ v: 1, startDay: '2026-11-01', sensor: { '2026-11-30': 99999 }, manual: {}, goal: 6000, seen: [1, 2], postcards: [], recordCity: true });
    (AsyncStorage.getItem as jest.Mock).mockRejectedValueOnce(new Error('I/O'));
    await mount();
    await flush(1000);
    const s = await saved();
    expect(s.sensor['2026-11-30']).toBe(99999);
  });
});

describe('debounce 存檔', () => {
  test('更新後 500ms 會存檔', async () => {
    await mount();
    await act(() => S().addManual(300));
    await flush(600);
    expect((await saved()).manual[TODAY]).toBe(300);
  });

  test('500ms 內連續更新，最後存的是最新值（不會漏）', async () => {
    await mount();
    await act(() => { S().addManual(100); });
    await flush(200);
    await act(() => { S().addManual(200); });
    await flush(200);
    await act(() => { S().setGoal(8000); });
    await flush(600);
    const s = await saved();
    expect(s.manual[TODAY]).toBe(300);
    expect(s.goal).toBe(8000);
  });

  // BUG：只靠 500ms debounce，沒有在 AppState 變 background 時立刻存。
  // 補登完馬上把 App 滑掉 → 這筆補登消失。
  test('已修正 App 進背景時應立即存檔（不必等 500ms）', async () => {
    await mount();
    await act(() => S().addManual(500));
    await flush(0);
    setAppState('background');
    await flush(0); // 沒有推進計時器 = 模擬 App 隨即被系統殺掉
    expect((await saved())?.manual?.[TODAY]).toBe(500);
  });

  // BUG：debounce 沒有 maxWait。Android 走路時 watchStepCount 每 <500ms 就回呼一次，
  // 每次都把計時器往後推，整段走路期間一次都不會存；途中被殺掉就全部遺失。
  test('已修正 持續每 300ms 更新 30 秒，期間至少要存過一次', async () => {
    await mount();
    await flush(600);
    (AsyncStorage.setItem as jest.Mock).mockClear();
    for (let i = 0; i < 100; i++) {
      await act(() => S().setSensorDay(dayKey(), 2, 'add'));
      await flush(300);
    }
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(KEY, expect.any(String));
  });
});

describe('每日步數', () => {
  test('startDay 之前的 sensor 資料不收', async () => {
    await seedStorage({ v: 1, startDay: '2026-11-28', sensor: {}, manual: {}, goal: 6000, seen: [], postcards: [], recordCity: true });
    await mount();
    await act(() => {
      S().setSensorDay('2026-11-27', 5000, 'max');
      S().setSensorDay('2026-11-28', 4000, 'max');
    });
    expect(S().data.sensor).toEqual({ '2026-11-28': 4000 });
  });

  test("字串比較跨月／跨年正確（'2026-09-30' < '2026-10-01'，'2026-12-31' < '2027-01-01'）", async () => {
    await seedStorage({ v: 1, startDay: '2026-10-01', sensor: {}, manual: {} });
    await mount();
    await act(() => {
      S().setSensorDay('2026-09-30', 1, 'max');
      S().setSensorDay('2026-10-01', 2, 'max');
      S().setSensorDay('2027-01-01', 3, 'max');
    });
    expect(S().data.sensor).toEqual({ '2026-10-01': 2, '2027-01-01': 3 });
    expect(dayKey(at(2027, 1, 5))).toBe('2027-01-05');
  });

  test("'max' 模式重複寫同一天不會重複計算；'add' 模式會累加", async () => {
    await mount();
    await act(() => { S().setSensorDay(TODAY, 3000, 'max'); S().setSensorDay(TODAY, 3000, 'max'); S().setSensorDay(TODAY, 2000, 'max'); });
    expect(S().today).toBe(3000);
    await act(() => { S().setSensorDay(TODAY, 10, 'add'); S().setSensorDay(TODAY, 10, 'add'); });
    expect(S().today).toBe(3020);
  });

  test('today = sensor + manual；total 為所有日子加總', async () => {
    await seedStorage({ v: 1, startDay: '2026-11-01', sensor: { '2026-11-30': 1000, [TODAY]: 200 }, manual: { [TODAY]: 50 } });
    await mount();
    expect(S().today).toBe(250);
    expect(S().total).toBe(1250);
  });
});

describe('解鎖', () => {
  test('一次跨過多個門檻 → 依序一隻一隻跳出，markSeen 後換下一隻', async () => {
    await mount();
    expect(S().pendingUnlock).toBeUndefined();
    await act(() => S().setSensorDay(TODAY, 7000, 'max'));
    expect(S().pendingUnlock?.id).toBe(1);
    expect(S().nextCat?.id).toBe(4);
    await act(() => S().markSeen(1));
    expect(S().pendingUnlock?.id).toBe(2);
    await act(() => S().markSeen(2));
    expect(S().pendingUnlock?.id).toBe(3);
    await act(() => S().markSeen(3));
    expect(S().pendingUnlock).toBeUndefined();
  });

  test('markSeen 重複呼叫不會重複加入；seen 從存檔讀回來仍有效', async () => {
    await seedStorage({ v: 1, startDay: '2026-11-01', sensor: { [TODAY]: 3500 }, manual: {}, seen: [1] });
    await mount();
    expect(S().pendingUnlock?.id).toBe(2);
    await act(() => { S().markSeen(2); S().markSeen(2); });
    expect(S().data.seen).toEqual([1, 2]);
    expect(S().pendingUnlock).toBeUndefined();
  });

  test('全部解鎖後 nextCat = undefined', async () => {
    await mount();
    await act(() => S().setSensorDay(TODAY, CATS[CATS.length - 1].need, 'max'));
    expect(S().nextCat).toBeUndefined();
  });
});

describe('跨午夜（todayKey 每 30 秒更新）', () => {
  test('過午夜 30 秒內 today 會換成新的一天', async () => {
    resetAll(at(2026, 12, 1, 23, 59, 50));
    await mount();
    await act(() => S().addManual(500));
    expect(S().today).toBe(500);
    await flush(40_000); // 00:00:30
    expect(S().today).toBe(0);
    expect(S().total).toBe(500);
  });

  // BUG：addManual 用當下的 dayKey()，但 today 用的是最多慢 30 秒的 todayKey。
  // 午夜剛過補登，畫面上的「今天」不會增加（加到新的一天，卻還在顯示昨天）。
  test('已修正 剛過午夜補登，today 應該立刻反映', async () => {
    resetAll(at(2026, 12, 1, 23, 59, 50));
    await mount();
    await act(() => S().addManual(500));
    await flush(15_000); // 00:00:05，interval 還沒觸發
    await act(() => S().addManual(100));
    expect(S().today).toBe(100);
  });
});
